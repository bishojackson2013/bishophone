import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "لوحة التحكم | Bisho Phone" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});
function AdminLayout() {
  const { user } = Route.useRouteContext();
  const qc = useQueryClient(); const nav = useNavigate();
  const { data: isAdmin, isLoading } = useQuery({ queryKey: ["is-admin", user.id], queryFn: async () => (await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" })).data ?? false });
  async function out() { await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); nav({ to: "/auth", replace: true }); }
  if (isLoading) return <div className="p-16 text-center text-muted-foreground">جاري التحقق...</div>;
  if (!isAdmin) return <div className="p-16 text-center">هذا الحساب ليس لديه صلاحية الإدارة. <button onClick={out} className="text-primary">تسجيل الخروج</button></div>;
  const tab = "whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold";
  return (
    <div className="container mx-auto px-4 py-5">
      <div className="mb-5 flex items-center justify-between gap-2">
        <h1 className="text-xl font-black">لوحة التحكم</h1>
        <button onClick={out} className="text-sm text-muted-foreground">خروج</button>
      </div>
      <nav className="mb-5 flex gap-2 overflow-x-auto">
        <Link to="/admin" activeOptions={{ exact: true }} className={tab} activeProps={{ className: "bg-primary text-primary-foreground" }} inactiveProps={{ className: "bg-secondary" }}>الطلبات</Link>
        <Link to="/admin/products" className={tab} activeProps={{ className: "bg-primary text-primary-foreground" }} inactiveProps={{ className: "bg-secondary" }}>المنتجات والمخزون</Link>
        <Link to="/admin/coupons" className={tab} activeProps={{ className: "bg-primary text-primary-foreground" }} inactiveProps={{ className: "bg-secondary" }}>أكواد الخصم</Link>
      </nav>
      <Outlet />
    </div>
  );
}
