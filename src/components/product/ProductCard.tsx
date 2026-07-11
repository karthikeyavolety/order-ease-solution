import { Link } from "@tanstack/react-router";
import { Heart, ShoppingCart } from "lucide-react";
import type { Product } from "@/types";
import { formatCurrency, discountedPrice } from "@/utils/format";
import { Rating } from "./Rating";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  const { toggle, has } = useWishlist();
  const { user } = useAuth();
  const price = discountedPrice(product.price, product.discount);
  const inWishlist = has(product.id);

  return (
    <div className="group card-surface card-hover overflow-hidden">
      <Link to="/products/$id" params={{ id: product.slug }} className="block">
        <div className="relative aspect-square overflow-hidden bg-muted">
          {product.images[0] ? (
            <img
              src={product.images[0]} alt={product.title} loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">No image</div>
          )}
          {product.discount > 0 && (
            <span className="absolute left-3 top-3 rounded-full bg-destructive px-2.5 py-0.5 text-xs font-semibold text-destructive-foreground">
              -{product.discount}%
            </span>
          )}
          <button
            onClick={(e) => {
              e.preventDefault();
              if (!user) return toast.error("Sign in to save items");
              toggle(product);
            }}
            aria-label="Toggle wishlist"
            className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-secondary shadow-sm backdrop-blur transition hover:bg-white"
          >
            <Heart className={`h-4 w-4 ${inWishlist ? "fill-destructive text-destructive" : ""}`} />
          </button>
        </div>
      </Link>
      <div className="p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.brand ?? product.category?.name}</p>
        <Link to="/products/$id" params={{ id: product.slug }} className="mt-1 line-clamp-1 block font-semibold text-secondary hover:text-primary">
          {product.title}
        </Link>
        <div className="mt-1 flex items-center gap-2">
          <Rating value={product.rating} />
          <span className="text-xs text-muted-foreground">{product.rating.toFixed(1)}</span>
        </div>
        <div className="mt-3 flex items-end justify-between">
          <div>
            <span className="text-lg font-bold text-secondary">{formatCurrency(price)}</span>
            {product.discount > 0 && (
              <span className="ml-1.5 text-xs text-muted-foreground line-through">{formatCurrency(product.price)}</span>
            )}
          </div>
          <button
            onClick={async () => {
              await add(product, 1);
              toast.success(`${product.title} added to cart`);
            }}
            disabled={product.stock === 0}
            aria-label="Add to cart"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:opacity-40"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
        {product.stock === 0 && <p className="mt-2 text-xs font-medium text-destructive">Out of stock</p>}
      </div>
    </div>
  );
}
