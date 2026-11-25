create type public.app_role as enum ('admin', 'user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "own roles readable" on public.user_roles for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

-- First account to sign up becomes the store admin
create or replace function public.handle_first_admin()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.user_roles where role = 'admin') then
    insert into public.user_roles (user_id, role) values (new.id, 'admin');
  end if;
  return new;
end $$;
create trigger on_auth_user_created_admin after insert on auth.users
for each row execute function public.handle_first_admin();

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  description text not null default '',
  category text not null,
  price numeric(10,2) not null check (price >= 0),
  old_price numeric(10,2),
  stock integer not null default 0 check (stock >= 0),
  is_active boolean not null default true,
  featured boolean not null default false,
  images text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "public reads active products" on public.products for select to anon, authenticated using (is_active or public.has_role(auth.uid(), 'admin'));
create policy "admin inserts products" on public.products for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "admin updates products" on public.products for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "admin deletes products" on public.products for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create table public.coupons (
  code text primary key,
  percent_off integer not null check (percent_off between 1 and 90),
  min_order numeric(10,2) not null default 0,
  is_active boolean not null default true,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.coupons to authenticated;
grant all on public.coupons to service_role;
alter table public.coupons enable row level security;
create policy "admin manages coupons" on public.coupons for all to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create sequence public.order_number_seq start 1001;
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint unique not null default nextval('public.order_number_seq'),
  customer_name text not null,
  phone text not null,
  governorate text not null,
  city text not null,
  address text not null,
  notes text,
  items jsonb not null,
  subtotal numeric(10,2) not null,
  discount numeric(10,2) not null default 0,
  shipping numeric(10,2) not null default 0,
  total numeric(10,2) not null,
  coupon_code text,
  payment_method text not null check (payment_method in ('cod','card')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','pending','paid','failed','refunded')),
  paymob_transaction_id text,
  status text not null default 'pending' check (status in ('pending','confirmed','shipped','delivered','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update, delete on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;
create policy "admin reads orders" on public.orders for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "admin updates orders" on public.orders for update to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "admin deletes orders" on public.orders for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

-- Coupon check for the cart (returns only the discount percent)
create or replace function public.check_coupon(_code text, _subtotal numeric)
returns integer language sql stable security definer set search_path = public as $$
  select percent_off from public.coupons
  where upper(code) = upper(trim(_code)) and is_active and (expires_at is null or expires_at > now()) and _subtotal >= min_order
$$;
grant execute on function public.check_coupon(text, numeric) to anon, authenticated;

-- Places an order with prices from the database and reserves stock atomically
create or replace function public.place_order(
  _name text, _phone text, _governorate text, _city text, _address text, _notes text,
  _items jsonb, _coupon text, _payment_method text
) returns table(order_id uuid, order_number bigint, total numeric)
language plpgsql security definer set search_path = public as $$
declare
  it jsonb; p public.products%rowtype; q int;
  lines jsonb := '[]'::jsonb; sub numeric := 0; pct int; disc numeric := 0; ship numeric; tot numeric;
  new_id uuid; new_no bigint;
begin
  if length(trim(coalesce(_name,''))) < 2 or length(_name) > 100 then raise exception 'invalid_name'; end if;
  if coalesce(_phone,'') !~ '^01[0125][0-9]{8}$' then raise exception 'invalid_phone'; end if;
  if length(trim(coalesce(_governorate,''))) = 0 or length(trim(coalesce(_city,''))) = 0 then raise exception 'invalid_city'; end if;
  if length(trim(coalesce(_address,''))) < 5 or length(_address) > 500 then raise exception 'invalid_address'; end if;
  if _payment_method not in ('cod','card') then raise exception 'invalid_payment'; end if;
  if jsonb_typeof(_items) <> 'array' or jsonb_array_length(_items) = 0 or jsonb_array_length(_items) > 50 then raise exception 'empty_cart'; end if;

  for it in select * from jsonb_array_elements(_items) loop
    q := (it->>'qty')::int;
    if q is null or q < 1 or q > 100 then raise exception 'invalid_qty'; end if;
    select * into p from public.products where id = (it->>'id')::uuid and is_active for update;
    if not found then raise exception 'product_unavailable'; end if;
    if p.stock < q then raise exception 'out_of_stock:%', p.name; end if;
    update public.products set stock = stock - q, updated_at = now() where id = p.id;
    sub := sub + p.price * q;
    lines := lines || jsonb_build_object('id', p.id, 'name', p.name, 'price', p.price, 'qty', q, 'image', p.images[1]);
  end loop;

  if coalesce(trim(_coupon),'') <> '' then
    pct := public.check_coupon(_coupon, sub);
    if pct is null then raise exception 'invalid_coupon'; end if;
    disc := round(sub * pct / 100.0, 2);
  end if;
  ship := case when sub >= 1000 then 0 else 60 end;
  tot := sub - disc + ship;

  insert into public.orders (customer_name, phone, governorate, city, address, notes, items, subtotal, discount, shipping, total, coupon_code, payment_method, payment_status)
  values (trim(_name), _phone, _governorate, trim(_city), trim(_address), nullif(trim(coalesce(_notes,'')),''), lines, sub, disc, ship, tot,
    case when pct is null then null else upper(trim(_coupon)) end, _payment_method, case when _payment_method = 'card' then 'pending' else 'unpaid' end)
  returning id, orders.order_number into new_id, new_no;
  return query select new_id, new_no, tot;
end $$;
grant execute on function public.place_order(text,text,text,text,text,text,jsonb,text,text) to anon, authenticated;

-- Customer tracking by order number + phone
create or replace function public.track_order(_order_number bigint, _phone text)
returns table(order_number bigint, status text, payment_method text, payment_status text, total numeric, items jsonb, governorate text, city text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select o.order_number, o.status, o.payment_method, o.payment_status, o.total, o.items, o.governorate, o.city, o.created_at
  from public.orders o where o.order_number = _order_number and o.phone = _phone
$$;
grant execute on function public.track_order(bigint, text) to anon, authenticated;

-- Return stock when an order is cancelled
create or replace function public.restock_on_cancel()
returns trigger language plpgsql security definer set search_path = public as $$
declare it jsonb;
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    for it in select * from jsonb_array_elements(old.items) loop
      update public.products set stock = stock + (it->>'qty')::int where id = (it->>'id')::uuid;
    end loop;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger orders_restock before update on public.orders for each row execute function public.restock_on_cancel();

-- Storage policies for product images (bucket created separately)
create policy "public read product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "admin upload product images" on storage.objects for insert to authenticated with check (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));
create policy "admin update product images" on storage.objects for update to authenticated using (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));
create policy "admin delete product images" on storage.objects for delete to authenticated using (bucket_id = 'product-images' and public.has_role(auth.uid(), 'admin'));

insert into public.coupons (code, percent_off, min_order) values ('BISHO10', 10, 0);

insert into public.products (slug, name, category, price, old_price, stock, featured, description, images) values
('fast-charger-25w','شاحن سريع 25 وات USB-C','chargers',450,550,24,true,'شاحن جداري بقدرة 25 وات يدعم الشحن السريع PD لهواتف أندرويد وآيفون، مع حماية من ارتفاع الحرارة والجهد الزائد.',array['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=800&q=80&auto=format&fit=crop','https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&q=80&auto=format&fit=crop']),
('power-bank-20000','باور بانك 20000 مللي أمبير','chargers',950,null,8,true,'بطارية متنقلة بسعة كبيرة تكفي لشحن هاتفك حتى 4 مرات، بمنفذين USB ومنفذ Type-C وشاشة رقمية.',array['https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&q=80&auto=format&fit=crop']),
('cable-typec-braided','كابل Type-C مضفر 1.5 متر','cables',180,220,60,true,'كابل نايلون مضفر عالي التحمل يدعم شحن حتى 60 وات ونقل بيانات سريع.',array['https://images.unsplash.com/photo-1601524909162-ae8725290836?w=800&q=80&auto=format&fit=crop']),
('cable-lightning','كابل لايتنج لآيفون 1 متر','cables',220,null,0,false,'كابل لايتنج متوافق مع جميع أجهزة آيفون، يدعم الشحن السريع.',array['https://images.unsplash.com/photo-1601524909162-ae8725290836?w=800&q=80&auto=format&fit=crop']),
('wireless-headphones','سماعة رأس لاسلكية بعزل ضوضاء','headphones',1850,2200,12,true,'سماعة بلوتوث 5.3 بعزل نشط للضوضاء وبطارية تدوم حتى 40 ساعة.',array['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80&auto=format&fit=crop','https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&q=80&auto=format&fit=crop']),
('earbuds-pro','سماعات إيربودز برو','headphones',1250,null,18,true,'سماعات أذن لاسلكية بصوت نقي وعلبة شحن ومقاومة للعرق.',array['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80&auto=format&fit=crop','https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=800&q=80&auto=format&fit=crop']),
('silicone-case','جراب سيليكون ناعم','cases',150,null,40,true,'جراب سيليكون بملمس ناعم يحمي الهاتف من الخدوش والصدمات الخفيفة.',array['https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=800&q=80&auto=format&fit=crop']),
('armor-case','جراب مضاد للصدمات','cases',280,320,5,false,'جراب بحواف مقواة لحماية قصوى من السقوط مع ظهر شفاف.',array['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80&auto=format&fit=crop']),
('glass-protector','اسكرينة زجاج 9H','screen-protectors',120,null,100,true,'حماية زجاجية بصلابة 9H وشفافية عالية مع طبقة مقاومة للبصمات.',array['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80&auto=format&fit=crop']),
('smart-watch','ساعة ذكية رياضية','accessories',1600,1900,7,true,'ساعة ذكية لمتابعة النشاط ونبضات القلب والإشعارات، مقاومة للماء.',array['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80&auto=format&fit=crop']),
('car-holder','حامل موبايل للسيارة مغناطيسي','accessories',250,null,22,false,'حامل مغناطيسي قوي يثبت على فتحة التكييف ويدور 360 درجة.',array['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&q=80&auto=format&fit=crop']);