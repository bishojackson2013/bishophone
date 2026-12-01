import { Link } from "@tanstack/react-router";
import { MessageCircle, Home, LayoutGrid, Truck, ShoppingBag, UserRound } from "lucide-react";
import { useCart } from "@/lib/cart";
import { categories } from "@/lib/products";
import { getStoreWhatsAppUrl, localDisplayNumber, STORE_WHATSAPP_NUMBER } from "@/lib/whatsapp";
import logoAsset from "@/assets/bisho-phone-logo.png.asset.json";

export function SiteHeader() {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 glass-strong rounded-b-3xl border-t-0">
      <div className="bg-primary py-1.5 text-center text-xs font-medium text-primary-foreground">
        🚚 توصيل لكل محافظات مصر • <span className="text-accent">الدفع عند الاستلام</span>
      </div>
      <div className="container mx-auto flex items-center justify-between gap-3 px-4 py-2">
        <Link to="/" aria-label="Bisho Phone">
          <img src={logoAsset.url} alt="Bisho Phone" width={1253} height={506} className="h-20 w-auto md:h-24" />
        </Link>
        <nav className="hidden gap-6 text-sm font-semibold md:flex">
          <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "text-primary" }}>الرئيسية</Link>
          <Link to="/products" search={{ category: undefined }} activeProps={{ className: "text-primary" }}>كل المنتجات</Link>
          <Link to="/track" activeProps={{ className: "text-primary" }}>تتبع طلبك</Link>
          <Link to="/account" activeProps={{ className: "text-primary" }}>حسابي</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/account" aria-label="حسابي" className="glass hidden rounded-full p-2 md:inline-flex"><UserRound className="h-5 w-5" /></Link>
          <Link to="/cart" className="glass relative rounded-full px-4 py-2 text-sm font-bold text-secondary-foreground">
            🛒 السلة
            {count > 0 && <span className="absolute -top-1 -left-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-black text-accent-foreground">{count}</span>}
          </Link>
        </div>
      </div>
      <div className="container mx-auto flex gap-2 overflow-x-auto px-4 pb-2 text-sm">
        {categories.map((c) => (
          <Link key={c.slug} to="/products" search={{ category: c.slug }} className="glass whitespace-nowrap rounded-full px-3 py-1 font-semibold transition hover:text-primary">{c.name}</Link>
        ))}
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 mb-20 rounded-t-3xl bg-gradient-hero md:mb-0 py-10 text-primary-foreground">
      <div className="container mx-auto grid gap-6 px-4 md:grid-cols-3">
        <div><div className="text-xl font-black">Bisho <span className="text-accent">Phone</span></div><p className="mt-2 text-sm opacity-80">إكسسوارات موبايل أصلية بأفضل الأسعار.</p></div>
        <div className="text-sm opacity-90">💵 الدفع عند الاستلام<br />💳 الدفع بالبطاقة عبر Paymob
          <p className="mt-2 font-bold opacity-100">لأي استفسار، يرجى الاتصال بالرقم</p>
          <a
            href={getStoreWhatsAppUrl("أهلًا Bisho Phone 👋 عندي استفسار عن الدفع ببطاقة Paymob.")}
            target="_blank"
            rel="noopener noreferrer"
            dir="ltr"
            className="mt-1 inline-flex min-h-9 items-center gap-2 font-black text-accent underline underline-offset-4"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            {localDisplayNumber(STORE_WHATSAPP_NUMBER)}
          </a>
        </div>
        <div className="text-sm opacity-90">🚚 توصيل للقاهرة والإسكندرية وكل المحافظات<br /><Link to="/track" className="underline">تتبع طلبك</Link></div>
      </div>
      <p className="mt-8 text-center text-xs opacity-60">© {new Date().getFullYear()} Bisho Phone</p>
    </footer>
  );
}

const tabs = [
  { to: "/", label: "الرئيسية", icon: Home, exact: true },
  { to: "/products", label: "المنتجات", icon: LayoutGrid },
  { to: "/track", label: "تتبع", icon: Truck },
  { to: "/account", label: "حسابي", icon: UserRound },
  { to: "/cart", label: "السلة", icon: ShoppingBag },
] as const;

export function MobileTabBar() {
  const { count } = useCart();
  return (
    <nav aria-label="القائمة السفلية" className="glass-strong fixed inset-x-3 bottom-3 z-50 grid grid-cols-5 rounded-[1.75rem] px-1 py-1.5 md:hidden">
      {tabs.map((t) => (
        <Link key={t.to} to={t.to} activeOptions={{ exact: "exact" in t }} className="relative flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-bold text-muted-foreground transition"
          activeProps={{ className: "bg-primary/10 text-primary" }}>
          <t.icon className="h-5 w-5" aria-hidden="true" />
          {t.label}
          {t.to === "/cart" && count > 0 && <span className="absolute top-0 right-3 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-black text-accent-foreground">{count}</span>}
        </Link>
      ))}
    </nav>
  );
}
