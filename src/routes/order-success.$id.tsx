import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { formatCurrency } from "@/utils/format";

export const Route = createFileRoute("/order-success/$id")({
  head: () => ({ meta: [{ title: "Order confirmed — Nova" }, { name: "robots", content: "noindex" }] }),
  component: OrderSuccess,
});

function OrderSuccess() {
  const { id } = Route.useParams();
  const { data: order } = useQuery({
    queryKey: ["order", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  return (
    <SiteLayout>
      <div className="container-page py-16">
        <div className="mx-auto max-w-lg card-surface p-10 text-center">
          <CheckCircle2 className="mx-auto h-16 w-16 text-success" />
          <h1 className="mt-4 font-display text-3xl font-bold text-secondary">Order confirmed!</h1>
          <p className="mt-2 text-muted-foreground">Thanks for shopping with Nova. A receipt is on its way.</p>
          {order && (
            <div className="mt-6 rounded-xl bg-muted/40 p-4 text-left text-sm">
              <p><span className="text-muted-foreground">Order ID:</span> <span className="font-mono">{order.id.slice(0, 8)}</span></p>
              <p><span className="text-muted-foreground">Total:</span> <span className="font-semibold">{formatCurrency(Number(order.total))}</span></p>
              <p><span className="text-muted-foreground">Items:</span> {order.order_items?.length ?? 0}</p>
            </div>
          )}
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/orders" className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">View orders</Link>
            <Link to="/products" className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-secondary hover:border-primary hover:text-primary">Continue shopping</Link>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
