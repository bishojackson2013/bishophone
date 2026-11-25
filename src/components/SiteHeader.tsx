import { Link } from "@tanstack/react-router";
import { useCart } from "@/lib/cart";
import { categories } from "@/lib/products";
export function SiteHeader() {
  const { count } = useCart();
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="bg-gradient-primary py-1.5 text-center text-xs font-medium text-primary-foreground">توصيل لجميع محافظات مصر • الدفع عند الاستلام متاح</div>
      <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="text-2xl font-black tracking-tight"><span className="text-primary">Bisho</span> Phone</Link>
        <nav className="hidden gap-6 text-sm font-semibold md:flex">
          <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "text-primary" }}>الرئيسية</Link>
          <Link to="/products" search={{ category: undefined }} activeProps={{ className: "text-primary" }}>كل المنتجات</Link>
        </nav>
        <Link to="/cart" className="relative rounded-full bg-secondary px-4 py-2 text-sm font-bold text-secondary-foreground">
          🛒 السلة
          {count > 0 && <span className="absolute -top-1 -left-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-xs text-primary-foreground">{count}</span>}
        </Link>
      </div>
      <div className="container mx-auto flex gap-2 overflow-x-auto px-4 pb-3 text-sm">
        {categories.map((c) => (
          <Link key={c.slug} to="/products" search={{ category: c.slug }} className="whitespace-nowrap rounded-full border px-3 py-1 hover:border-primary hover:text-primary">{c.name}</Link>
        ))}
      </div>
    </header>
  );
}
export function SiteFooter() {
  return (
    <footer className="mt-16 bg-foreground py-10 text-background">
      <div className="container mx-auto grid gap-6 px-4 md:grid-cols-3">
        <div><div className="text-xl font-black">Bisho Phone</div><p className="mt-2 text-sm opacity-70">إكسسوارات موبايل أصلية بأفضل الأسعار في مصر.</p></div>
        <div className="text-sm opacity-80">💵 الدفع عند الاستلام<br />💳 الدفع بالبطاقة (قريباً)</div>
        <div className="text-sm opacity-80">🚚 توصيل خلال 2-5 أيام عمل<br />↩️ استبدال خلال 14 يوم</div>
      </div>
      <p className="mt-8 text-center text-xs opacity-50">© {new Date().getFullYear()} Bisho Phone</p>
    </footer>
  );
}
