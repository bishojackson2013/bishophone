import { describe, expect, it } from "vitest";
import type { TrackedOrder } from "@/components/OrderStatus";
import { buildOrderWhatsAppMessage, getOrderWhatsAppUrl, normalizeEgyptianWhatsAppNumber } from "@/lib/whatsapp";

const order: TrackedOrder = {
  order_number: 1001,
  status: "pending",
  payment_method: "cod",
  payment_status: "unpaid",
  total: 465,
  items: [],
  governorate: "الإسكندرية",
  city: "سيدي جابر",
  created_at: "2026-11-25T08:00:00Z",
};

describe("WhatsApp order confirmation", () => {
  it("accepts an Egyptian local mobile number and converts it to international format", () => {
    expect(normalizeEgyptianWhatsAppNumber("01012345678")).toBe("201012345678");
    expect(normalizeEgyptianWhatsAppNumber("+20 101 234 5678")).toBe("201012345678");
  });

  it("prepares an Arabic cash-on-delivery message with the exact order number and total", () => {
    const message = buildOrderWhatsAppMessage(order, "01012345678");

    expect(message).toContain("أريد تأكيد طلبي رقم #1001.");
    expect(message).toContain("الإجمالي: ٤٦٥ ج.م");
    expect(message).toContain("طريقة الدفع: الدفع عند الاستلام");
    expect(message).toContain("التوصيل: الإسكندرية - سيدي جابر");
  });

  it("opens the store WhatsApp chat with the encoded message", () => {
    const url = getOrderWhatsAppUrl(order, "01012345678", "01098765432");

    expect(url).not.toBeNull();
    const parsed = new URL(url!);
    expect(parsed.origin).toBe("https://wa.me");
    expect(parsed.pathname).toBe("/201098765432");
    expect(parsed.searchParams.get("text")).toBe(buildOrderWhatsAppMessage(order, "01012345678"));
  });

  it("does not offer confirmation for a cancelled order", () => {
    expect(getOrderWhatsAppUrl({ ...order, status: "cancelled" }, "01012345678", "201098765432")).toBeNull();
  });
});
