import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { formatEGP, governorates } from "@/lib/products";
import { useCartLines } from "@/lib/use-cart-lines";
import { rememberOrder } from "@/lib/my-orders";
import { startPaymobPayment } from "@/lib/paymob.functions";
import { getStoreWhatsAppUrl, localDisplayNumber, STORE_WHATSAPP_NUMBER } from "@/lib/whatsapp";
import { MessageCircle } from "lucide-react";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [
    { title: "إتمام الطلب | Bisho Phone" }, { name: "description", content: "أدخل بيانات التوصيل واختر طريقة الدفع." },
    { property: "og:title", content: "إتمام الطلب | Bisho Phone" }, { property: "og:description", content: "أدخل بيانات التوصيل واختر طريقة الدفع." },
  ] }),
  component: Checkout,
});

const schema = z.object({
  name: z.string().trim().min(2, "اكتب الاسم بالكامل").max(100),
  phone: z.string().trim().regex(/^01[0125][0-9]{8}$/, "رقم موبايل مصري غير صحيح (مثال: 01012345678)"),
  governorate: z.string().min(1, "اختر المحافظة"),
  city: z.string().trim().min(2, "اكتب المدينة / المنطقة").max(100),
  address: z.string().trim().min(5, "اكتب العنوان بالتفصيل").max(500),
  notes: z.string().max(500).optional(),
});
const errMap: Record<string, string> = {
  invalid_coupon: "كود الخصم غير صالح", product_unavailable: "أحد المنتجات لم يعد متاحاً", empty_cart: "السلة فاضية",
  invalid_phone: "رقم الموبايل غير صحيح",
};

function Checkout() {
  const { rows, subtotal, shipping, clear, isLoading } = useCartLines();
  const navigate = useNavigate();
  const startPay = useServerFn(startPaymobPayment);
  const [form, setForm] = useState({ name: "", phone: "", governorate: "", city: "", address: "", notes: "" });
  const [pay, setPay] = useState<"cod" | "card">("cod");
  const [code, setCode] = useState("");
  const [pct, setPct] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const discount = pct ? Math.round(subtotal * pct) / 100 : 0;
  const total = subtotal - discount + shipping;
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });

  async function applyCoupon() {
    if (!code.trim()) return;
    const { data } = await supabase.rpc("check_coupon", { _code: code, _subtotal: subtotal });
    if (data) { setPct(data); toast.success(`تم تطبيق خصم ${data}%`); } else { setPct(null); toast.error("كود الخصم غير صالح أو منتهي"); }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const r = schema.safeParse(form);
    if (!r.success) { setErrors(Object.fromEntries(r.error.issues.map((i) => [String(i.path[0]), i.message]))); return; }
    setErrors({}); setBusy(true);
    const { data, error } = await supabase.rpc("place_order", {
      _name: r.data.name, _phone: r.data.phone, _governorate: r.data.governorate, _city: r.data.city, _address: r.data.address,
      _notes: r.data.notes ?? "", _items: rows.map((x) => ({ id: x.p.id, qty: x.qty })), _coupon: pct ? code : "", _payment_method: pay,
    });
    if (error || !data?.[0]) {
      setBusy(false);
      const m = error?.message ?? "";
      toast.error(m.startsWith("out_of_stock") ? `الكمية غير كافية: ${m.split(":")[1] ?? ""}` : errMap[m] ?? "تعذر إتمام الطلب، حاول مرة أخرى");
      return;
    }
    const order = data[0];
    rememberOrder(order.order_number, r.data.phone);
    clear();
    if (pay === "card") {
      try {
        const res = await startPay({ data: { orderId: order.order_id, origin: window.location.origin } });
        if (res.configured) { window.location.href = res.url; return; }
        toast.info("الدفع بالبطاقة غير مفعل بعد. تم تسجيل طلبك وسيتواصل معك فريقنا.");
      } catch { toast.error("تعذر بدء الدفع بالبطاقة. تم تسجيل طلبك وسيتواصل معك فريقنا."); }
    }
    navigate({ to: "/order/$number", params: { number: String(order.order_number) } });
  }

  if (isLoading) return <div className="p-16 text-center text-muted-foreground">جاري التحميل...</div>;
  if (rows.length === 0) return <div className="p-16 text-center">سلتك فاضية. <Link to="/products" search={{ category: undefined }} className="text-primary">تسوق الآن</Link></div>;
  const field = "w-full rounded-xl border bg-card px-4 py-3 text-base";
  const err = (k: string) => errors[k] && <p className="mt-1 text-xs text-destructive">{errors[k]}</p>;
  return (
    <form onSubmit={submit} className="container mx-auto grid gap-6 px-4 py-6 md:grid-cols-3">
      <div className="space-y-4 md:col-span-2">
        <h1 className="text-2xl font-black">بيانات التوصيل</h1>
        <div><input className={field} placeholder="الاسم بالكامل" value={form.name} onChange={set("name")} autoComplete="name" />{err("name")}</div>
        <div><input className={field} placeholder="رقم الموبايل (01xxxxxxxxx)" inputMode="numeric" dir="ltr" value={form.phone} onChange={set("phone")} autoComplete="tel" />{err("phone")}</div>
        <div className="grid grid-cols-2 gap-3">
          <div><select className={field} value={form.governorate} onChange={set("governorate")}><option value="">المحافظة</option>{governorates.map((g) => <option key={g}>{g}</option>)}</select>{err("governorate")}</div>
          <div><input className={field} placeholder="المدينة / المنطقة" value={form.city} onChange={set("city")} />{err("city")}</div>
        </div>
        <div><textarea className={field} rows={3} placeholder="العنوان بالتفصيل (الشارع، رقم العمارة، الدور، الشقة)" value={form.address} onChange={set("address")} />{err("address")}</div>
        <textarea className={field} rows={2} placeholder="ملاحظات (اختياري)" value={form.notes} onChange={set("notes")} />
        <h2 className="pt-2 text-xl font-black">طريقة الدفع</h2>
        {([["cod", "💵 الدفع عند الاستلام", "ادفع نقداً عند وصول الطلب"], ["card", "💳 بطاقة بنكية (Paymob)", "فيزا / ماستركارد / ميزة — وضع الاختبار حالياً"]] as const).map(([v, t, d]) => (
          <label key={v} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 ${pay === v ? "border-primary bg-secondary" : ""}`}>
            <input type="radio" name="pay" checked={pay === v} onChange={() => setPay(v)} className="mt-1 accent-primary" />
            <span><span className="block font-bold">{t}</span><span className="text-xs text-muted-foreground">{d}</span></span>
          </label>
        ))}
        <div className="rounded-xl border border-dashed border-primary/50 bg-secondary/70 p-4">
          <p className="text-sm font-bold">لأي استفسار، يرجى الاتصال بالرقم</p>
          <a
            href={getStoreWhatsAppUrl("أهلًا Bisho Phone 👋 عندي استفسار عن الدفع ببطاقة Paymob.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-lg font-black text-primary-foreground transition-opacity hover:opacity-90"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
            <span dir="ltr">{localDisplayNumber(STORE_WHATSAPP_NUMBER)}</span>
          </a>
          <p className="mt-2 text-xs text-muted-foreground">الرقم متاح على واتساب أيضًا.</p>
        </div>
      </div>
      <aside className="h-fit space-y-3 rounded-2xl border bg-card p-5 shadow-card">
        <h2 className="text-lg font-black">طلبك</h2>
        <ul className="space-y-1 text-sm">{rows.map(({ p, qty }) => <li key={p.id} className="flex justify-between gap-2"><span className="line-clamp-1">{p.name} × {qty}</span><span>{formatEGP(p.price * qty)}</span></li>)}</ul>
        <div className="flex gap-2 border-t pt-3">
          <input value={code} onChange={(e) => { setCode(e.target.value); setPct(null); }} placeholder="كود الخصم" dir="ltr" className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm" />
          <button type="button" onClick={applyCoupon} className="rounded-lg bg-secondary px-3 text-sm font-bold">تطبيق</button>
        </div>
        <div className="flex justify-between text-sm"><span>المجموع الفرعي</span><span>{formatEGP(subtotal)}</span></div>
        {discount > 0 && <div className="flex justify-between text-sm text-success"><span>الخصم ({pct}%)</span><span>-{formatEGP(discount)}</span></div>}
        <div className="flex justify-between text-sm"><span>الشحن</span><span>{shipping ? formatEGP(shipping) : "مجاني"}</span></div>
        <div className="flex justify-between border-t pt-3 text-lg font-black"><span>الإجمالي</span><span className="text-primary">{formatEGP(total)}</span></div>
        <button disabled={busy} className="w-full rounded-xl bg-primary py-3 font-bold text-primary-foreground disabled:opacity-60">{busy ? "جاري الإرسال..." : pay === "card" ? "الدفع وتأكيد الطلب" : "تأكيد الطلب"}</button>
      </aside>
    </form>
  );
}
