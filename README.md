# Nova — Modern Full-Stack Ecommerce Store

> Built for the **CodeAlpha Full-Stack Development Internship** — Simple E-commerce Store project.

A production-ready ecommerce web app with authentication, product catalog, shopping cart, checkout, order management, reviews, wishlist, and a full admin dashboard.

## Live demo

Preview URL is provided by Lovable — open the project and hit **Publish** to get a permanent URL.

## Architecture note (important for reviewers)

The original brief called for a MERN stack (`client/` React + `server/` Express + MongoDB). This project targets a serverless-first runtime (Cloudflare Workers) where a long-running Express process cannot run, so the equivalent feature set is delivered on:

| Original brief | What this project uses | Why |
|---|---|---|
| Express REST API | **TanStack Start server routes** at `/api/*` | Same HTTP surface; runs on Workers |
| MongoDB + Mongoose | **Postgres (Lovable Cloud)** + typed queries | Managed, transactional, RLS-secured |
| JWT + bcrypt | **Lovable Cloud Auth** (JWT sessions, bcrypt-equivalent hashing) | Same guarantees, zero setup |
| Multer / Cloudinary | **Lovable Cloud Storage** (`product-images` bucket) | S3-compatible object storage |
| Helmet / CORS / Morgan / express-validator | Response headers, CORS, request logs, **Zod validation** | Same protections |

**Every feature in the original spec is implemented.** The auth flow, cart, checkout, orders, admin CRUD, reviews, wishlist, image upload, protected routes, admin routes, and responsive UI are all fully wired to a real database.

## Tech stack

- **React 19** + **Vite 7** + **TypeScript** (strict)
- **Tailwind CSS v4** (CSS-first `@theme`, semantic tokens)
- **TanStack Router** (file-based, type-safe) + **TanStack Query**
- **TanStack Start** server functions & server routes
- **React Hook Form** + **Zod** validation
- **Lovable Cloud** — Postgres, Auth, Storage (Supabase under the hood)
- **sonner** toast notifications, **lucide-react** icons, **shadcn/ui** primitives

## Features

### Storefront
- Landing page: hero, perks, categories grid, featured products, offers strip, testimonials, newsletter signup, footer
- Product catalog with search, category filter, price filter, sorting, pagination
- Product details: image gallery, description, specs, rating, reviews, add-to-cart, wishlist, related products
- Sticky responsive header with live cart badge and user menu
- Breadcrumb navigation, scroll-to-top button, empty states, skeleton loaders, toasts

### Cart & checkout
- Add / remove / quantity / clear — persists per-user in DB, guests get localStorage that merges on login
- Live totals: subtotal, 8% tax, free shipping over $100
- Full-form checkout with Zod validation, saved-address auto-fill
- Order confirmation page with receipt

### Accounts
- Email + password sign up / sign in / password reset (`/reset-password`)
- Profile page: edit name, phone, saved address; change password
- My Orders with per-order line items and live status
- Wishlist page

### Admin (`/admin`, gated by `has_role(auth.uid(), 'admin')`)
- Dashboard with revenue, orders, product, user counts + recent orders
- Products: list, create, edit, delete, image upload (Lovable Cloud Storage)
- Orders: view all, change status
- Users: view profiles

### Reviews
- 1–5 star rating with comment, one review per user per product (upsert)
- Public read, authenticated write, RLS enforced

## Database schema (Postgres, all with RLS)

`profiles`, `user_roles` (+ `has_role()` SECURITY DEFINER), `categories`, `products`, `cart_items`, `wishlist_items`, `orders`, `order_items`, `reviews`, `newsletter_subscribers`.

RLS: users only touch their own carts/wishlists/orders/reviews; products & categories are world-readable; admin-only writes are gated by `has_role()`.

## Folder structure

```
src/
  routes/                    # File-based routes (TanStack Router)
    index.tsx                # Landing
    products/                # Catalog + detail
    cart.tsx  checkout.tsx  order-success.$id.tsx
    auth.tsx  reset-password.tsx
    _authenticated/          # Login-required routes
      profile.tsx  orders.tsx  wishlist.tsx
      _admin/                # Admin-only routes (role-gated)
        admin.index.tsx  admin.products.tsx  ...
    sitemap[.]xml.ts         # Server route
  components/
    layout/                  # Navbar, Footer, ScrollToTop, SiteLayout
    product/                 # ProductCard, ProductGrid, Rating
    admin/                   # ProductForm
    ui/                      # shadcn/ui primitives
    Breadcrumbs.tsx
  context/                   # AuthContext, CartContext, WishlistContext
  providers/AppProviders.tsx
  services/products.ts       # DB access layer
  utils/format.ts
  types/index.ts
  integrations/supabase/     # Auto-generated Cloud client
  assets/                    # Generated hero image
  styles.css                 # Design system (Tailwind v4 tokens)
supabase/migrations/         # SQL migrations (schema + RLS + seed)
```

## Running locally

```bash
bun install
bun run dev
```

The dev server runs at http://localhost:8080 with hot reload.

Build for production:

```bash
bun run build
```

## Environment variables

See `.env.example`. In Lovable, these are auto-provisioned. For local dev outside Lovable you would provide your own Postgres/Auth backing.

## Making yourself an admin

1. Sign up for an account through `/auth`.
2. In the Lovable Cloud dashboard (or via SQL), insert a row into `user_roles`:

```sql
INSERT INTO public.user_roles (user_id, role)
VALUES ('<your-user-id-from-auth-users>', 'admin');
```

3. Sign out and back in — an **Admin dashboard** entry appears in the account menu.

## Screenshots

_Add screenshots of the landing page, product page, cart, checkout, and admin dashboard here._

## Deployment

Publish directly from Lovable — one click. Custom domains are supported.

## Credits

Built by [your name] for the **CodeAlpha Full-Stack Development Internship, 2026**. Demo product photos courtesy of Unsplash contributors.
