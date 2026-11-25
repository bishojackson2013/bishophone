import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Category = { slug: string; name: string; icon: string };
export const categories: Category[] = [
  { slug: "chargers", name: "شواحن", icon: "⚡" },
  { slug: "cables", name: "كابلات", icon: "🔌" },
  { slug: "headphones", name: "سماعات", icon: "🎧" },
  { slug: "cases", name: "جرابات", icon: "📱" },
  { slug: "screen-protectors", name: "اسكرينات حماية", icon: "🛡️" },
  { slug: "accessories", name: "إكسسوارات", icon: "✨" },
];
export const governorates = [
  "القاهرة", "الإسكندرية", "الجيزة", "القليوبية", "الشرقية", "الدقهلية", "الغربية", "المنوفية", "البحيرة", "كفر الشيخ",
  "دمياط", "بورسعيد", "الإسماعيلية", "السويس", "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", "قنا",
  "الأقصر", "أسوان", "البحر الأحمر", "الوادي الجديد", "مطروح", "شمال سيناء", "جنوب سيناء",
];
export const orderStatuses: Record<string, string> = {
  pending: "قيد المراجعة", confirmed: "تم التأكيد", shipped: "تم الشحن", delivered: "تم التسليم", cancelled: "ملغي",
};
export const paymentStatuses: Record<string, string> = {
  unpaid: "الدفع عند الاستلام", pending: "في انتظار الدفع", paid: "مدفوع", failed: "فشل الدفع", refunded: "مسترد",
};
export const SHIPPING_FEE = 60;
export const FREE_SHIPPING_FROM = 1000;
export const shippingFor = (subtotal: number) => (subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE);

export type Product = Tables<"products">;
export const formatEGP = (n: number) => `${Number(n).toLocaleString("ar-EG")} ج.م`;
export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);

export const productsQuery = () =>
  queryOptions({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("is_active", true).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
export const productQuery = (slug: string) =>
  queryOptions({
    queryKey: ["product", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").eq("slug", slug).eq("is_active", true).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
