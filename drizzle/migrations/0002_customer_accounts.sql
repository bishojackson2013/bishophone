create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  created_at timestamptz not null default now()
);
grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid());
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create or replace function public.handle_new_profile()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), coalesce(new.raw_user_meta_data->>'phone',''))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created_profile after insert on auth.users
for each row execute function public.handle_new_profile();

alter table public.orders add column user_id uuid default auth.uid();

create or replace function public.my_orders()
returns table(order_number bigint, status text, payment_method text, payment_status text, total numeric, items jsonb, governorate text, city text, created_at timestamptz, phone text)
language sql stable security definer set search_path = public as $$
  select o.order_number, o.status, o.payment_method, o.payment_status, o.total, o.items, o.governorate, o.city, o.created_at, o.phone
  from public.orders o where auth.uid() is not null and o.user_id = auth.uid()
  order by o.created_at desc
$$;
revoke execute on function public.my_orders() from public, anon;
grant execute on function public.my_orders() to authenticated;