import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, ShoppingCart, ShieldCheck, Truck, Star } from "lucide-react";
import { useState } from "react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductGrid } from "@/components/product/ProductGrid";
import { Rating } from "@/components/product/Rating";
import { getProduct, listReviews, relatedProducts, upsertReview } from "@/services/products";
import { formatCurrency, discountedPrice, formatDate } from "@/utils/format";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export const Route = createFileRoute("/products/$id")({
  loader: async ({ params }) => {
    const product = await getProduct(params.id);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Product not found" }, { name: "robots", content: "noindex" }] };
    const p = loaderData.product;
    const img = p.images[0];
    return { meta: [
      { title: `${p.title} — Nova` },
      { name: "description", content: p.description.slice(0, 155) },
      { property: "og:title", content: p.title },
      { property: "og:description", content: p.description.slice(0, 155) },
      ...(img ? [{ property: "og:image", content: img }, { name: "twitter:image", content: img }] : []),
    ]};
  },
  component: ProductDetail,
  errorComponent: ({ error }) => (
    <SiteLayout><div className="container-page py-20 text-center"><p className="text-destructive">{error.message}</p></div></SiteLayout>
  ),
  notFoundComponent: () => (
    <SiteLayout><div className="container-page py-20 text-center">
      <h1 className="font-display text-3xl font-bold text-secondary">Product not found</h1>
      <Link to="/products" className="mt-4 inline-block text-primary hover:underline">Back to products</Link>
    </div></SiteLayout>
  ),
});

function ProductDetail() {
  const { product } = Route.useLoaderData();
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const { toggle, has } = useWishlist();
  const { user } = useAuth();
  const price = discountedPrice(product.price, product.discount);
  const qc = useQueryClient();

  const { data: related } = useQuery({ queryKey: ["related", product.id], queryFn: () => relatedProducts(product) });
  const { data: reviews } = useQuery({ queryKey: ["reviews", product.id], queryFn: () => listReviews(product.id) });

  return (
    <SiteLayout>
      <div className="container-page py-8">
        <Breadcrumbs items={[
          { label: "Home", to: "/" },
          { label: "Products", to: "/products" },
          { label: product.title },
        ]} />

        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <div className="card-surface aspect-square overflow-hidden">
              {product.images[activeImage] && <img src={product.images[activeImage]} alt={product.title} className="h-full w-full object-cover" />}
            </div>
            {product.images.length > 1 && (
              <div className="mt-3 flex gap-2">
                {product.images.map((img: string, i: number) => (
                  <button key={i} onClick={() => setActiveImage(i)} className={`h-20 w-20 overflow-hidden rounded-lg border-2 ${i === activeImage ? "border-primary" : "border-transparent"}`}>
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-sm uppercase tracking-wide text-muted-foreground">{product.brand ?? product.category?.name}</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-secondary md:text-4xl">{product.title}</h1>
            <div className="mt-3 flex items-center gap-3">
              <Rating value={product.rating} size={16} />
              <span className="text-sm text-muted-foreground">{product.rating.toFixed(1)} · {reviews?.length ?? 0} reviews</span>
            </div>
            <div className="mt-6 flex items-end gap-3">
              <span className="text-4xl font-bold text-secondary">{formatCurrency(price)}</span>
              {product.discount > 0 && (
                <>
                  <span className="text-lg text-muted-foreground line-through">{formatCurrency(product.price)}</span>
                  <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-semibold text-destructive">Save {product.discount}%</span>
                </>
              )}
            </div>

            <p className="mt-6 leading-relaxed text-muted-foreground">{product.description}</p>

            <p className={`mt-4 text-sm font-medium ${product.stock > 0 ? "text-success" : "text-destructive"}`}>
              {product.stock > 0 ? `In stock — ${product.stock} available` : "Out of stock"}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-border bg-background">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2 text-lg font-semibold text-muted-foreground hover:text-primary">−</button>
                <span className="w-10 text-center text-sm font-semibold">{qty}</span>
                <button onClick={() => setQty(Math.min(product.stock || 99, qty + 1))} className="px-3 py-2 text-lg font-semibold text-muted-foreground hover:text-primary">+</button>
              </div>
              <button
                onClick={async () => { await add(product, qty); toast.success("Added to cart"); }}
                disabled={product.stock === 0}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elevated transition hover:bg-primary/90 disabled:opacity-40 sm:flex-none"
              >
                <ShoppingCart className="h-4 w-4" /> Add to cart
              </button>
              <button
                onClick={async () => {
                  if (!user) return toast.error("Sign in to save items");
                  await toggle(product);
                }}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background text-secondary transition hover:border-primary hover:text-primary"
                aria-label="Save"
              >
                <Heart className={`h-4 w-4 ${has(product.id) ? "fill-destructive text-destructive" : ""}`} />
              </button>
            </div>

            <div className="mt-8 grid gap-3 rounded-2xl border border-border bg-muted/30 p-4 text-sm">
              <div className="flex items-center gap-2"><Truck className="h-4 w-4 text-primary" /> Free shipping on orders over $100</div>
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Secure checkout with encrypted payments</div>
            </div>

            {Object.keys(product.specifications).length > 0 && (
              <div className="mt-8">
                <h3 className="mb-3 font-display text-lg font-semibold text-secondary">Specifications</h3>
                <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                  {Object.entries(product.specifications).map(([k, v]) => (
                    <div key={k} className="flex justify-between border-b border-border py-1.5">
                      <dt className="text-muted-foreground">{k}</dt>
                      <dd className="font-medium text-secondary">{String(v)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>

        <ReviewsSection productId={product.id} reviews={reviews ?? []} onSubmitted={() => qc.invalidateQueries({ queryKey: ["reviews", product.id] })} />

        {related && related.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 font-display text-2xl font-bold text-secondary">You may also like</h2>
            <ProductGrid products={related} />
          </section>
        )}
      </div>
    </SiteLayout>
  );
}

function ReviewsSection({ productId, reviews, onSubmitted }: { productId: string; reviews: any[]; onSubmitted: () => void }) {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  return (
    <section className="mt-16">
      <h2 className="mb-6 font-display text-2xl font-bold text-secondary">Customer reviews</h2>
      {user ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            try { await upsertReview(productId, rating, comment); toast.success("Review posted"); setComment(""); onSubmitted(); }
            catch (err) { toast.error((err as Error).message); }
            finally { setBusy(false); }
          }}
          className="card-surface mb-8 p-5"
        >
          <div className="mb-3 flex items-center gap-2">
            {[1,2,3,4,5].map(n => (
              <button type="button" key={n} onClick={() => setRating(n)} aria-label={`Rate ${n}`}>
                <Star className={`h-6 w-6 ${n <= rating ? "fill-warning text-warning" : "text-muted-foreground/40"}`} />
              </button>
            ))}
          </div>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} placeholder="Share your experience…" className="w-full rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-primary" />
          <button disabled={busy} className="mt-3 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">Post review</button>
        </form>
      ) : (
        <p className="mb-6 rounded-lg border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-foreground">
          <Link to="/auth" className="font-medium text-primary hover:underline">Sign in</Link> to write a review.
        </p>
      )}

      {reviews.length === 0 ? (
        <p className="text-muted-foreground">No reviews yet. Be the first!</p>
      ) : (
        <ul className="space-y-4">
          {reviews.map(r => (
            <li key={r.id} className="card-surface p-5">
              <div className="mb-2 flex items-center gap-2">
                <Rating value={r.rating} />
                <span className="text-xs text-muted-foreground">{formatDate(r.created_at)}</span>
              </div>
              <p className="text-secondary">{r.comment}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
