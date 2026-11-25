import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Starts a Paymob Unified Checkout session for a pending card order.
// Secrets stay on the server; the order is only marked paid by the verified webhook.
export const startPaymobPayment = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ orderId: z.string().uuid(), origin: z.string().url() }).parse(input))
  .handler(async ({ data }) => {
    const secret = process.env["PAYMOB_SECRET_KEY"];
    const publicKey = process.env["PAYMOB_PUBLIC_KEY"];
    const integrationId = process.env["PAYMOB_INTEGRATION_ID"];
    if (!secret || !publicKey || !integrationId) return { configured: false as const };

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: order, error } = await supabaseAdmin.from("orders").select("*").eq("id", data.orderId).maybeSingle();
    if (error || !order) throw new Error("Order not found");
    if (order.payment_method !== "card" || order.payment_status !== "pending") throw new Error("Order is not awaiting card payment");

    const [first, ...rest] = order.customer_name.split(" ");
    const res = await fetch("https://accept.paymob.com/v1/intention/", {
      method: "POST",
      headers: { Authorization: `Token ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Math.round(Number(order.total) * 100),
        currency: "EGP",
        payment_methods: [Number(integrationId)],
        items: [{ name: `Bisho Phone order #${order.order_number}`, amount: Math.round(Number(order.total) * 100), quantity: 1 }],
        billing_data: {
          first_name: first || "Customer", last_name: rest.join(" ") || "-", phone_number: order.phone,
          email: "customer@bishophone.local", country: "EG", city: order.city, state: order.governorate, street: order.address.slice(0, 100),
          apartment: "NA", floor: "NA", building: "NA",
        },
        special_reference: order.id,
        redirection_url: `${data.origin}/order/${order.order_number}`,
      }),
    });
    if (!res.ok) { console.error("Paymob intention failed", res.status, await res.text()); throw new Error("Could not start card payment"); }
    const json = (await res.json()) as { client_secret?: string };
    if (!json.client_secret) throw new Error("Could not start card payment");
    return { configured: true as const, url: `https://accept.paymob.com/unifiedcheckout/?publicKey=${encodeURIComponent(publicKey)}&clientSecret=${encodeURIComponent(json.client_secret)}` };
  });
