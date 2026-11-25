import { MessageCircle } from "lucide-react";
import type { TrackedOrder } from "@/components/OrderStatus";
import { getOrderWhatsAppUrl } from "@/lib/whatsapp";

export function WhatsAppConfirmation({ order, phone }: { order: TrackedOrder; phone: string }) {
  const href = getOrderWhatsAppUrl(order, phone);
  if (!href) return null;

  return (
    <section className="rounded-2xl border bg-card p-5 text-center shadow-card" aria-labelledby="whatsapp-confirmation-title">
      <h2 id="whatsapp-confirmation-title" className="text-lg font-black">تأكيد الطلب عبر واتساب</h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        سيفتح واتساب برسالة جاهزة تحتوي على بيانات طلبك. اضغط إرسال داخل واتساب لإتمام التأكيد.
      </p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground transition-opacity hover:opacity-90"
      >
        <MessageCircle className="h-5 w-5" aria-hidden="true" />
        فتح واتساب وتأكيد الطلب
      </a>
      <p className="mt-2 text-xs text-muted-foreground">لن تُرسل أي رسالة تلقائيًا؛ الإرسال يتم بموافقتك من داخل واتساب.</p>
    </section>
  );
}
