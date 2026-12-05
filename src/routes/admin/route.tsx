import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { AdminWinterAtmosphere } from "@/components/admin/AdminWinterAtmosphere";
import { BrandLogo } from "@/components/BrandLogo";
import { useSiteContent } from "@/lib/use-site-content";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, LoaderCircle } from "lucide-react";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin Console — RESELLIO Store" },
      { name: "description", content: "Private administration console for RESELLIO Store operators." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Admin Console — RESELLIO Store" },
      { property: "og:description", content: "Private administration console." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminGate,
});

type State = "loading" | "login" | "denied" | "ok";

function AdminGate() {
  const [state, setState] = useState<State>("loading");

  async function check() {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return setState("login");
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id)
      .eq("role", "admin")
      .maybeSingle();
    setState(roles ? "ok" : "denied");
  }

  useEffect(() => {
    check();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") check();
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const content = state === "ok" ? <Outlet /> : state === "loading" ? (
      <div className="admin-theme flex min-h-screen items-center justify-center text-sm text-muted-foreground">
        Checking access…
      </div>
    ) : <AdminLogin denied={state === "denied"} />;
  return <><AdminWinterAtmosphere />{content}</>;
}

function AdminLogin({ denied }: { denied: boolean }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { v } = useSiteContent();
  const brandName = v("site_brand_name") || "RESELLIO";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign in failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-theme admin-grid-bg flex min-h-svh flex-col bg-background px-5 py-6 sm:px-8">
      <Link to="/" className="inline-flex w-fit items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to store
      </Link>
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-6">
        <div className="admin-brand-plaque mx-auto mb-6 flex h-20 w-60 items-center justify-center px-6 py-3">
          <BrandLogo src={v("site_brand_logo")} name={brandName} className="h-full w-full object-contain" textClassName="text-xl font-bold" />
        </div>
        <section className="admin-panel p-6" aria-labelledby="admin-login-title">
          <div className="mb-5 border-b border-border pb-5">
            <div className="mb-4 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" /> ADMIN ACCESS
            </div>
            <h1 id="admin-login-title" className="text-2xl font-semibold">Welcome back</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {denied
              ? "This account has no admin access. Sign in with an operator account."
              : "Sign in to your store's admin console."}
            </p>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Email</Label>
              <div className="relative">
                <Mail aria-hidden="true" className="pointer-events-none absolute left-3.5 top-4 size-4 text-muted-foreground" />
              <Input
                id="admin-email"
                type="email"
                autoComplete="username"
                placeholder="you@example.com"
                className="h-12 bg-background pl-10 text-base"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="admin-password">Password</Label>
              <div className="relative">
                <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3.5 top-4 size-4 text-muted-foreground" />
              <Input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                className="h-12 bg-background pl-10 pr-12 text-base"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
                <Button type="button" variant="ghost" size="icon" aria-label={showPassword ? "Hide password" : "Show password"} title={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((visible) => !visible)} className="absolute right-1 top-1 size-10 text-muted-foreground">
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </Button>
              </div>
            </div>
            <Button type="submit" className="h-12 w-full gap-2 font-semibold" disabled={loading}>
              {loading ? <><LoaderCircle className="size-4 animate-spin" /> Signing in…</> : <>Sign in <ArrowRight className="size-4" /></>}
            </Button>
          </form>
          {denied && (
            <Button variant="outline" className="mt-4 w-full" onClick={() => supabase.auth.signOut()}>
              Sign out
            </Button>
          )}
          <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground"><LockKeyhole className="size-3.5" /> Authorized personnel only</p>
        </section>
        <p className="mt-6 text-center text-xs text-muted-foreground">{brandName} · Your Digital Supply Partner</p>
      </div>
    </div>
  );
}
