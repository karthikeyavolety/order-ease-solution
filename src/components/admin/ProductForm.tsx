import { useEffect, useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { listCategories, uploadProductImage } from "@/services/products";
import type { Product } from "@/types";
import { toast } from "sonner";
import { X, Upload } from "lucide-react";

export function ProductForm({ initial, onSubmit }: { initial?: Partial<Product>; onSubmit: (data: Partial<Product>) => Promise<void> }) {
  const { data: cats } = useQuery({ queryKey: ["categories"], queryFn: listCategories });
  const [form, setForm] = useState<Partial<Product>>(initial ?? {
    title: "", slug: "", description: "", price: 0, discount: 0, stock: 0, images: [], specifications: {}, featured: false, brand: "",
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => { if (initial) setForm(initial); }, [initial]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.slug) return toast.error("Title and slug are required");
    await onSubmit(form);
  };

  const upload = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadProductImage(file);
      setForm(f => ({ ...f, images: [...(f.images ?? []), url] }));
      toast.success("Image uploaded");
    } catch (e) { toast.error((e as Error).message); }
    finally { setUploading(false); }
  };

  return (
    <form onSubmit={submit} className="card-surface max-w-3xl space-y-4 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Title"><input value={form.title ?? ""} onChange={(e) => setForm({ ...form, title: e.target.value, slug: form.slug || e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") })} required className="input" /></F>
        <F label="Slug"><input value={form.slug ?? ""} onChange={(e) => setForm({ ...form, slug: e.target.value })} required className="input" /></F>
        <F label="Brand"><input value={form.brand ?? ""} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input" /></F>
        <F label="Category">
          <select value={form.category_id ?? ""} onChange={(e) => setForm({ ...form, category_id: e.target.value || null })} className="input">
            <option value="">— none —</option>
            {(cats ?? []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </F>
        <F label="Price"><input type="number" step="0.01" value={form.price ?? 0} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="input" /></F>
        <F label="Discount %"><input type="number" min="0" max="100" value={form.discount ?? 0} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} className="input" /></F>
        <F label="Stock"><input type="number" min="0" value={form.stock ?? 0} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} className="input" /></F>
        <F label="Featured">
          <label className="mt-2 inline-flex items-center gap-2"><input type="checkbox" checked={!!form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Show on landing page</label>
        </F>
      </div>
      <F label="Description"><textarea rows={4} value={form.description ?? ""} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" /></F>

      <div>
        <p className="text-xs font-medium text-secondary">Images</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {(form.images ?? []).map((img, i) => (
            <div key={i} className="relative h-24 w-24 overflow-hidden rounded-lg border border-border">
              <img src={img} alt="" className="h-full w-full object-cover" />
              <button type="button" onClick={() => setForm({ ...form, images: (form.images ?? []).filter((_, j) => j !== i) })} className="absolute right-1 top-1 rounded-full bg-white/90 p-0.5 text-destructive">
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-border text-xs text-muted-foreground hover:border-primary hover:text-primary">
            <Upload className="h-4 w-4" />
            {uploading ? "…" : "Upload"}
            <input type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }} />
          </label>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">Or paste an image URL:
          <input placeholder="https://…" onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              const v = (e.target as HTMLInputElement).value.trim();
              if (v) { setForm({ ...form, images: [...(form.images ?? []), v] }); (e.target as HTMLInputElement).value = ""; }
            }
          }} className="input mt-1" />
        </p>
      </div>

      <button className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-elevated hover:bg-primary/90">Save product</button>
      <style>{`.input{width:100%;border-radius:.5rem;border:1px solid var(--color-border);background:var(--color-background);padding:.5rem .75rem;font-size:.875rem;outline:none}.input:focus{border-color:var(--color-primary)}`}</style>
    </form>
  );
}

function F({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="text-xs font-medium text-secondary">{label}</span><div className="mt-1">{children}</div></label>;
}
