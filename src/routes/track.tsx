import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { OrderStatusView, type TrackedOrder } from "@/components/OrderStatus";
import { WhatsAppConfirmation } from "@/components/WhatsAppConfirmation";
export const Route = createFileRoute("/track")({
  head: () => ({ meta: [
    { title: "تتبع طلبك | Bisho Phone" }, { name: "description", content: "تابع حالة طلبك برقم الطلب ورقم الموبايل." },
    { property: "og:title", content: "تتبع طلبك | Bisho Phone" }, { property: "og:description", content: "تابع حالة طلبك برقم الطلب ورقم الموبايل." },
  ] }),
  component: Track,
});
function Track() {
  const [no, setNo] = useState(""); const [phone, setPhone] = useState("");
  const [res, setRes] = useState<TrackedOrder | null | undefined>(undefined); const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault(); const n = Number(no.replace(/\D/g, "")); if (!n || !phone.trim()) return;
    setBusy(true); const { data } = await supabase.rpc("track_order", { _order_number: n, _phone: phone.trim() }); setBusy(false);
    setRes((data?.[0] ?? null) as TrackedOrder | null);
  }
  const field = "w-full rounded-xl border bg-card px-4 py-3 text-base";
  return (
    <div className="container mx-auto max-w-xl space-y-5 px-4 py-8">
      <h1 className="text-2xl font-black">تتبع طلبك</h1>
      <form onSubmit={go} className="space-y-3">
        <input className={field} placeholder="رقم الطلب (مثال: 1001)" inputMode="numeric" dir="ltr" value={no} onChange={(e) => setNo(e.target.value)} />
        <input className={field} placeholder="رقم الموبايل المستخدم في الطلب" inputMode="numeric" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <button disabled={busy} className="w-full rounded-xl bg-primary py-3 font-bold text-primary-foreground">{busy ? "جاري البحث..." : "تتبع"}</button>
      </form>
      {res === null && <p className="text-center text-destructive">لم نجد طلباً بهذه البيانات.</p>}
      {res && <><OrderStatusView o={res} /><WhatsAppConfirmation order={res} phone={phone.trim()} /></>}
    </div>
  );
}
