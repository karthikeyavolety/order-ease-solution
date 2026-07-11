import { Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function Footer() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return toast.error("Please enter a valid email");
    setBusy(true);
    const { error } = await supabase.from("newsletter_subscribers").insert({ email });
    setBusy(false);
    if (error && !error.message.includes("duplicate")) return toast.error("Could not subscribe");
    toast.success("Subscribed! Watch your inbox for offers.");
    setEmail("");
  };

  return (
    <footer className="mt-24 border-t border-border bg-secondary text-secondary-foreground">
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2 font-display text-xl font-extrabold">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg gradient-primary text-white">N</span>
            Nova
          </div>
          <p className="mt-3 text-sm text-secondary-foreground/70">Curated products, fast delivery, and a checkout that feels effortless.</p>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Shop</h4>
          <ul className="mt-3 space-y-2 text-sm text-secondary-foreground/70">
            <li><Link to="/products" className="hover:text-white">All products</Link></li>
            <li><Link to="/products" search={{ category: "electronics" } as any} className="hover:text-white">Electronics</Link></li>
            <li><Link to="/products" search={{ category: "fashion" } as any} className="hover:text-white">Fashion</Link></li>
            <li><Link to="/products" search={{ category: "home" } as any} className="hover:text-white">Home & Kitchen</Link></li>
            <li><Link to="/products" search={{ category: "books" } as any} className="hover:text-white">Books</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Account</h4>
          <ul className="mt-3 space-y-2 text-sm text-secondary-foreground/70">
            <li><Link to="/auth" className="hover:text-white">Sign in</Link></li>
            <li><Link to="/orders" className="hover:text-white">My orders</Link></li>
            <li><Link to="/wishlist" className="hover:text-white">Wishlist</Link></li>
            <li><Link to="/profile" className="hover:text-white">Profile</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Get 10% off your first order</h4>
          <form onSubmit={onSubscribe} className="mt-3 flex gap-2">
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/40 outline-none focus:border-primary"
            />
            <button disabled={busy} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50">
              Join
            </button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-5 text-xs text-secondary-foreground/60 md:flex-row">
          <p>© {new Date().getFullYear()} Nova Store. Built for the CodeAlpha Full-Stack Internship.</p>
          <p>Made with modern web technologies.</p>
        </div>
      </div>
    </footer>
  );
}
