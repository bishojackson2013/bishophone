import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { formatEGP, orderStatuses, paymentStatuses } from "@/lib/products";
export const Route = createFileRoute("/_authenticated/admin/")({ component: Orders });
function Orders() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState("all");
  const [open, setOpen] = useState<string | null>(null);
  const { data, isLoading } = useQuery({ queryKey: ["admin-orders"], queryFn: async () => {
    const { data, error } = await supabase.from("orders").select("*").order("created_at", { ascending: false }).limit(500); if (error) throw error; return data; } });
  async function setStatus(id: string, status: string) {
    if (status === "cancelled" && !confirm("إلغاء الطلب سيعيد الكميات للمخزون. متأكد؟")) return;
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) { toast.error("تعذر التحديث"); return; }
    toast.success("تم تحديث الحالة"); qc.invalidateQueries({ queryKey: ["admin-orders"] }); qc.invalidateQueries({ queryKey: ["admin-products"] });
  }
  const list = (data ?? []).filter((o) => filter === "all" || o.status === filter);
  const count = (s: string) => (data ?? []).filter((o) => o.status === s).length;
  return (
    <div className="space-y-3">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {["all", ...Object.keys(orderStatuses)].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`whitespace-nowrap rounded-full border px-3 py-1 text-xs font-bold ${filter === s ? "border-primary bg-primary text-primary-foreground" : ""}`}>
            {s === "all" ? `الكل (${data?.length ?? 0})` : `${orderStatuses[s]} (${count(s)})`}</button>))}
      </div>
      {isLoading ? <p className="text-muted-foreground">جاري التحميل...</p> : list.length === 0 ? <p className="py-10 text-center text-muted-foreground">لا توجد طلبات.</p> :
        list.map((o) => (
          <div key={o.id} className="rounded-2xl border bg-card p-4">
            <button onClick={() => setOpen(open === o.id ? null : o.id)} className="flex w-full items-start justify-between gap-2 text-right">
              <div><div className="font-black">#{o.order_number} • {o.customer_name}</div>
                <div className="text-xs text-muted-foreground">{o.governorate} - {o.city} • {new Date(o.created_at).toLocaleString("ar-EG")}</div></div>
              <div className="text-left"><div className="font-black text-primary">{formatEGP(o.total)}</div>
                <div className="text-xs">{o.payment_method === "card" ? "💳" : "💵"} {paymentStatuses[o.payment_status]}</div></div>
            </button>
            {open === o.id && (
              <div className="mt-3 space-y-2 border-t pt-3 text-sm">
                <div>📞 <a href={`tel:${o.phone}`} dir="ltr" className="font-bold text-primary">{o.phone}</a></div>
                <div>📍 {o.address}</div>
                {o.notes && <div>📝 {o.notes}</div>}
                <ul className="divide-y rounded-xl bg-muted p-2">{(o.items as { name: string; qty: number; price: number }[]).map((it, i) => <li key={i} className="flex justify-between py-1"><span>{it.name} × {it.qty}</span><span>{formatEGP(it.price * it.qty)}</span></li>)}</ul>
                <div className="text-xs text-muted-foreground">المجموع {formatEGP(o.subtotal)} • خصم {formatEGP(o.discount)}{o.coupon_code ? ` (${o.coupon_code})` : ""} • شحن {formatEGP(o.shipping)}</div>
              </div>
            )}
            <select value={o.status} onChange={(e) => setStatus(o.id, e.target.value)} disabled={o.status === "cancelled"} className="mt-3 w-full rounded-xl border bg-background px-3 py-2 text-sm font-bold">
              {Object.entries(orderStatuses).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        ))}
    </div>
  );
}
