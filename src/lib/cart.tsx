import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
export type CartItem = { id: string; qty: number };
type Ctx = { items: CartItem[]; add: (id: string, qty?: number) => void; setQty: (id: string, qty: number) => void; remove: (id: string) => void; clear: () => void; count: number };
const CartCtx = createContext<Ctx | null>(null);
const KEY = "bisho-cart-v2";
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch { /* empty */ } setLoaded(true); }, []);
  useEffect(() => { if (loaded) localStorage.setItem(KEY, JSON.stringify(items)); }, [items, loaded]);
  const add = (id: string, qty = 1) => setItems((s) => { const f = s.find((i) => i.id === id); return f ? s.map((i) => i.id === id ? { ...i, qty: i.qty + qty } : i) : [...s, { id, qty }]; });
  const setQty = (id: string, qty: number) => setItems((s) => qty <= 0 ? s.filter((i) => i.id !== id) : s.map((i) => i.id === id ? { ...i, qty } : i));
  const remove = (id: string) => setItems((s) => s.filter((i) => i.id !== id));
  return <CartCtx.Provider value={{ items, add, setQty, remove, clear: () => setItems([]), count: items.reduce((a, i) => a + i.qty, 0) }}>{children}</CartCtx.Provider>;
}
export const useCart = () => { const c = useContext(CartCtx); if (!c) throw new Error("no cart"); return c; };
