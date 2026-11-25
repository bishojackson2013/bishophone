import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

// Public: returns only ids of active products, picked by AI from the catalog.
export const getRecommendations = createServerFn({ method: "POST" })
  .inputValidator((input: { productId: string }) => {
    if (typeof input?.productId !== "string" || input.productId.length > 64) throw new Error("Invalid product");
    return input;
  })
  .handler(async ({ data }): Promise<{ ids: string[] }> => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
    const db = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
      auth: { persistSession: false },
      global: { fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      } },
    });
    const { data: rows } = await db.from("products").select("id, name, category, price, description, stock").eq("is_active", true);
    const all = rows ?? [];
    const current = all.find((p) => p.id === data.productId);
    if (!current) return { ids: [] };
    const others = all.filter((p) => p.id !== current.id);
    const fallback = () => [...others].sort((a, b) => Number(b.category === current.category) - Number(a.category === current.category) || Number(b.stock > 0) - Number(a.stock > 0)).slice(0, 4).map((p) => p.id);
    if (others.length === 0) return { ids: [] };
    try {
      const { generateResponse } = await import("@lovable.dev/ai-gateway");
      const catalog = others.map((p) => `${p.id} | ${p.name} | ${p.category} | ${p.price} EGP | ${p.stock > 0 ? "in stock" : "out of stock"}`).join("\n");
      const res = await generateResponse({
        model: "openai/gpt-6-astra",
        instructions: "You recommend complementary or similar mobile accessories for an Egyptian phone accessories shop. Reply with ONLY a JSON array of up to 4 product ids from the catalog, best first. Prefer in-stock items and items that go well with the current product (e.g. a cable with a charger).",
        input: `Current product: ${current.name} (${current.category}, ${current.price} EGP)\n${(current.description ?? "").slice(0, 300)}\n\nCatalog (id | name | category | price | stock):\n${catalog}`,
      });
      let text = "";
      for (const item of (res as { output?: Array<{ type: string; content?: Array<{ type: string; text?: string }> }> }).output ?? []) {
        if (item.type === "message") for (const c of item.content ?? []) if (c.type === "output_text") text += c.text ?? "";
      }
      const match = text.match(/\[[\s\S]*\]/);
      const valid = new Set(others.map((p) => p.id));
      const ids = match ? (JSON.parse(match[0]) as unknown[]).filter((x): x is string => typeof x === "string" && valid.has(x)) : [];
      const unique = [...new Set(ids)].slice(0, 4);
      return { ids: unique.length ? unique : fallback() };
    } catch (e) {
      console.error("AI recommendations failed", e);
      return { ids: fallback() };
    }
  });
