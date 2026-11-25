import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { phoneForOrder } from "@/lib/my-orders";
import { OrderStatusView, type TrackedOrder } from "@/components/OrderStatus";
import { WhatsAppConfirmation } from "@/components/WhatsAppConfirmation";
export const Route = createFileRoute("/order/$number")({
  head: () => ({ meta: [
    { title: "تم استلام طلبك | Bisho Phone" }, { name: "description", content: "تفاصيل وحالة طلبك." }, { name: "robots", content: "noindex" },
    { property: "og:title", content: "طلبك | Bisho Phone" }, { property: "og:description", content: "تفاصيل وحالة طلبك." },
  ] }),
  component: OrderPage,
});
function OrderPage() {
  const { number } = Route.useParams();
  const [phone, setPhone] = useState<string | undefined>();
  const [ready, setReady] = useState(false);
  useEffect(() => { setPhone(phoneForOrder(Number(number))); setReady(true); }, [number]);
  const { data, isLoading } = useQuery({
    queryKey: ["track", number, phone], enabled: !!phone,
    queryFn: async () => { const { data } = await supabase.rpc("track_order", { _order_number: Number(number), _phone: phone! }); return (data?.[0] ?? null) as TrackedOrder | null; },
  });
  if (!ready || (phone && isLoading)) return <div className="p-16 text-center text-muted-foreground">جاري التحميل...</div>;
  if (!data) return <div className="container mx-auto px-4 py-16 text-center">لم نجد الطلب على هذا الجهاز. <Link to="/track" className="font-bold text-primary">تتبع طلبك برقم الموبايل</Link></div>;
  return (
    <div className="container mx-auto max-w-xl space-y-5 px-4 py-8">
      <div className="text-center"><div className="text-5xl">✅</div><h1 className="mt-2 text-2xl font-black">شكراً! تم استلام طلبك</h1>
        <p className="text-sm text-muted-foreground">احتفظ برقم الطلب لتتبعه. سنتواصل معك على رقم الموبايل لتأكيد التوصيل.</p></div>
      <OrderStatusView o={data} />
      <WhatsAppConfirmation order={data} phone={phone!} />
      <Link to="/products" search={{ category: undefined }} className="block text-center font-bold text-primary">متابعة التسوق</Link>
    </div>
  );
}
