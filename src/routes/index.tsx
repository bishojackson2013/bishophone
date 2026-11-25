import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { categories, productsQuery, FREE_SHIPPING_FROM, formatEGP } from "@/lib/products";
import { ProductCard, ProductGridSkeleton } from "@/components/ProductCard";
export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Bisho Phone | إكسسوارات الموبايل في مصر" },
    { name: "description", content: "شواحن، كابلات، سماعات، جرابات واسكرينات حماية بأفضل الأسعار مع الدفع عند الاستلام والتوصيل لكل محافظات مصر." },
    { property: "og:title", content: "Bisho Phone | إكسسوارات الموبايل في مصر" },
    { property: "og:description", content: "إكسسوارات موبايل أصلية مع توصيل لكل المحافظات." },
  ] }),
  component: Index,
});
function Index() {
  const { data, isLoading } = useQuery(productsQuery());
  const featured = (data ?? []).filter((p) => p.featured).slice(0, 8);
  const hero = featured[0];
  return (
    <div className="container mx-auto space-y-12 px-4 py-5">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-hero p-7 text-primary-foreground shadow-elegant md:p-14">
        <div className="relative z-10 max-w-lg space-y-4">
          <span className="inline-block rounded-full bg-accent px-3 py-1 text-xs font-black text-accent-foreground">عروض حتى 20% 🔥</span>
          <h1 className="text-3xl font-black leading-tight md:text-5xl">كل إكسسوارات موبايلك في مكان واحد</h1>
          <p className="opacity-85">منتجات أصلية، أسعار تنافسية، وتوصيل سريع لباب بيتك في أي محافظة.</p>
          <Link to="/products" search={{ category: undefined }} className="inline-block rounded-xl bg-background px-6 py-3 font-bold text-primary">تسوق الآن</Link>
        </div>
        {hero?.images[0] && <img src={hero.images[0]} alt="" className="absolute -bottom-10 -left-10 hidden h-80 w-80 rounded-full object-cover opacity-90 ring-8 ring-primary-foreground/10 md:block" />}
      </section>
      <section className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border-r-4 border-accent bg-secondary p-5"><div className="text-sm font-bold text-primary">كود خصم</div><div className="mt-1 text-lg font-black">استخدم BISHO10 واحصل على خصم 10%</div></div>
        <div className="rounded-2xl border-r-4 border-accent bg-secondary p-5"><div className="text-sm font-bold text-primary">شحن مجاني</div><div className="mt-1 text-lg font-black">للطلبات فوق {formatEGP(FREE_SHIPPING_FROM)}</div></div>
      </section>
      <section>
        <h2 className="mb-4 text-2xl font-black">تسوق حسب القسم</h2>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
          {categories.map((c) => (
            <Link key={c.slug} to="/products" search={{ category: c.slug }} className="flex flex-col items-center gap-2 rounded-2xl border bg-card p-4 text-center transition hover:border-primary hover:shadow-card">
              <span className="text-3xl">{c.icon}</span><span className="text-sm font-bold">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>
      <section>
        <div className="mb-4 flex items-end justify-between"><h2 className="text-2xl font-black">منتجات مميزة</h2>
          <Link to="/products" search={{ category: undefined }} className="text-sm font-bold text-primary">عرض الكل ←</Link></div>
        {isLoading ? <ProductGridSkeleton /> : <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{featured.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
      </section>
    </div>
  );
}
