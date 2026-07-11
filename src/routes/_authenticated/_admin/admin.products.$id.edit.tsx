import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ProductForm } from "@/components/admin/ProductForm";
import { updateProduct } from "@/services/products";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/_admin/admin/products/$id/edit")({
  head: () => ({ meta: [{ title: "Edit product — Admin" }, { name: "robots", content: "noindex" }] }),
  component: EditProduct,
});

function EditProduct() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ["admin-product", id],
    queryFn: async () => (await supabase.from("products").select("*").eq("id", id).maybeSingle()).data,
  });

  if (!data) return <div className="p-10 text-muted-foreground">Loading…</div>;

  return (
    <div className="p-6 md:p-10">
      <h1 className="mb-6 font-display text-3xl font-bold text-secondary">Edit product</h1>
      <ProductForm initial={data as any} onSubmit={async (patch) => {
        try { await updateProduct(id, patch); toast.success("Updated"); navigate({ to: "/admin/products" }); }
        catch (e) { toast.error((e as Error).message); }
      }} />
    </div>
  );
}
