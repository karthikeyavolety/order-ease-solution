import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { formatCurrency, discountedPrice } from "@/utils/format";
import { toast } from "sonner";
import { useEffect } from "react";

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — Nova" }, { name: "robots", content: "noindex" }] }),
  component: Checkout,
});

const schema = z.object({
  full_name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  phone: z.string().trim().min(5).max(20),
  address: z.string().trim().min(5).max(200),
  city: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60),
  country: z.string().trim().min(2).max(60),
  zip_code: z.string().trim().min(3).max(20),
});
type FormData = z.infer<typeof schema>;

function Checkout() {
  const navigate = useNavigate();
  const { items, subtotal, tax, shipping, total, clear } = useCart();
  const { user } = useAuth();

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { country: "United States" },
  });

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data) {
        reset({
          full_name: data.name ?? "",
          email: data.email ?? user.email ?? "",
          phone: data.phone ?? "",
          address: (data.address as any)?.address ?? "",
          city: (data.address as any)?.city ?? "",
          state: (data.address as any)?.state ?? "",
          country: (data.address as any)?.country ?? "United States",
          zip_code: (data.address as any)?.zip_code ?? "",
        });
      }
    });
  }, [user, reset]);

  const onSubmit = async (data: FormData) => {
    if (!user) { toast.error("Please sign in to place an order"); navigate({ to: "/auth", search: { redirect: "/checkout" } as any }); return; }
    if (items.length === 0) return toast.error("Cart is empty");

    const { data: order, error } = await supabase.from("orders").insert({
      user_id: user.id,
      subtotal, tax, shipping, total,
      shipping_address: data as any,
      payment_status: "paid",
      status: "processing",
    }).select("id").single();
    if (error || !order) return toast.error(error?.message ?? "Failed to place order");

    const { error: itemsErr } = await supabase.from("order_items").insert(
      items.map(i => ({
        order_id: order.id,
        product_id: i.product_id,
        title_snapshot: i.product.title,
        image_snapshot: i.product.images[0] ?? null,
        price_snapshot: discountedPrice(i.product.price, i.product.discount),
        quantity: i.quantity,
      }))
    );
    if (itemsErr) return toast.error(itemsErr.message);

    await clear();
    toast.success("Order placed!");
    navigate({ to: "/order-success/$id", params: { id: order.id }, replace: true });
  };

  return (
    <SiteLayout>
      <div className="container-page py-8">
        <Breadcrumbs items={[{ label: "Cart", to: "/cart" }, { label: "Checkout" }]} />
        <h1 className="mb-6 font-display text-3xl font-bold text-secondary">Checkout</h1>

        <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
          <form onSubmit={handleSubmit(onSubmit)} className="card-surface p-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-secondary">Shipping details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" error={errors.full_name?.message}><input {...register("full_name")} className="input" /></Field>
              <Field label="Email" error={errors.email?.message}><input type="email" {...register("email")} className="input" /></Field>
              <Field label="Phone" error={errors.phone?.message}><input {...register("phone")} className="input" /></Field>
              <Field label="ZIP / Postal code" error={errors.zip_code?.message}><input {...register("zip_code")} className="input" /></Field>
              <Field label="Address" className="sm:col-span-2" error={errors.address?.message}><input {...register("address")} className="input" /></Field>
              <Field label="City" error={errors.city?.message}><input {...register("city")} className="input" /></Field>
              <Field label="State" error={errors.state?.message}><input {...register("state")} className="input" /></Field>
              <Field label="Country" className="sm:col-span-2" error={errors.country?.message}><input {...register("country")} className="input" /></Field>
            </div>
            <button disabled={isSubmitting} className="mt-6 w-full rounded-full bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-elevated hover:bg-primary/90 disabled:opacity-50">
              {isSubmitting ? "Placing order…" : `Place order · ${formatCurrency(total)}`}
            </button>
          </form>

          <aside className="card-surface h-fit p-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-secondary">Order summary</h2>
            <ul className="space-y-3">
              {items.map(i => (
                <li key={i.id} className="flex justify-between text-sm">
                  <span className="truncate">{i.product.title} × {i.quantity}</span>
                  <span className="font-semibold">{formatCurrency(discountedPrice(i.product.price, i.product.discount) * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatCurrency(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Tax</dt><dd>{formatCurrency(tax)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted-foreground">Shipping</dt><dd>{shipping === 0 ? "Free" : formatCurrency(shipping)}</dd></div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-secondary"><dt>Total</dt><dd>{formatCurrency(total)}</dd></div>
            </dl>
          </aside>
        </div>
      </div>
      <style>{`.input{width:100%;border-radius:.5rem;border:1px solid var(--color-border);background:var(--color-background);padding:.5rem .75rem;font-size:.875rem;outline:none}.input:focus{border-color:var(--color-primary)}`}</style>
    </SiteLayout>
  );
}

function Field({ label, children, className, error }: { label: string; children: React.ReactNode; className?: string; error?: string }) {
  return (
    <label className={`block ${className ?? ""}`}>
      <span className="text-xs font-medium text-secondary">{label}</span>
      <div className="mt-1">{children}</div>
      {error && <span className="mt-1 block text-xs text-destructive">{error}</span>}
    </label>
  );
}
