import { createFileRoute, Link } from "@tanstack/react-router";
import { useCart } from "@/lib/cart";
import { formatEGP, getProduct } from "@/lib/products";
export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [
    { title: "سلة التسوق | Bisho Phone" }, { name: "description", content: "راجع منتجاتك قبل إتمام الطلب." },
    { property: "og:title", content: "سلة التسوق | Bisho Phone" }, { property: "og:description", content: "راجع منتجاتك قبل إتمام الطلب." },
  ] }),
  component: CartPage,
});
function CartPage() {
  const { items, setQty, remove } = useCart();
  const rows = items.map((i) => ({ ...i, p: getProduct(i.id) })).filter((r) => r.p);
  const subtotal = rows.reduce((a, r) => a + r.p!.price * r.qty, 0);
  const shipping = subtotal >= 1000 || subtotal === 0 ? 0 : 60;
  if (rows.length === 0) return <div className="container mx-auto px-4 py-20 text-center"><div className="text-5xl">🛒</div><h1 className="mt-4 text-2xl font-black">سلتك فاضية</h1>
    <Link to="/products" search={{ category: undefined }} className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground">ابدأ التسوق</Link></div>;
  return (
    <div className="container mx-auto grid gap-8 px-4 py-8 md:grid-cols-3">
      <div className="space-y-3 md:col-span-2">
        <h1 className="mb-2 text-3xl font-black">سلة التسوق</h1>
        {rows.map(({ p, qty }) => (
          <div key={p!.id} className="flex gap-4 rounded-2xl border bg-card p-3">
            <img src={p!.images[0]} alt="" className="h-24 w-24 rounded-xl object-cover" />
            <div className="flex flex-1 flex-col gap-2">
              <Link to="/product/$id" params={{ id: p!.id }} className="font-bold">{p!.name}</Link>
              <span className="font-bold text-primary">{formatEGP(p!.price)}</span>
              <div className="mt-auto flex items-center justify-between">
                <div className="flex items-center rounded-lg border text-sm">
                  <button className="px-3 py-1" onClick={() => setQty(p!.id, Math.min(p!.stock, qty + 1))}>+</button><span className="w-6 text-center">{qty}</span>
                  <button className="px-3 py-1" onClick={() => setQty(p!.id, qty - 1)}>−</button></div>
                <button onClick={() => remove(p!.id)} className="text-sm text-destructive">حذف</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <aside className="h-fit space-y-3 rounded-2xl border bg-card p-5 shadow-card">
        <h2 className="text-lg font-black">ملخص الطلب</h2>
        <div className="flex justify-between text-sm"><span>المجموع الفرعي</span><span>{formatEGP(subtotal)}</span></div>
        <div className="flex justify-between text-sm"><span>الشحن</span><span>{shipping ? formatEGP(shipping) : "مجاني"}</span></div>
        <div className="flex justify-between border-t pt-3 text-lg font-black"><span>الإجمالي</span><span className="text-primary">{formatEGP(subtotal + shipping)}</span></div>
        <button disabled className="w-full rounded-xl bg-primary py-3 font-bold text-primary-foreground opacity-60">إتمام الطلب (الخطوة التالية)</button>
        <p className="text-center text-xs text-muted-foreground">الدفع وأكواد الخصم سيتم تفعيلها مع لوحة التحكم.</p>
      </aside>
    </div>
  );
}
