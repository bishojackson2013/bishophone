import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "دخول الإدارة | Bisho Phone" }, { name: "description", content: "تسجيل دخول لوحة تحكم المتجر." }, { name: "robots", content: "noindex" },
    { property: "og:title", content: "دخول الإدارة | Bisho Phone" }, { property: "og:description", content: "تسجيل دخول لوحة تحكم المتجر." },
  ] }),
  component: AuthPage,
});
function AuthPage() {
  const nav = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
      setBusy(false);
      if (error) { toast.error("البريد أو كلمة المرور غير صحيحة"); return; }
      nav({ to: "/admin" });
    } else {
      const { error } = await supabase.auth.signUp({ email, password: pw, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      toast.success("تم إنشاء الحساب. افتح بريدك لتأكيد الحساب ثم سجل الدخول.");
      setMode("in");
    }
  }
  const field = "w-full rounded-xl border bg-card px-4 py-3";
  return (
    <div className="container mx-auto max-w-sm px-4 py-14">
      <h1 className="mb-1 text-2xl font-black">{mode === "in" ? "دخول لوحة التحكم" : "إنشاء حساب المدير"}</h1>
      <p className="mb-6 text-sm text-muted-foreground">هذه الصفحة خاصة بإدارة المتجر فقط.</p>
      <form onSubmit={go} className="space-y-3">
        <input className={field} type="email" dir="ltr" required placeholder="البريد الإلكتروني" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className={field} type="password" dir="ltr" required minLength={8} placeholder="كلمة المرور" value={pw} onChange={(e) => setPw(e.target.value)} />
        <button disabled={busy} className="w-full rounded-xl bg-primary py-3 font-bold text-primary-foreground">{busy ? "..." : mode === "in" ? "دخول" : "إنشاء الحساب"}</button>
      </form>
      <button onClick={() => setMode(mode === "in" ? "up" : "in")} className="mt-4 w-full text-center text-sm text-primary">{mode === "in" ? "أول مرة؟ أنشئ حساب المدير" : "لديك حساب؟ سجل الدخول"}</button>
    </div>
  );
}
