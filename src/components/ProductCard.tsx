import { Link } from "@tanstack/react-router";
import { formatEGP, type Product } from "@/lib/products";
import { useCart } from "@/lib/cart";
import { toast } from "sonner";
export function ProductCard({ p }: { p: Product }) {
  const { add } = useCart();
  const off = p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-card transition hover:-translate-y-1 hover:shadow-elegant">
      <Link to="/product/$id" params={{ id: p.id }} className="relative block aspect-square overflow-hidden bg-muted">
        <img src={p.images[0]} alt={p.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        {off > 0 && <span className="absolute top-3 right-3 rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">-{off}%</span>}
        {p.stock === 0 && <span className="absolute inset-0 flex items-center justify-center bg-foreground/50 font-bold text-background">نفذت الكمية</span>}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link to="/product/$id" params={{ id: p.id }} className="line-clamp-2 font-semibold leading-snug hover:text-primary">{p.name}</Link>
        <div className="mt-auto flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-primary">{formatEGP(p.price)}</span>
          {p.oldPrice && <span className="text-sm text-muted-foreground line-through">{formatEGP(p.oldPrice)}</span>}
        </div>
        <button disabled={p.stock === 0} onClick={() => { add(p.id); toast.success("تمت الإضافة إلى السلة"); }}
          className="rounded-xl bg-primary py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-40">أضف للسلة</button>
      </div>
    </div>
  );
}
