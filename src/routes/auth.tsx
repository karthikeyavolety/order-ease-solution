import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({ redirect: typeof s.redirect === "string" ? s.redirect : undefined }),
  head: () => ({ meta: [{ title: "Sign in — Nova" }, { name: "description", content: "Sign in or create your Nova account." }] }),
  component: AuthPage,
});

const emailSchema = z.string().trim().email();
const passwordSchema = z.string().min(8, "At least 8 characters");

function AuthPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  const doSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      emailSchema.parse(email);
      if (mode !== "forgot") passwordSchema.parse(password);
    } catch (err) {
      return toast.error((err as z.ZodError).errors[0]?.message ?? "Invalid input");
    }
    setBusy(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back!");
        navigate({ to: search.redirect || "/", replace: true });
      } else if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email, password,
          options: { data: { name }, emailRedirectTo: `${window.location.origin}/` },
        });
        if (error) throw error;
        toast.success("Account created!");
        navigate({ to: search.redirect || "/", replace: true });
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        toast.success("Password reset email sent");
        setMode("login");
      }
    } catch (err) {
      toast.error((err as Error).message);
    } finally { setBusy(false); }
  };

  return (
    <div className="flex min-h-screen items-center justify-center gradient-hero p-4">
      <div className="w-full max-w-md card-surface p-8">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 font-display text-xl font-extrabold text-secondary">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg gradient-primary text-white">N</span>
          Nova
        </Link>
        <h1 className="font-display text-2xl font-bold text-secondary">
          {mode === "login" ? "Welcome back" : mode === "register" ? "Create your account" : "Reset password"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "login" ? "Sign in to continue" : mode === "register" ? "Join Nova in seconds" : "We'll email you a reset link"}
        </p>

        <form onSubmit={doSubmit} className="mt-6 space-y-3">
          {mode === "register" && (
            <label className="block">
              <span className="text-xs font-medium text-secondary">Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={80} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
            </label>
          )}
          <label className="block">
            <span className="text-xs font-medium text-secondary">Email</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
          </label>
          {mode !== "forgot" && (
            <label className="block">
              <span className="text-xs font-medium text-secondary">Password</span>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
              {mode === "login" && (
                <button type="button" onClick={() => setMode("forgot")} className="mt-1 text-xs text-primary hover:underline">Forgot password?</button>
              )}
            </label>
          )}
          <button disabled={busy} className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:opacity-50">
            {busy ? "Please wait…" : mode === "login" ? "Sign in" : mode === "register" ? "Create account" : "Send reset link"}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-muted-foreground">
          {mode === "login" && <>Don't have an account? <button onClick={() => setMode("register")} className="font-medium text-primary hover:underline">Sign up</button></>}
          {mode === "register" && <>Already have one? <button onClick={() => setMode("login")} className="font-medium text-primary hover:underline">Sign in</button></>}
          {mode === "forgot" && <button onClick={() => setMode("login")} className="font-medium text-primary hover:underline">Back to sign in</button>}
        </div>
      </div>
    </div>
  );
}
