import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ProductForm } from "@/components/admin/ProductForm";
import { createProduct } from "@/services/products";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/_admin/admin/products/new")({
  head: () => ({ meta: [{ title: "New product — Admin" }, { name: "robots", content: "noindex" }] }),
  component: NewProduct,
});

function NewProduct() {
  const navigate = useNavigate();
  return (
    <div className="p-6 md:p-10">
      <h1 className="mb-6 font-display text-3xl font-bold text-secondary">New product</h1>
      <ProductForm onSubmit={async (data) => {
        try {
          await createProduct(data);
          toast.success("Product created");
          navigate({ to: "/admin/products" });
        } catch (e) { toast.error((e as Error).message); }
      }} />
    </div>
  );
}
