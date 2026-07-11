import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({ meta: [{ title: "Profile — Nova" }, { name: "robots", content: "noindex" }] }),
  component: Profile,
});

function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => setProfile(data));
  }, [user]);

  if (!profile) return <SiteLayout><div className="container-page py-16 text-muted-foreground">Loading…</div></SiteLayout>;

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from("profiles").update({
      name: profile.name, phone: profile.phone, address: profile.address,
    }).eq("id", user!.id);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Profile updated");
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return toast.error("Password must be at least 8 characters");
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return toast.error(error.message);
    toast.success("Password updated");
    setPassword("");
  };

  const addr = profile.address ?? {};

  return (
    <SiteLayout>
      <div className="container-page py-8">
        <Breadcrumbs items={[{ label: "Home", to: "/" }, { label: "Profile" }]} />
        <h1 className="mb-6 font-display text-3xl font-bold text-secondary">My profile</h1>

        <div className="grid gap-6 md:grid-cols-2">
          <form onSubmit={saveProfile} className="card-surface p-6">
            <h2 className="mb-4 font-display text-lg font-semibold text-secondary">Personal details</h2>
            <div className="space-y-3">
              <Field label="Name"><input value={profile.name ?? ""} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="input" /></Field>
              <Field label="Email"><input value={profile.email ?? ""} disabled className="input opacity-70" /></Field>
              <Field label="Phone"><input value={profile.phone ?? ""} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="input" /></Field>
              <h3 className="mt-4 text-sm font-semibold text-secondary">Saved address</h3>
              <Field label="Street"><input value={addr.address ?? ""} onChange={(e) => setProfile({ ...profile, address: { ...addr, address: e.target.value } })} className="input" /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="City"><input value={addr.city ?? ""} onChange={(e) => setProfile({ ...profile, address: { ...addr, city: e.target.value } })} className="input" /></Field>
                <Field label="State"><input value={addr.state ?? ""} onChange={(e) => setProfile({ ...profile, address: { ...addr, state: e.target.value } })} className="input" /></Field>
                <Field label="Country"><input value={addr.country ?? ""} onChange={(e) => setProfile({ ...profile, address: { ...addr, country: e.target.value } })} className="input" /></Field>
                <Field label="ZIP"><input value={addr.zip_code ?? ""} onChange={(e) => setProfile({ ...profile, address: { ...addr, zip_code: e.target.value } })} className="input" /></Field>
              </div>
            </div>
            <button disabled={busy} className="mt-6 w-full rounded-full bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50">Save changes</button>
          </form>

          <form onSubmit={changePassword} className="card-surface p-6 h-fit">
            <h2 className="mb-4 font-display text-lg font-semibold text-secondary">Change password</h2>
            <Field label="New password"><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} className="input" /></Field>
            <button className="mt-4 rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground hover:opacity-90">Update password</button>
          </form>
        </div>
      </div>
      <style>{`.input{width:100%;border-radius:.5rem;border:1px solid var(--color-border);background:var(--color-background);padding:.5rem .75rem;font-size:.875rem;outline:none}.input:focus{border-color:var(--color-primary)}`}</style>
    </SiteLayout>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="text-xs font-medium text-secondary">{label}</span><div className="mt-1">{children}</div></label>;
}
