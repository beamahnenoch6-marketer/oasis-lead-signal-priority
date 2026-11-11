import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/team-login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Team login — KnL Technologies" },
      { name: "description", content: "Sign-in for KnL team members to reach their assigned client work." },
      { property: "og:title", content: "Team login — KnL Technologies" },
      { property: "og:description", content: "Sign-in for KnL team members." },
      { property: "og:type", content: "website" },
      { name: "robots", content: "noindex, nofollow" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TeamLogin,
});

/** Only registered team workers (or admins) may stay signed in here. */
async function isTeam(): Promise<boolean> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return false;
  const [{ data: seat }, { data: roles }] = await Promise.all([
    supabase.rpc("is_linked_worker", { _user_id: data.user.id }),
    supabase.from("user_roles").select("role").eq("user_id", data.user.id),
  ]);
  return !!seat || (roles ?? []).some((r: { role: string }) => r.role === "admin");
}

function TeamLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(async ({ data }) => {
      if (data.user && (await isTeam())) navigate({ to: "/team", replace: true });
    });
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      if (!(await isTeam())) {
        await supabase.auth.signOut();
        throw new Error("This login is only for KnL team members. Clients sign in on the client login page.");
      }
      toast.success("Welcome back");
      navigate({ to: "/team", replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-4 py-12 text-foreground">
      <div className="w-full max-w-sm border border-border bg-card">
        <div className="border-b border-border bg-foreground px-5 py-4 text-background">
          <p className="text-[10px] uppercase tracking-[0.18em] opacity-70">KnL Technologies · Staff</p>
          <p className="mt-1 text-sm font-semibold">Team workspace login</p>
        </div>
        <form onSubmit={submit} className="space-y-3 px-5 py-5">
          <label className="block space-y-1">
            <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Team email</span>
            <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="block space-y-1">
            <span className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">Password</span>
            <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <p className="text-[11px] text-muted-foreground">Your password is set by your admin. Ask them to reset it if you forgot it.</p>
          <Button type="submit" disabled={busy} className="w-full rounded-none">Sign in to team workspace</Button>
        </form>
        <p className="border-t border-border px-5 py-3 text-center text-[11px] text-muted-foreground">
          Not on the team? <Link to="/auth" className="underline">Client login</Link>
        </p>
      </div>
    </div>
  );
}
