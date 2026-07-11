import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { DollarSign, Package, ShoppingBag, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatCurrency } from "@/utils/format";

export const Route = createFileRoute("/_authenticated/_admin/admin/")({
  head: () => ({ meta: [{ title: "Admin dashboard — Nova" }, { name: "robots", content: "noindex" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const [{ count: products }, { count: orders }, { data: orderTotals }, { data: recent }] = await Promise.all([
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("*", { count: "exact", head: true }),
        supabase.from("orders").select("total"),
        supabase.from("orders").select("id, total, status, created_at, shipping_address").order("created_at", { ascending: false }).limit(5),
      ]);
      const revenue = (orderTotals ?? []).reduce((s, o) => s + Number(o.total), 0);
      return { products: products ?? 0, orders: orders ?? 0, revenue, recent: recent ?? [] };
    },
  });

  const cards = [
    { label: "Revenue", value: formatCurrency(stats?.revenue ?? 0), icon: DollarSign, tint: "bg-success/10 text-success" },
    { label: "Orders", value: String(stats?.orders ?? 0), icon: ShoppingBag, tint: "bg-primary/10 text-primary" },
    { label: "Products", value: String(stats?.products ?? 0), icon: Package, tint: "bg-warning/20 text-warning-foreground" },
    { label: "Users", value: "—", icon: Users, tint: "bg-accent text-accent-foreground" },
  ];

  return (
    <div className="p-6 md:p-10">
      <h1 className="mb-6 font-display text-3xl font-bold text-secondary">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(c => (
          <div key={c.label} className="card-surface p-5">
            <div className={`inline-flex h-10 w-10 items-center justify-center rounded-full ${c.tint}`}><c.icon className="h-5 w-5" /></div>
            <p className="mt-3 text-xs uppercase tracking-wide text-muted-foreground">{c.label}</p>
            <p className="mt-1 font-display text-2xl font-bold text-secondary">{c.value}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-10 mb-3 font-display text-xl font-semibold text-secondary">Recent orders</h2>
      <div className="card-surface overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr><th className="p-3">Order</th><th className="p-3">Customer</th><th className="p-3">Status</th><th className="p-3 text-right">Total</th></tr>
          </thead>
          <tbody>
            {(stats?.recent ?? []).map(o => (
              <tr key={o.id} className="border-t border-border">
                <td className="p-3 font-mono text-xs">{o.id.slice(0, 8)}</td>
                <td className="p-3">{(o.shipping_address as any)?.full_name ?? "—"}</td>
                <td className="p-3 capitalize">{o.status}</td>
                <td className="p-3 text-right font-semibold">{formatCurrency(Number(o.total))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
