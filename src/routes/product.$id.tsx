import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { formatEGP, getCategory, getProduct, products } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { ProductCard } from "@/components/ProductCard";
export const Route = createFileRoute("/product/$id")({
  loader: ({ params }) => { const p = getProduct(params.id); if (!p) throw notFound(); return p; },
  head: ({ loaderData }) => ({ meta: loaderData ? [
    { title: `${loaderData.name} | Bisho Phone` },
    { name: "description", content: loaderData.description },
    { property: "og:title", content: loaderData.name },
    { property: "og:description", content: loaderData.description },
    { property: "og:image", content: loaderData.images[0]! },
    { name: "twitter:image", content: loaderData.images[0]! },
  ] : [{ title: "المنتج غير متوفر" }, { name: "robots", content: "noindex" }] }),
  notFoundComponent: () => <div className="p-16 text-center">المنتج غير موجود. <Link to="/" className="text-primary">الرئيسية</Link></div>,
  component: ProductPage,
});
function ProductPage() {
  const p = Route.useLoaderData();
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid gap-8 md:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-3xl border bg-muted"><img src={p.images[img]} alt={p.name} className="h-full w-full object-cover" /></div>
          {p.images.length > 1 && <div className="mt-3 flex gap-3">{p.images.map((src, i) => (
            <button key={i} onClick={() => setImg(i)} className={`h-20 w-20 overflow-hidden rounded-xl border-2 ${i === img ? "border-primary" : "border-transparent"}`}><img src={src} alt="" className="h-full w-full object-cover" /></button>))}</div>}
        </div>
        <div className="space-y-5">
          <Link to="/products" search={{ category: p.category }} className="text-sm font-bold text-primary">{getCategory(p.category)?.name}</Link>
          <h1 className="text-3xl font-black">{p.name}</h1>
          <div className="flex items-baseline gap-3"><span className="text-3xl font-black text-primary">{formatEGP(p.price)}</span>
            {p.oldPrice && <span className="text-lg text-muted-foreground line-through">{formatEGP(p.oldPrice)}</span>}</div>
          <div className={`text-sm font-bold ${p.stock === 0 ? "text-destructive" : "text-success"}`}>
            {p.stock === 0 ? "غير متوفر حالياً" : p.stock <= 5 ? `متبقي ${p.stock} قطع فقط` : "متوفر في المخزون"}</div>
          <p className="leading-loose text-muted-foreground">{p.description}</p>
          {p.stock > 0 && <div className="flex gap-3">
            <div className="flex items-center rounded-xl border">
              <button className="px-4 py-3" onClick={() => setQty(Math.min(p.stock, qty + 1))}>+</button>
              <span className="w-8 text-center font-bold">{qty}</span>
              <button className="px-4 py-3" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
            </div>
            <button onClick={() => { add(p.id, qty); toast.success("تمت الإضافة إلى السلة"); }} className="flex-1 rounded-xl bg-primary py-3 font-bold text-primary-foreground shadow-elegant hover:bg-primary/90">أضف للسلة</button>
          </div>}
          <ul className="space-y-1 rounded-2xl bg-secondary p-4 text-sm"><li>🚚 توصيل لكل محافظات مصر</li><li>💵 الدفع عند الاستلام</li><li>✅ ضمان على المنتجات</li></ul>
        </div>
      </div>
      {related.length > 0 && <section className="mt-14"><h2 className="mb-5 text-2xl font-black">منتجات مشابهة</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{related.map((x) => <ProductCard key={x.id} p={x} />)}</div></section>}
    </div>
  );
}
