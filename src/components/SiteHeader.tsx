import { Link } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { useCart } from "@/lib/cart";
import { categories } from "@/lib/products";
import { getStoreWhatsAppUrl, localDisplayNumber, STORE_WHATSAPP_NUMBER } from "@/lib/whatsapp";
import logo from "@/assets/bisho-phone-logo.png";
export function SiteHeader() {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="bg-primary py-1.5 text-center text-xs font-medium text-primary-foreground">🚚 توصيل لكل محافظات مصر • <span className="text-accent">الدفع عند الاستلام</span></div>
      <div className="container mx-auto flex items-center justify-between gap-3 px-4 py-2">
        <Link to="/" aria-label="Bisho Phone"><img src={logo} alt="Bisho Phone" width={1536} height={640} className="h-12 w-auto" /></Link>
        <nav className="hidden gap-6 text-sm font-semibold md:flex">
          <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "text-primary" }}>الرئيسية</Link>
          <Link to="/products" search={{ category: undefined }} activeProps={{ className: "text-primary" }}>كل المنتجات</Link>
          <Link to="/track" activeProps={{ className: "text-primary" }}>تتبع طلبك</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/track" className="rounded-full border px-3 py-2 text-xs font-bold md:hidden">تتبع</Link>
          <Link to="/cart" className="relative rounded-full bg-secondary px-4 py-2 text-sm font-bold text-secondary-foreground">
            🛒 السلة
            {count > 0 && <span className="absolute -top-1 -left-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-black text-accent-foreground">{count}</span>}
          </Link>
        </div>
      </div>
      <div className="container mx-auto flex gap-2 overflow-x-auto px-4 pb-2 text-sm">
        {categories.map((c) => (
          <Link key={c.slug} to="/products" search={{ category: c.slug }} className="whitespace-nowrap rounded-full border px-3 py-1 hover:border-primary hover:text-primary">{c.name}</Link>
        ))}
      </div>
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer className="mt-16 bg-primary py-10 text-primary-foreground">
      <div className="container mx-auto grid gap-6 px-4 md:grid-cols-3">
        <div><div className="text-xl font-black">Bisho <span className="text-accent">Phone</span></div><p className="mt-2 text-sm opacity-80">إكسسوارات موبايل أصلية بأفضل الأسعار في مصر.</p></div>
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
