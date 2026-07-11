import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useCart } from "@/context/CartContext";
import { formatCurrency, discountedPrice } from "@/utils/format";

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Your cart — Nova" }, { name: "description", content: "Review the items in your Nova cart." }] }),
  component: CartPage,
});

function CartPage() {
  const { items, setQuantity, remove, clear, subtotal, tax, shipping, total } = useCart();

  return (
    <SiteLayout>
      <div className="container-page py-8">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Cart" }]} />
        <h1 className="mb-6 font-display text-3xl font-bold text-secondary">Your cart</h1>

        {items.length === 0 ? (
          <div className="card-surface p-16 text-center">
            <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <p className="mt-4 text-lg text-muted-foreground">Your cart is empty</p>
            <Link to="/products" className="mt-4 inline-flex items-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
            <ul className="space-y-3">
              {items.map((i) => {
                const price = discountedPrice(i.product.price, i.product.discount);
                return (
                  <li key={i.id} className="card-surface flex gap-4 p-4">
                    <Link to="/products/$id" params={{ id: i.product.slug }} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {i.product.images[0] && <img src={i.product.images[0]} alt={i.product.title} className="h-full w-full object-cover" />}
                    </Link>
                    <div className="flex-1">
                      <Link to="/products/$id" params={{ id: i.product.slug }} className="line-clamp-1 font-semibold text-secondary hover:text-primary">{i.product.title}</Link>
                      <p className="text-xs text-muted-foreground">{i.product.brand}</p>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="inline-flex items-center rounded-full border border-border">
                          <button onClick={() => setQuantity(i.product_id, i.quantity - 1)} className="px-2 py-1 text-muted-foreground hover:text-primary"><Minus className="h-3.5 w-3.5" /></button>
                          <span className="w-8 text-center text-sm font-semibold">{i.quantity}</span>
                          <button onClick={() => setQuantity(i.product_id, i.quantity + 1)} className="px-2 py-1 text-muted-foreground hover:text-primary"><Plus className="h-3.5 w-3.5" /></button>
                        </div>
                        <button onClick={() => remove(i.product_id)} className="text-xs text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-secondary">{formatCurrency(price * i.quantity)}</p>
                      <p className="text-xs text-muted-foreground">{formatCurrency(price)} each</p>
                    </div>
                  </li>
                );
              })}
              <button onClick={clear} className="mt-2 text-sm text-muted-foreground hover:text-destructive">Clear cart</button>
            </ul>

            <aside className="card-surface h-fit p-6">
              <h2 className="mb-4 font-display text-lg font-semibold text-secondary">Order summary</h2>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd className="font-semibold">{formatCurrency(subtotal)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Tax (8%)</dt><dd className="font-semibold">{formatCurrency(tax)}</dd></div>
                <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd className="font-semibold">{shipping === 0 ? "Free" : formatCurrency(shipping)}</dd></div>
                <div className="mt-3 flex justify-between border-t border-border pt-3 text-base"><dt className="font-semibold text-secondary">Total</dt><dd className="font-bold text-secondary">{formatCurrency(total)}</dd></div>
              </dl>
              <Link to="/checkout" className="mt-6 block rounded-full bg-primary py-3 text-center text-sm font-semibold text-primary-foreground shadow-elevated hover:bg-primary/90">
                Proceed to checkout
              </Link>
            </aside>
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
