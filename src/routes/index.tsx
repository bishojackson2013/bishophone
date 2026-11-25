import { createFileRoute, Link } from "@tanstack/react-router";
import { categories, products } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Bisho Phone | إكسسوارات الموبايل في مصر" },
    { name: "description", content: "تسوق شواحن، كابلات، سماعات، جرابات واسكرينات حماية بأفضل الأسعار مع الدفع عند الاستلام في كل مصر." },
    { property: "og:title", content: "Bisho Phone | إكسسوارات الموبايل في مصر" },
    { property: "og:description", content: "إكسسوارات موبايل أصلية مع توصيل لكل المحافظات." },
  ] }),
  component: Index,
});
function Index() {
  const featured = products.filter((p) => p.featured);
  return (
    <div className="container mx-auto space-y-14 px-4 py-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-hero p-8 text-primary-foreground shadow-elegant md:p-14">
        <div className="relative z-10 max-w-lg space-y-4">
          <span className="inline-block rounded-full bg-primary-foreground/15 px-3 py-1 text-xs font-bold">عروض الشتاء 🔥 خصم حتى 20%</span>
          <h1 className="text-3xl font-black leading-tight md:text-5xl">كل إكسسوارات موبايلك في مكان واحد</h1>
          <p className="opacity-85">منتجات أصلية، أسعار تنافسية، وتوصيل سريع لباب بيتك.</p>
          <Link to="/products" search={{ category: undefined }} className="inline-block rounded-xl bg-background px-6 py-3 font-bold text-primary">تسوق الآن</Link>
        </div>
        <img src={products[4]!.images[0]} alt="" className="absolute -bottom-10 -left-10 hidden h-80 w-80 rounded-full object-cover opacity-90 ring-8 ring-primary-foreground/10 md:block" />
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-secondary p-6"><div className="text-sm font-bold text-primary">كود خصم</div><div className="mt-1 text-xl font-black">استخدم BISHO10 واحصل على خصم 10%</div></div>
        <div className="rounded-2xl bg-secondary p-6"><div className="text-sm font-bold text-primary">شحن مجاني</div><div className="mt-1 text-xl font-black">للطلبات فوق 1,000 ج.م</div></div>
      </section>
      <section>
        <h2 className="mb-5 text-2xl font-black">تسوق حسب القسم</h2>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
          {categories.map((c) => (
            <Link key={c.slug} to="/products" search={{ category: c.slug }} className="flex flex-col items-center gap-2 rounded-2xl border bg-card p-4 text-center transition hover:border-primary hover:shadow-card">
              <span className="text-3xl">{c.icon}</span><span className="text-sm font-bold">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>
      <section>
        <div className="mb-5 flex items-end justify-between"><h2 className="text-2xl font-black">منتجات مميزة</h2>
          <Link to="/products" search={{ category: undefined }} className="text-sm font-bold text-primary">عرض الكل ←</Link></div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>
    </div>
  );
}
