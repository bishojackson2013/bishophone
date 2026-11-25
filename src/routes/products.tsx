import { createFileRoute, Link } from "@tanstack/react-router";
import { categories, getCategory, products } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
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
  const list = category ? products.filter((p) => p.category === category) : products;
  const cat = category ? getCategory(category) : undefined;
  const chip = "rounded-full border px-4 py-1.5 text-sm font-semibold";
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-5 text-3xl font-black">{cat?.name ?? "كل المنتجات"}</h1>
      <div className="mb-6 flex flex-wrap gap-2">
        <Link to="/products" search={{ category: undefined }} className={`${chip} ${!category ? "border-primary bg-primary text-primary-foreground" : ""}`}>الكل</Link>
        {categories.map((c) => <Link key={c.slug} to="/products" search={{ category: c.slug }} className={`${chip} ${category === c.slug ? "border-primary bg-primary text-primary-foreground" : ""}`}>{c.name}</Link>)}
      </div>
      {list.length === 0 ? <p className="text-muted-foreground">لا توجد منتجات في هذا القسم حالياً.</p> :
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>}
    </div>
  );
}
