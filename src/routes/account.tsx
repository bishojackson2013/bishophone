import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { OrderStatusView, type TrackedOrder } from "@/components/OrderStatus";
import type { User } from "@supabase/supabase-js";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [
    { title: "حسابي | Bisho Phone" }, { name: "description", content: "أنشئ حسابك في Bisho Phone وتابع شحنات طلباتك." },
    { property: "og:title", content: "حسابي | Bisho Phone" }, { property: "og:description", content: "أنشئ حسابك وتابع شحنات طلباتك." },
  ] }),
  component: AccountPage,
});

function AccountPage() {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  if (user === undefined) return <div className="p-16 text-center text-muted-foreground">جاري التحميل...</div>;
  return user ? <MyOrders user={user} /> : <AuthForm />;
}

const field = "w-full rounded-2xl glass px-4 py-3 text-base outline-hidden focus:ring-2 focus:ring-ring";

function AuthForm() {
  const [mode, setMode] = useState<"up" | "in">("up");
  const [name, setName] = useState(""); const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [busy, setBusy] = useState(false);
  async function go(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
      setBusy(false);
      if (error) toast.error("البريد أو كلمة المرور غير صحيحة");
      return;
    }
    const { data, error } = await supabase.auth.signUp({ email, password: pw, options: { emailRedirectTo: `${window.location.origin}/account`, data: { full_name: name.trim(), phone: phone.trim() } } });
    setBusy(false);
    if (error) { toast.error(error.message.includes("registered") ? "هذا البريد مسجل بالفعل، سجل الدخول" : "تعذر إنشاء الحساب، حاول مرة أخرى"); return; }
    if (!data.session) { toast.success("تم إنشاء حسابك! افتح بريدك واضغط رابط التأكيد ثم سجل الدخول."); setMode("in"); }
  }
  return (
    <div className="container mx-auto max-w-md px-4 py-10">
      <div className="glass-strong space-y-5 rounded-[2rem] p-6">
        <div className="glass grid grid-cols-2 rounded-full p-1 text-sm font-bold">
          {(["up", "in"] as const).map((m) => (
            <button key={m} type="button" onClick={() => setMode(m)} className={`rounded-full py-2 transition ${mode === m ? "bg-primary text-primary-foreground shadow-card" : "text-muted-foreground"}`}>
              {m === "up" ? "حساب جديد" : "تسجيل الدخول"}
            </button>
          ))}
        </div>
        <div>
          <h1 className="text-2xl font-black">{mode === "up" ? "أنشئ حسابك" : "أهلاً بعودتك"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">تابع شحنة كل طلب تطلبه وأنت مسجل دخول، بدون رقم الطلب.</p>
        </div>
        <form onSubmit={go} className="space-y-3">
          {mode === "up" && <>
            <input className={field} required placeholder="الاسم بالكامل" value={name} onChange={(e) => setName(e.target.value)} />
            <input className={field} required inputMode="tel" dir="ltr" pattern="01[0-9]{9}" title="رقم موبايل مصري 11 رقم" placeholder="رقم الموبايل" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </>}
          <input className={field} type="email" dir="ltr" required placeholder="البريد الإلكتروني" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className={field} type="password" dir="ltr" required minLength={8} placeholder="كلمة المرور (8 أحرف على الأقل)" value={pw} onChange={(e) => setPw(e.target.value)} />
          <button disabled={busy} className="w-full rounded-2xl bg-gradient-primary py-3 font-bold text-primary-foreground shadow-elegant">{busy ? "..." : mode === "up" ? "إنشاء الحساب" : "دخول"}</button>
        </form>
      </div>
    </div>
  );
}

function MyOrders({ user }: { user: User }) {
  const qc = useQueryClient();
  const { data: profile } = useQuery({ queryKey: ["profile", user.id], queryFn: async () => (await supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle()).data });
  const { data: orders, isLoading } = useQuery({ queryKey: ["my-orders", user.id], queryFn: async () => {
    const { data, error } = await supabase.rpc("my_orders"); if (error) throw error; return (data ?? []) as TrackedOrder[];
  } });
  async function out() { qc.clear(); await supabase.auth.signOut(); }
  return (
    <div className="container mx-auto max-w-xl space-y-5 px-4 py-8">
      <div className="glass-strong grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-[2rem] p-5">
        <div className="min-w-0">
          <div className="text-sm text-muted-foreground">أهلاً 👋</div>
          <div className="truncate text-xl font-black">{profile?.full_name || user.email}</div>
        </div>
        <button onClick={out} className="glass shrink-0 rounded-full px-4 py-2 text-sm font-bold">خروج</button>
      </div>
      <h2 className="text-xl font-black">تتبع شحناتك</h2>
      {isLoading ? <div className="h-40 animate-pulse rounded-3xl bg-muted" /> : !orders?.length ? (
        <div className="glass space-y-3 rounded-3xl p-6 text-center">
          <p className="text-muted-foreground">لا توجد طلبات على حسابك بعد. الطلبات اللي هتعملها وانت مسجل دخول هتظهر هنا.</p>
          <Link to="/products" search={{ category: undefined }} className="inline-block rounded-2xl bg-primary px-5 py-2 font-bold text-primary-foreground">ابدأ التسوق</Link>
        </div>
      ) : orders.map((o) => <OrderStatusView key={o.order_number} o={o} />)}
    </div>
  );
}
