import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./AuthContext";
import type { CartItem, Product } from "@/types";
import { discountedPrice } from "@/utils/format";

const LOCAL_KEY = "nova.cart.v1";

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  loading: boolean;
  add: (product: Product, quantity?: number) => Promise<void>;
  remove: (productId: string) => Promise<void>;
  setQuantity: (productId: string, quantity: number) => Promise<void>;
  clear: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function readLocal(): { product_id: string; quantity: number }[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(window.localStorage.getItem(LOCAL_KEY) ?? "[]"); }
  catch { return []; }
}
function writeLocal(items: { product_id: string; quantity: number }[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_KEY, JSON.stringify(items));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (user) {
        const { data, error } = await supabase
          .from("cart_items")
          .select("id, product_id, quantity, product:products(*, category:categories(*))")
          .eq("user_id", user.id);
        if (error) throw error;
        setItems((data ?? []).filter((r: any) => r.product) as unknown as CartItem[]);
      } else {
        const local = readLocal();
        if (!local.length) { setItems([]); return; }
        const ids = local.map(l => l.product_id);
        const { data } = await supabase.from("products").select("*, category:categories(*)").in("id", ids);
        setItems(
          local
            .map(l => {
              const p = data?.find((d: any) => d.id === l.product_id);
              return p ? { id: l.product_id, product_id: l.product_id, quantity: l.quantity, product: p as Product } : null;
            })
            .filter(Boolean) as CartItem[]
        );
      }
    } finally { setLoading(false); }
  }, [user]);

  // Merge local cart into DB on login
  useEffect(() => {
    (async () => {
      if (user) {
        const local = readLocal();
        if (local.length) {
          for (const l of local) {
            await supabase.from("cart_items").upsert({
              user_id: user.id, product_id: l.product_id, quantity: l.quantity,
            }, { onConflict: "user_id,product_id" });
          }
          writeLocal([]);
        }
      }
      await load();
    })();
  }, [user, load]);

  const add = useCallback(async (product: Product, quantity = 1) => {
    if (user) {
      const existing = items.find(i => i.product_id === product.id);
      const newQty = (existing?.quantity ?? 0) + quantity;
      await supabase.from("cart_items").upsert({
        user_id: user.id, product_id: product.id, quantity: newQty,
      }, { onConflict: "user_id,product_id" });
    } else {
      const local = readLocal();
      const existing = local.find(l => l.product_id === product.id);
      if (existing) existing.quantity += quantity;
      else local.push({ product_id: product.id, quantity });
      writeLocal(local);
    }
    await load();
  }, [user, items, load]);

  const remove = useCallback(async (productId: string) => {
    if (user) {
      await supabase.from("cart_items").delete().eq("user_id", user.id).eq("product_id", productId);
    } else {
      writeLocal(readLocal().filter(l => l.product_id !== productId));
    }
    await load();
  }, [user, load]);

  const setQuantity = useCallback(async (productId: string, quantity: number) => {
    if (quantity <= 0) return remove(productId);
    if (user) {
      await supabase.from("cart_items").update({ quantity }).eq("user_id", user.id).eq("product_id", productId);
    } else {
      const local = readLocal();
      const existing = local.find(l => l.product_id === productId);
      if (existing) existing.quantity = quantity;
      writeLocal(local);
    }
    await load();
  }, [user, load, remove]);

  const clear = useCallback(async () => {
    if (user) await supabase.from("cart_items").delete().eq("user_id", user.id);
    else writeLocal([]);
    setItems([]);
  }, [user]);

  const derived = useMemo(() => {
    const subtotal = items.reduce((s, i) => s + discountedPrice(i.product.price, i.product.discount) * i.quantity, 0);
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const shipping = subtotal > 100 || subtotal === 0 ? 0 : 9.99;
    const total = Math.round((subtotal + tax + shipping) * 100) / 100;
    const count = items.reduce((s, i) => s + i.quantity, 0);
    return { subtotal, tax, shipping, total, count };
  }, [items]);

  return (
    <CartContext.Provider value={{ items, loading, add, remove, setQuantity, clear, ...derived }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
