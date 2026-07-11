# Full-Stack Ecommerce Store — Build Plan

Production-ready ecommerce app built on the Lovable stack (TanStack Start + Lovable Cloud). Same feature scope as your MERN spec; adapted to the runtime that actually deploys here.

## Stack mapping (your spec → what ships)

| Your spec | What ships |
|---|---|
| React 18 + Vite + TS + Tailwind + Axios + RHF + Context | Same (Tailwind v4, TanStack Router in place of RRD, `fetch` wrapped in a typed client, RHF + Zod, Context API) |
| Express REST API (`/api/auth/*`, `/api/products/*`, …) | TanStack server routes at the exact same URLs |
| MongoDB + Mongoose | Lovable Cloud Postgres + typed queries |
| JWT + bcrypt | Lovable Cloud Auth (JWT sessions, bcrypt-equivalent hashing, RLS) |
| Multer / Cloudinary | Lovable Cloud Storage (`product-images` bucket) |
| Helmet / CORS / Morgan / express-validator | Security headers on responses, CORS on public routes, request logging, Zod validation everywhere |

Single deployable app (no separate `client/` + `server/` — Workers can't host Express). README explains this clearly.

## Design

- Palette: `#2563EB` primary, `#0F172A` secondary, `#F8FAFC` bg, white cards w/ shadow. Modern rounded corners, hover lifts, skeletons, toasts.
- All colors/gradients as semantic tokens in `src/styles.css` (`@theme inline` + oklch).
- Inter (body) + Plus Jakarta Sans (display) via `<link>` in `__root.tsx`.
- Fully responsive (mobile / tablet / desktop).

## Database (Postgres, RLS on every table)

- `profiles` (id → auth.users, name, phone, address jsonb, avatar_url)
- `user_roles` (id, user_id, role enum: admin|user) + `has_role()` SECURITY DEFINER fn
- `categories` (id, slug, name, image_url)
- `products` (id, title, slug, description, category_id, brand, price, discount, stock, rating, images text[], specifications jsonb, created_at)
- `cart_items` (id, user_id, product_id, quantity)
- `orders` (id, user_id, total, subtotal, tax, shipping, status enum, payment_status, shipping_address jsonb, created_at)
- `order_items` (id, order_id, product_id, title_snapshot, price_snapshot, quantity)
- `reviews` (id, user_id, product_id, rating, comment, created_at)
- `wishlist_items` (id, user_id, product_id)

RLS: users read/write only their own cart/orders/wishlist/reviews; products/categories world-readable; admin-only writes gated by `has_role(auth.uid(),'admin')`. GRANTs on every public table.

Storage: `product-images` bucket (public read, admin-only write).

Seed migration: ~24 products across Electronics, Fashion, Home & Kitchen, Books with generated hero images.

## REST endpoints (server routes, exact URLs from your spec)

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/profile`
- `GET /api/products` (search, category, price range, sort, pagination), `GET /api/products/:id`, `POST/PUT/DELETE /api/products/:id` (admin)
- `GET /api/users` (admin), `PUT /api/users/profile`
- `GET/POST /api/cart`, `PUT /api/cart`, `DELETE /api/cart/:id`
- `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`, `PUT /api/orders/:id` (admin status update)
- `GET /api/reviews/:productId`, `POST /api/reviews`

All routes: Zod validation, structured error responses, security headers, 404 handler. Auth routes verify bearer token server-side.

Frontend also uses typed server functions (`createServerFn`) for auth-gated reads — faster than round-tripping REST — but the REST surface is real and fully working (documented in README with curl examples).

## Pages / routes

Public: `/` landing, `/products`, `/products/$id`, `/categories/$slug`, `/auth` (login+register+forgot-password UI), `/reset-password`, `/cart`, `/checkout`, `/order-success/$id`, `/404`.

Authenticated (`_authenticated/`): `/profile`, `/orders`, `/orders/$id`, `/wishlist`, `/addresses`.

Admin (`_authenticated/_admin/`): `/admin` dashboard w/ stats, `/admin/products`, `/admin/products/new`, `/admin/products/$id/edit`, `/admin/orders`, `/admin/users`.

## Components / architecture

- `components/` (Navbar with cart badge + user menu, Footer, ProductCard, ProductGrid, Filters, Pagination, Rating, ReviewForm, ReviewList, CartDrawer, Breadcrumbs, ScrollToTop, EmptyState, Skeletons, Toast via sonner)
- `layouts/` (RootLayout with sticky header, AdminLayout with sidebar)
- `context/` (CartContext, WishlistContext, AuthContext wrapping Supabase session)
- `hooks/` (useAuth, useCart, useWishlist, useProducts, useAdmin, useHydrated)
- `services/` (api client, products, orders, cart, reviews, auth)
- `utils/` (currency, validators, cn)
- `types/` (Product, Order, Cart, Review, User)

## Landing page sections

Hero banner (generated image), Featured Products, Categories grid, Offers strip, Testimonials, Newsletter signup (persists to `newsletter_subscribers` table), Footer.

## Extras (all included)

Wishlist, reviews + ratings, search with debounced suggestions, lazy image loading, skeletons, toast notifications, sticky responsive header with cart badge, breadcrumbs, scroll-to-top button, empty states everywhere. Dark mode toggle.

## Security

RLS on every table, admin gating via `has_role()`, Zod validation on every server route + server fn, security headers on responses, CORS on `/api/*`, protected routes via `_authenticated` layout, admin routes via nested `_admin` layout, sign-out cache teardown, HIBP password check enabled.

## README

Full README covering: overview, features, folder structure, install, running dev, env vars (`.env.example`), REST endpoint reference with curl examples, database schema, deployment, screenshots placeholder, and a clear "Architecture note" section explaining that Express+MongoDB was adapted to TanStack Start + Lovable Cloud Postgres to deploy on serverless Workers while preserving the full feature set and REST surface.

## Execution order

1. Enable Lovable Cloud
2. Migration: enums, tables, RLS, GRANTs, `has_role`, storage bucket, seed data
3. Generate hero + category + a few product images
4. Design system (`src/styles.css`) + fonts in `__root.tsx` + head metadata
5. Auth (context, `/auth` page, `/reset-password`, `_authenticated` gate, `_admin` gate)
6. Product catalog + details + reviews
7. Cart + wishlist (Context + DB sync)
8. Checkout + orders + order history
9. User profile / addresses
10. Admin dashboard (products CRUD w/ image upload, orders, users, stats)
11. REST server routes mirroring the spec
12. Landing page composition
13. Sitemap + robots + README + `.env.example`
14. Build check, smoke test in preview

This is a large build — I'll ship it in one continuous pass without stopping for confirmation between steps. When it's done, everything above will work end-to-end in the preview.