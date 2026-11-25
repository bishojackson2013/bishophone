import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { formatEGP, getCategory, productQuery, productsQuery } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { ProductCard } from "@/components/ProductCard";
import { getRecommendations } from "@/lib/recommendations.functions";
export const Route = createFileRoute("/product/$id")({
  head: () => ({ meta: [
    { title: "تفاصيل المنتج | Bisho Phone" },
    { name: "description", content: "صور ومواصفات وسعر المنتج ومدى توفره في Bisho Phone." },
    { property: "og:title", content: "تفاصيل المنتج | Bisho Phone" },
    { property: "og:description", content: "إكسسوارات موبايل أصلية مع توصيل لكل المحافظات." },
  ] }),
  component: ProductPage,
});
function ProductPage() {
  const { id } = Route.useParams();
  const { data: p, isLoading } = useQuery(productQuery(id));
  const { data: all } = useQuery(productsQuery());
  const { data: rec, isLoading: recLoading } = useQuery({ queryKey: ["recs", p?.id], enabled: !!p?.id, staleTime: 10 * 60_000, queryFn: () => getRecommendations({ data: { productId: p!.id } }) });
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  if (isLoading) return <div className="container mx-auto px-4 py-8"><div className="aspect-square animate-pulse rounded-3xl bg-muted md:w-1/2" /></div>;
  if (!p) return <div className="p-16 text-center">المنتج غير متوفر. <Link to="/" className="text-primary">الرئيسية</Link></div>;
  const byId = new Map((all ?? []).map((x) => [x.id, x]));
  const related = (rec?.ids ?? []).map((i) => byId.get(i)).filter((x): x is NonNullable<typeof x> => !!x);
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid gap-6 md:grid-cols-2 md:gap-10">
        <div>
          <div className="aspect-square overflow-hidden rounded-3xl border bg-muted">{p.images[img] && <img src={p.images[img]} alt={p.name} className="h-full w-full object-cover" />}</div>
          {p.images.length > 1 && <div className="mt-3 flex gap-2 overflow-x-auto">{p.images.map((src, i) => (
            <button key={i} onClick={() => setImg(i)} className={`h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 ${i === img ? "border-primary" : "border-transparent"}`}><img src={src} alt="" className="h-full w-full object-cover" /></button>))}</div>}
        </div>
        <div className="space-y-4">
          <Link to="/products" search={{ category: p.category }} className="text-sm font-bold text-primary">{getCategory(p.category)?.name}</Link>
          <h1 className="text-2xl font-black md:text-3xl">{p.name}</h1>
          <div className="flex items-baseline gap-3"><span className="text-3xl font-black text-primary">{formatEGP(p.price)}</span>
            {p.old_price && <span className="text-lg text-muted-foreground line-through">{formatEGP(p.old_price)}</span>}</div>
          <div className={`text-sm font-bold ${p.stock === 0 ? "text-destructive" : "text-success"}`}>
            {p.stock === 0 ? "غير متوفر حالياً" : p.stock <= 5 ? `متبقي ${p.stock} قطع فقط` : "متوفر في المخزون"}</div>
          <p className="whitespace-pre-line leading-loose text-muted-foreground">{p.description}</p>
          {p.stock > 0 && <div className="flex gap-3">
            <div className="flex items-center rounded-xl border">
              <button className="px-4 py-3" onClick={() => setQty(Math.min(p.stock, qty + 1))}>+</button>
              <span className="w-8 text-center font-bold">{qty}</span>
              <button className="px-4 py-3" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            </div>
            <button onClick={() => { add(p.id, qty); toast.success("تمت الإضافة إلى السلة"); }} className="flex-1 rounded-xl bg-primary py-3 font-bold text-primary-foreground shadow-elegant hover:bg-primary/90">أضف للسلة</button>
          </div>}
          <ul className="space-y-1 rounded-2xl bg-secondary p-4 text-sm"><li>🚚 توصيل لكل محافظات مصر</li><li>💵 الدفع عند الاستلام أو بالبطاقة</li><li>✅ منتجات أصلية</li></ul>
        </div>
      </div>
      {(recLoading || related.length > 0) && <section className="mt-12"><h2 className="mb-4 text-xl font-black">قد يعجبك أيضاً</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{recLoading ? [0, 1, 2, 3].map((i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-muted" />) : related.map((x) => <ProductCard key={x.id} p={x} />)}</div></section>}
    </div>
  );
}
