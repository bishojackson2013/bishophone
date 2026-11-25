import { formatEGP } from "@/lib/products";
import type { TrackedOrder } from "@/components/OrderStatus";

// Public business contact, not a secret.
export const STORE_WHATSAPP_NUMBER = "201270051212";

export function normalizeEgyptianWhatsAppNumber(value: string): string | null {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("0020")) digits = digits.slice(2);
  if (/^01[0125]\d{8}$/.test(digits)) digits = `20${digits.slice(1)}`;
  return /^201[0125]\d{8}$/.test(digits) ? digits : null;
}

export function localDisplayNumber(value: string): string {
  const normalized = normalizeEgyptianWhatsAppNumber(value);
  return normalized ? `0${normalized.slice(2)}` : value;
}

export function getStoreWhatsAppUrl(message?: string): string {
  const normalized = normalizeEgyptianWhatsAppNumber(STORE_WHATSAPP_NUMBER);
  if (!normalized) return "#";
  const base = `https://wa.me/${normalized}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function buildOrderWhatsAppMessage(order: TrackedOrder, phone: string): string {
  const payment = order.payment_method === "cod" ? "الدفع عند الاستلام" : "بطاقة بنكية";
  return [
    "أهلًا Bisho Phone 👋",
    `أريد تأكيد طلبي رقم #${order.order_number}.`,
    `الإجمالي: ${formatEGP(Number(order.total))}`,
    `طريقة الدفع: ${payment}`,
    `التوصيل: ${order.governorate} - ${order.city}`,
    `رقم الموبايل في الطلب: ${phone}`,
    "شكرًا.",
  ].join("\n");
}

export function getOrderWhatsAppUrl(
  order: TrackedOrder,
  phone: string,
  recipient: string = STORE_WHATSAPP_NUMBER,
): string | null {
  const normalized = normalizeEgyptianWhatsAppNumber(recipient);
  if (!normalized || order.status === "cancelled") return null;
  const message = buildOrderWhatsAppMessage(order, phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}
