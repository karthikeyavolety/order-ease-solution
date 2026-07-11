import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ProductGrid } from "@/components/product/ProductGrid";
import { useWishlist } from "@/context/WishlistContext";

export const Route = createFileRoute("/_authenticated/wishlist")({
  head: () => ({ meta: [{ title: "Wishlist — Nova" }, { name: "robots", content: "noindex" }] }),
  component: WishlistPage,
});

function WishlistPage() {
  const { items } = useWishlist();
  const products = items.map(i => i.product);

  return (
    <SiteLayout>
      <div className="container-page py-8">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Wishlist" }]} />
        <h1 className="mb-6 font-display text-3xl font-bold text-secondary">Your wishlist</h1>
        {products.length === 0 ? (
          <div className="card-surface p-16 text-center">
            <Heart className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <p className="mt-4 text-muted-foreground">Nothing saved yet — browse products and tap the heart icon.</p>
            <Link to="/products" className="mt-4 inline-flex rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Browse products</Link>
          </div>
        ) : <ProductGrid products={products} />}
      </div>
    </SiteLayout>
  );
}
