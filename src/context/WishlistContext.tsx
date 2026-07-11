import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./AuthContext";
import type { WishlistItem, Product } from "@/types";

interface WishlistContextValue {
  items: WishlistItem[];
  has: (productId: string) => boolean;
  toggle: (product: Product) => Promise<void>;
  remove: (productId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [items, setItems] = useState<WishlistItem[]>([]);

  const load = useCallback(async () => {
    if (!user) { setItems([]); return; }
    const { data } = await supabase
      .from("wishlist_items")
      .select("id, product_id, product:products(*, category:categories(*))")
      .eq("user_id", user.id);
    setItems((data ?? []).filter((r: any) => r.product) as unknown as WishlistItem[]);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const has = useCallback((productId: string) => items.some(i => i.product_id === productId), [items]);

  const toggle = useCallback(async (product: Product) => {
    if (!user) throw new Error("Please sign in to save items");
    if (has(product.id)) {
      await supabase.from("wishlist_items").delete().eq("user_id", user.id).eq("product_id", product.id);
    } else {
      await supabase.from("wishlist_items").insert({ user_id: user.id, product_id: product.id });
    }
    await load();
  }, [user, has, load]);

  const remove = useCallback(async (productId: string) => {
    if (!user) return;
    await supabase.from("wishlist_items").delete().eq("user_id", user.id).eq("product_id", productId);
    await load();
  }, [user, load]);

  return (
    <WishlistContext.Provider value={{ items, has, toggle, remove }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error("useWishlist must be used within WishlistProvider");
  return ctx;
}
