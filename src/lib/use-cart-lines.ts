import { useQuery } from "@tanstack/react-query";
import { useCart } from "@/lib/cart";
import { productsQuery, shippingFor } from "@/lib/products";
export function useCartLines() {
  const cart = useCart();
  const { data, isLoading } = useQuery(productsQuery());
  const rows = cart.items.flatMap((i) => { const p = data?.find((x) => x.id === i.id); return p ? [{ p, qty: Math.min(i.qty, Math.max(p.stock, 0)) }] : []; }).filter((r) => r.qty > 0);
  const subtotal = rows.reduce((a, r) => a + r.p.price * r.qty, 0);
  return { ...cart, rows, subtotal, shipping: shippingFor(subtotal), isLoading };
}
