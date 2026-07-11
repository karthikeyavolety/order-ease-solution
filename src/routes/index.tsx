import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Truck, ShieldCheck, RefreshCw, Sparkles } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { queryOptions } from "@tanstack/react-query";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { ProductGrid, ProductGridSkeleton } from "@/components/product/ProductGrid";
import { listCategories, listProducts } from "@/services/products";
import heroImg from "@/assets/hero.jpg";
import { Suspense } from "react";

export const Route = createFileRoute("/")({
  component: Index,
});

const featuredOpts = queryOptions({
  queryKey: ["products", "featured"],
  queryFn: () => listProducts({ featured: true, pageSize: 8 }),
});
const categoriesOpts = queryOptions({ queryKey: ["categories"], queryFn: listCategories });

function Index() {
  return (
    <SiteLayout>
      <Hero />
      <Perks />
      <Suspense fallback={<section className="container-page py-16"><ProductGridSkeleton count={4} /></section>}>
        <Categories />
        <Featured />
      </Suspense>
      <Offers />
      <Testimonials />
    </SiteLayout>
  );
}

function Hero() {
  return (
    <section className="gradient-hero">
      <div className="container-page grid items-center gap-10 py-14 md:grid-cols-2 md:py-24">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" /> New season, new arrivals
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight text-secondary md:text-5xl lg:text-6xl">
            Everything you love,<br/> in one modern store.
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">
            Discover curated electronics, fashion, home essentials, and books — with fast delivery and a checkout that just works.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/products" className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elevated transition hover:bg-primary/90">
              Shop now <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/products" search={{ sort: "rating" } as any} className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-6 py-3 text-sm font-semibold text-secondary transition hover:border-primary hover:text-primary">
              Top rated
            </Link>
          </div>
        </div>
        <div className="relative">
          <img src={heroImg} alt="Curated products" width={1920} height={1080} className="w-full rounded-3xl shadow-elevated" />
        </div>
      </div>
    </section>
  );
}

function Perks() {
  const perks = [
    { icon: Truck, title: "Free shipping", desc: "On orders over $100" },
    { icon: ShieldCheck, title: "Secure checkout", desc: "Encrypted payments" },
    { icon: RefreshCw, title: "Easy returns", desc: "30-day money-back" },
    { icon: Sparkles, title: "Curated picks", desc: "Only the best brands" },
  ];
  return (
    <section className="container-page grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
      {perks.map(({ icon: Icon, title, desc }) => (
        <div key={title} className="card-surface flex items-center gap-3 p-4">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary"><Icon className="h-5 w-5" /></span>
          <div>
            <p className="text-sm font-semibold text-secondary">{title}</p>
            <p className="text-xs text-muted-foreground">{desc}</p>
          </div>
        </div>
      ))}
    </section>
  );
}

function Categories() {
  const { data: categories } = useSuspenseQuery(categoriesOpts);
  return (
    <section className="container-page py-14">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h2 className="font-display text-3xl font-bold text-secondary">Shop by category</h2>
          <p className="mt-1 text-muted-foreground">Find what you love, fast.</p>
        </div>
        <Link to="/products" className="hidden text-sm font-medium text-primary hover:underline md:inline">Browse all →</Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((c) => (
          <Link key={c.id} to="/products" search={{ category: c.slug } as any} className="group card-surface card-hover relative aspect-[4/3] overflow-hidden">
            {c.image_url && <img src={c.image_url} alt={c.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
            <div className="absolute inset-0 bg-gradient-to-t from-secondary/80 via-secondary/20 to-transparent" />
            <div className="absolute bottom-4 left-4 text-white">
              <h3 className="font-display text-xl font-bold">{c.name}</h3>
              <p className="text-xs text-white/80">{c.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Featured() {
  const { data } = useSuspenseQuery(featuredOpts);
  return (
    <section className="container-page py-14">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h2 className="font-display text-3xl font-bold text-secondary">Featured products</h2>
          <p className="mt-1 text-muted-foreground">Hand-picked favorites this week.</p>
        </div>
        <Link to="/products" className="hidden text-sm font-medium text-primary hover:underline md:inline">See all →</Link>
      </div>
      <ProductGrid products={data.items} />
    </section>
  );
}

function Offers() {
  return (
    <section className="container-page py-14">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="relative overflow-hidden rounded-3xl bg-secondary p-10 text-secondary-foreground">
          <div className="absolute inset-0 gradient-primary opacity-90" />
          <div className="relative">
            <p className="text-sm font-medium text-white/80">Limited-time</p>
            <h3 className="mt-2 font-display text-3xl font-bold text-white">Up to 25% off electronics</h3>
            <p className="mt-2 max-w-sm text-white/80">Refresh your setup with premium audio, laptops, and smart devices.</p>
            <Link to="/products" search={{ category: "electronics" } as any} className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-primary hover:bg-white/90">
              Shop deals <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-3xl gradient-hero p-10">
          <p className="text-sm font-medium text-primary">New arrivals</p>
          <h3 className="mt-2 font-display text-3xl font-bold text-secondary">Fresh reads for every mood</h3>
          <p className="mt-2 max-w-sm text-muted-foreground">From bestsellers to timeless classics — curated for you.</p>
          <Link to="/products" search={{ category: "books" } as any} className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            Explore books <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  const items = [
    { name: "Priya S.", quote: "Fast shipping and quality that beats bigger stores. My new go-to.", role: "Verified buyer" },
    { name: "Marcus L.", quote: "Checkout is silky smooth. Ordered on Tuesday, wearing them Thursday.", role: "Verified buyer" },
    { name: "Aisha K.", quote: "Great product photos, honest descriptions. Zero surprises.", role: "Verified buyer" },
  ];
  return (
    <section className="container-page py-14">
      <div className="mb-8 text-center">
        <h2 className="font-display text-3xl font-bold text-secondary">Loved by shoppers</h2>
        <p className="mt-1 text-muted-foreground">Real reviews from real customers.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {items.map(t => (
          <blockquote key={t.name} className="card-surface p-6">
            <p className="text-lg text-secondary">"{t.quote}"</p>
            <footer className="mt-4 text-sm">
              <span className="font-semibold text-secondary">{t.name}</span>
              <span className="ml-2 text-muted-foreground">{t.role}</span>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
