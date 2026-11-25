import { formatEGP, orderStatuses, paymentStatuses } from "@/lib/products";
export type TrackedOrder = { order_number: number; status: string; payment_method: string; payment_status: string; total: number; items: unknown; governorate: string; city: string; created_at: string };
const steps = ["pending", "confirmed", "shipped", "delivered"];
export function OrderStatusView({ o }: { o: TrackedOrder }) {
  const idx = steps.indexOf(o.status);
  const items = (o.items as { name: string; qty: number; price: number }[]) ?? [];
  return (
    <div className="space-y-5 rounded-2xl border bg-card p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div><div className="text-sm text-muted-foreground">رقم الطلب</div><div className="text-2xl font-black">#{o.order_number}</div></div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${o.payment_status === "paid" ? "bg-success text-primary-foreground" : o.payment_status === "failed" ? "bg-destructive text-destructive-foreground" : "bg-secondary text-secondary-foreground"}`}>{paymentStatuses[o.payment_status]}</span>
      </div>
      {o.status === "cancelled" ? <div className="rounded-xl bg-destructive/10 p-3 font-bold text-destructive">تم إلغاء هذا الطلب</div> : (
        <ol className="grid grid-cols-4 gap-1 text-center text-xs">
          {steps.map((s, i) => (
            <li key={s} className="space-y-1">
              <div className={`mx-auto h-2 rounded-full ${i <= idx ? "bg-primary" : "bg-muted"}`} />
              <div className={i <= idx ? "font-bold text-primary" : "text-muted-foreground"}>{orderStatuses[s]}</div>
            </li>
          ))}
        </ol>
      )}
      <ul className="divide-y text-sm">{items.map((it, i) => <li key={i} className="flex justify-between py-2"><span>{it.name} × {it.qty}</span><span>{formatEGP(it.price * it.qty)}</span></li>)}</ul>
      <div className="flex justify-between border-t pt-3 font-black"><span>الإجمالي</span><span className="text-primary">{formatEGP(o.total)}</span></div>
      <div className="text-xs text-muted-foreground">التوصيل إلى: {o.governorate} - {o.city} • {new Date(o.created_at).toLocaleDateString("ar-EG")}</div>
    </div>
  );
}
