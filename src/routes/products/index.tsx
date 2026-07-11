import { createFileRoute } from "@tanstack/react-router";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { listCategories, listProducts, type ProductQuery } from "@/services/products";

const searchSchema = z.object({
  search: z.string().optional(),
  category: z.string().optional(),
  sort: z.enum(["newest", "price_asc", "price_desc", "rating"]).optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  page: z.coerce.number().int().positive().optional(),
});

export const Route = createFileRoute("/products/")({
  validateSearch: (s) => searchSchema.parse(s),
  head: () => ({ meta: [
    { title: "All products — Nova" },
    { name: "description", content: "Browse the full Nova catalog: electronics, fashion, home & books." },
    { property: "og:title", content: "All products — Nova" },
    { property: "og:description", content: "Browse the full Nova catalog." },
  ]}),
  component: ProductsPage,
});

function ProductsPage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const q: ProductQuery = {
    search: search.search, category: search.category, sort: search.sort,
    minPrice: search.minPrice, maxPrice: search.maxPrice, page: search.page ?? 1, pageSize: 12,
  };

  const { data: cats } = useQuery({ queryKey: ["categories"], queryFn: listCategories });
  const { data, isLoading } = useQuery({ queryKey: ["products", q], queryFn: () => listProducts(q) });

  const setSearch = (patch: Record<string, unknown>) =>
    navigate({ to: "/products", search: { ...search, ...patch, page: 1 } as any });

  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / (q.pageSize ?? 12)));
  const page = q.page ?? 1;

  return (
    <SiteLayout>
      <div className="container-page py-8">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Products" }]} />
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold text-secondary">Products</h1>
            <p className="text-sm text-muted-foreground">{total} items found</p>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <label className="text-muted-foreground">Sort</label>
            <select
              value={search.sort ?? "newest"}
              onChange={(e) => setSearch({ sort: e.target.value })}
              className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top rated</option>
            </select>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside className="card-surface h-fit p-5">
            <div>
              <h3 className="mb-3 text-sm font-semibold text-secondary">Search</h3>
              <input
                type="search" defaultValue={search.search ?? ""}
                onKeyDown={(e) => { if (e.key === "Enter") setSearch({ search: (e.target as HTMLInputElement).value || undefined }); }}
                placeholder="Search…"
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
              />
            </div>
            <div className="mt-5">
              <h3 className="mb-3 text-sm font-semibold text-secondary">Categories</h3>
              <ul className="space-y-2 text-sm">
                <li><button className={`text-left hover:text-primary ${!search.category ? "font-semibold text-primary" : "text-muted-foreground"}`} onClick={() => setSearch({ category: undefined })}>All</button></li>
                {(cats ?? []).map((c) => (
                  <li key={c.id}>
                    <button
                      onClick={() => setSearch({ category: c.slug })}
                      className={`text-left hover:text-primary ${search.category === c.slug ? "font-semibold text-primary" : "text-muted-foreground"}`}
                    >{c.name}</button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-5">
              <h3 className="mb-3 text-sm font-semibold text-secondary">Price</h3>
              <div className="flex items-center gap-2">
                <input type="number" placeholder="Min" defaultValue={search.minPrice} onBlur={(e) => setSearch({ minPrice: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-1/2 rounded-lg border border-border bg-background px-2 py-1.5 text-sm" />
                <input type="number" placeholder="Max" defaultValue={search.maxPrice} onBlur={(e) => setSearch({ maxPrice: e.target.value ? Number(e.target.value) : undefined })}
                  className="w-1/2 rounded-lg border border-border bg-background px-2 py-1.5 text-sm" />
              </div>
            </div>
          </aside>

          <div>
            {isLoading ? <ProductGridSkeleton /> : <ProductGrid products={data?.items ?? []} />}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-1">
                {Array.from({ length: totalPages }).map((_, i) => {
                  const p = i + 1;
                  return (
                    <Link
                      key={p} to="/products"
                      search={{ ...search, page: p } as any}
                      className={`inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg px-3 text-sm font-medium ${p === page ? "bg-primary text-primary-foreground" : "border border-border bg-background text-secondary hover:border-primary"}`}
                    >{p}</Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
