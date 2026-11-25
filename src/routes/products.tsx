import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { categories, getCategory, productsQuery } from "@/lib/products";
import { ProductCard, ProductGridSkeleton } from "@/components/ProductCard";
export const Route = createFileRoute("/products")({
  validateSearch: (s: Record<string, unknown>): { category: string | undefined } => ({ category: typeof s["category"] === "string" ? s["category"] : undefined }),
  head: () => ({ meta: [
    { title: "كل المنتجات | Bisho Phone" },
    { name: "description", content: "تصفح كل إكسسوارات الموبايل: شواحن، كابلات، سماعات، جرابات والمزيد." },
    { property: "og:title", content: "كل المنتجات | Bisho Phone" },
    { property: "og:description", content: "تصفح كل إكسسوارات الموبايل بأفضل الأسعار." },
  ] }),
  component: Catalog,
});
function Catalog() {
  const { category } = Route.useSearch();
  const { data, isLoading } = useQuery(productsQuery());
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("new");
  let list = (data ?? []).filter((p) => (!category || p.category === category) && (!q || p.name.includes(q.trim())));
  if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
  const cat = category ? getCategory(category) : undefined;
  const chip = "whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-semibold";
  const on = "border-primary bg-primary text-primary-foreground";
  return (
    <div className="container mx-auto px-4 py-6">
      <h1 className="mb-4 text-2xl font-black md:text-3xl">{cat?.name ?? "كل المنتجات"}</h1>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        <Link to="/products" search={{ category: undefined }} className={`${chip} ${!category ? on : ""}`}>الكل</Link>
        {categories.map((c) => <Link key={c.slug} to="/products" search={{ category: c.slug }} className={`${chip} ${category === c.slug ? on : ""}`}>{c.name}</Link>)}
      </div>
      <div className="mb-5 flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث عن منتج..." className="flex-1 rounded-xl border bg-card px-4 py-2.5 text-sm" />
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-xl border bg-card px-3 text-sm">
          <option value="new">الأحدث</option><option value="low">الأقل سعراً</option><option value="high">الأعلى سعراً</option>
        </select>
      </div>
      {isLoading ? <ProductGridSkeleton /> : list.length === 0 ? <p className="py-10 text-center text-muted-foreground">لا توجد منتجات مطابقة حالياً.</p> :
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </div>
  );
}
