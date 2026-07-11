import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2, Plus, Star } from "lucide-react";
import { listProducts, deleteProduct } from "@/services/products";
import { formatCurrency } from "@/utils/format";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/_admin/admin/products")({
  head: () => ({ meta: [{ title: "Products — Admin" }, { name: "robots", content: "noindex" }] }),
  component: AdminProducts,
});

function AdminProducts() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["admin-products"], queryFn: () => listProducts({ pageSize: 60 }) });

  return (
    <div className="p-6 md:p-10">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-secondary">Products</h1>
        <Link to="/admin/products/new" className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          <Plus className="h-4 w-4" /> New product
        </Link>
      </div>

      <div className="card-surface overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase text-muted-foreground">
            <tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {(data?.items ?? []).map(p => (
              <tr key={p.id} className="border-t border-border">
                <td className="p-3">
                  <Link to="/admin/products/$id/edit" params={{ id: p.id }} className="flex items-center gap-2 hover:text-primary">
                    <img src={p.images[0]} alt="" className="h-10 w-10 rounded object-cover" />
                    <span className="font-medium">{p.title} {p.featured && <Star className="inline h-3 w-3 fill-warning text-warning" />}</span>
                  </Link>
                </td>
                <td className="p-3 text-muted-foreground">{p.category?.name}</td>
                <td className="p-3 font-semibold">{formatCurrency(p.price)}</td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3 text-right">
                  <button onClick={async () => {
                    if (!confirm(`Delete "${p.title}"?`)) return;
                    try { await deleteProduct(p.id); toast.success("Deleted"); qc.invalidateQueries({ queryKey: ["admin-products"] }); }
                    catch (e) { toast.error((e as Error).message); }
                  }} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
