import { createFileRoute } from "@tanstack/react-router";
import { paymobHmac, safeEqual } from "@/lib/paymob-hmac";

// Paymob server-to-server callback. Only an HMAC-verified callback can mark an order paid.
export const Route = createFileRoute("/api/public/paymob/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["PAYMOB_HMAC_SECRET"];
        if (!secret) return new Response("not configured", { status: 503 });
        const hmac = new URL(request.url).searchParams.get("hmac") ?? "";
        const body = (await request.json().catch(() => null)) as { type?: string; obj?: Record<string, unknown> } | null;
        if (!body?.obj || body.type !== "TRANSACTION") return new Response("ignored", { status: 200 });
        const expected = await paymobHmac(body.obj, secret);
        if (!safeEqual(expected, hmac.toLowerCase())) return new Response("bad signature", { status: 401 });

        const obj = body.obj as { id?: number; success?: boolean; pending?: boolean; amount_cents?: number; order?: { merchant_order_id?: string } };
        const orderId = obj.order?.merchant_order_id;
        if (!orderId) return new Response("no order", { status: 200 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: order } = await supabaseAdmin.from("orders").select("id,total,payment_status").eq("id", orderId).maybeSingle();
        if (!order || order.payment_status === "paid") return new Response("ok", { status: 200 });
        const amountOk = obj.amount_cents === Math.round(Number(order.total) * 100);
        const paid = obj.success === true && obj.pending === false && amountOk;
        await supabaseAdmin.from("orders").update({
          payment_status: paid ? "paid" : obj.pending ? "pending" : "failed",
          paymob_transaction_id: obj.id != null ? String(obj.id) : null,
          ...(paid ? { status: "confirmed" } : {}),
        }).eq("id", order.id);
        return new Response("ok", { status: 200 });
      },
    },
  },
});
