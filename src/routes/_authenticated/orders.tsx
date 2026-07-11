import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Package } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { supabase } from "@/integrations/supabase/client";
import { formatCurrency, formatDate } from "@/utils/format";

export const Route = createFileRoute("/_authenticated/orders")({
  head: () => ({ meta: [{ title: "My orders — Nova" }, { name: "robots", content: "noindex" }] }),
  component: OrdersPage,
});

function OrdersPage() {
  const { data: orders, isLoading } = useQuery({
    queryKey: ["my-orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <SiteLayout>
      <div className="container-page py-8">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "My orders" }]} />
        <h1 className="mb-6 font-display text-3xl font-bold text-secondary">My orders</h1>

        {isLoading ? (
          <div className="text-muted-foreground">Loading…</div>
        ) : (orders?.length ?? 0) === 0 ? (
          <div className="card-surface p-16 text-center">
            <Package className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <p className="mt-4 text-muted-foreground">You haven't placed any orders yet.</p>
            <Link to="/products" className="mt-4 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Start shopping</Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {orders!.map(o => (
              <li key={o.id} className="card-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Order · <span className="font-mono">{o.id.slice(0, 8)}</span></p>
                    <p className="font-semibold text-secondary">{formatDate(o.created_at)}</p>
                  </div>
                  <StatusBadge status={o.status} />
                  <p className="font-bold text-secondary">{formatCurrency(Number(o.total))}</p>
                </div>
                <ul className="mt-3 divide-y divide-border text-sm">
                  {(o.order_items ?? []).map((it: any) => (
                    <li key={it.id} className="flex items-center justify-between py-2">
                      <span className="truncate">{it.title_snapshot} × {it.quantity}</span>
                      <span className="text-muted-foreground">{formatCurrency(Number(it.price_snapshot) * it.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
    </SiteLayout>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: "bg-muted text-muted-foreground",
    processing: "bg-primary/10 text-primary",
    shipped: "bg-warning/20 text-warning-foreground",
    delivered: "bg-success/20 text-success",
    cancelled: "bg-destructive/10 text-destructive",
  };
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${colors[status] ?? colors.pending}`}>{status}</span>;
}
