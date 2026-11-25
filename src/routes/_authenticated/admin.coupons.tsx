import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { formatEGP } from "@/lib/products";
export const Route = createFileRoute("/_authenticated/admin/coupons")({ component: Coupons });
function Coupons() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin-coupons"], queryFn: async () => (await supabase.from("coupons").select("*").order("created_at", { ascending: false })).data ?? [] });
  const [f, setF] = useState({ code: "", pct: "10", min: "0", exp: "" });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-coupons"] });
  async function add(e: React.FormEvent) {
    e.preventDefault();
    const code = f.code.trim().toUpperCase(); const pct = Number(f.pct);
    if (!/^[A-Z0-9_-]{3,30}$/.test(code)) { toast.error("الكود: حروف إنجليزية وأرقام فقط (3-30)"); return; }
    if (!(pct >= 1 && pct <= 90)) { toast.error("نسبة الخصم من 1 إلى 90"); return; }
    const { error } = await supabase.from("coupons").insert({ code, percent_off: pct, min_order: Number(f.min) || 0, expires_at: f.exp ? new Date(f.exp).toISOString() : null });
    if (error) { toast.error(error.code === "23505" ? "الكود موجود بالفعل" : "تعذر الحفظ"); return; }
    setF({ code: "", pct: "10", min: "0", exp: "" }); refresh(); toast.success("تمت الإضافة");
  }
  const field = "rounded-xl border bg-background px-3 py-2 text-sm";
  return (
    <div className="space-y-4">
      <form onSubmit={add} className="grid grid-cols-2 gap-2 rounded-2xl border bg-card p-4 md:grid-cols-5">
        <input className={field} dir="ltr" placeholder="CODE" value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} />
        <label className="text-xs">نسبة الخصم %<input className={`${field} w-full`} type="number" value={f.pct} onChange={(e) => setF({ ...f, pct: e.target.value })} /></label>
        <label className="text-xs">حد أدنى للطلب<input className={`${field} w-full`} type="number" value={f.min} onChange={(e) => setF({ ...f, min: e.target.value })} /></label>
        <label className="text-xs">ينتهي في (اختياري)<input className={`${field} w-full`} type="date" value={f.exp} onChange={(e) => setF({ ...f, exp: e.target.value })} /></label>
        <button className="rounded-xl bg-primary py-2 font-bold text-primary-foreground">إضافة كود</button>
      </form>
      {(data ?? []).map((c) => (
        <div key={c.code} className="flex items-center justify-between gap-2 rounded-2xl border bg-card p-4">
          <div><div className="font-black" dir="ltr">{c.code}</div><div className="text-xs text-muted-foreground">خصم {c.percent_off}% • حد أدنى {formatEGP(c.min_order)}{c.expires_at ? ` • ينتهي ${new Date(c.expires_at).toLocaleDateString("ar-EG")}` : ""}</div></div>
          <div className="flex gap-2">
            <button onClick={async () => { await supabase.from("coupons").update({ is_active: !c.is_active }).eq("code", c.code); refresh(); }} className={`rounded-lg px-3 py-1 text-xs font-bold ${c.is_active ? "bg-success text-primary-foreground" : "bg-muted"}`}>{c.is_active ? "مفعل" : "متوقف"}</button>
            <button onClick={async () => { if (confirm("حذف الكود؟")) { await supabase.from("coupons").delete().eq("code", c.code); refresh(); } }} className="text-xs text-destructive">حذف</button>
          </div>
        </div>
      ))}
    </div>
  );
}
