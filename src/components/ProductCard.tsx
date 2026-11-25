import { Link } from "@tanstack/react-router";
import { formatEGP, type Product } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { toast } from "sonner";
export function ProductCard({ p }: { p: Product }) {
  const { add } = useCart();
  const off = p.old_price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition hover:-translate-y-1 hover:shadow-elegant">
      <Link to="/product/$id" params={{ id: p.slug }} className="relative block aspect-square overflow-hidden bg-muted">
        {p.images[0] && <img src={p.images[0]} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
        {off > 0 && <span className="absolute top-2 right-2 rounded-full bg-accent px-2 py-0.5 text-xs font-black text-accent-foreground">-{off}%</span>}
        {p.stock === 0 && <span className="absolute inset-0 flex items-center justify-center bg-foreground/50 font-bold text-background">نفذت الكمية</span>}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <Link to="/product/$id" params={{ id: p.slug }} className="line-clamp-2 text-sm font-semibold leading-snug hover:text-primary">{p.name}</Link>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2">
          <span className="font-extrabold text-primary">{formatEGP(p.price)}</span>
          {p.old_price && <span className="text-xs text-muted-foreground line-through">{formatEGP(p.old_price)}</span>}
        </div>
        <button disabled={p.stock === 0} onClick={() => { add(p.id); toast.success("تمت الإضافة إلى السلة"); }}
          className="rounded-xl bg-primary py-2 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-40">أضف للسلة</button>
      </div>
    </div>
  );
}
export function ProductGridSkeleton() {
  return <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-muted" />)}</div>;
}
