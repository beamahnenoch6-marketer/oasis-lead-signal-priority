import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Building2,
  CircleDollarSign,
  FileText,
  Image,
  LayoutGrid,
  Megaphone,
  Search,
  Settings2,
  Sparkles,
  Store,
  Users,
  Video,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { listPartners } from "@/lib/partners.functions";
import { formatMoney, planOf } from "@/lib/plans";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Content Dashboard — KnL Admin" },
      { name: "description", content: "Manage KnL partner accounts, projects, billing, marketing and publishing." },
      { property: "og:title", content: "Content Dashboard — KnL Admin" },
      { property: "og:description", content: "Manage KnL partner accounts, projects, billing, marketing and publishing." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  loader: async () => {
    try {
      return await listPartners();
    } catch {
      return [];
    }
  },
  errorComponent: () => <div className="p-8 text-xs text-muted-foreground">Console data unavailable. Reload to retry.</div>,
  component: AdminDashboard,
});

const steps = [
  { number: "1", label: "Accounts (Clients)", note: "Select a partner account", to: "/admin/partners", icon: Users, status: "Complete" },
  { number: "2", label: "Projects", note: "Choose campaign or service", to: "/admin/services", icon: FileText, status: "Complete" },
  { number: "3", label: "Files", note: "Manage product media", to: "/admin/marketing", icon: Image, status: "Complete" },
  { number: "4", label: "Billing", note: "Review plans and payments", to: "/admin/partners", icon: CircleDollarSign, status: "Complete" },
  { number: "5", label: "Sales / Publishing", note: "Publish and track results", to: "/admin/marketing", icon: Megaphone, status: "Ready" },
] as const;

const modes = [
  { label: "All", icon: LayoutGrid, to: "/admin" },
  { label: "Content", icon: FileText, to: "/admin/marketing" },
  { label: "Images", icon: Image, to: "/admin/marketing" },
  { label: "Video", icon: Video, to: "/admin/marketing" },
  { label: "Automation", icon: Megaphone, to: "/admin/home-style-automation" },
] as const;

function AdminDashboard() {
  const bundles = Route.useLoaderData();
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(bundles[0]?.partner.id ?? null);

  const rows = useMemo(() => bundles.map((bundle) => {
    const due = bundle.invoices.filter((invoice) => invoice.status !== "paid").reduce((sum, invoice) => sum + invoice.amount, 0);
    const collected = bundle.invoices.filter((invoice) => invoice.status === "paid").reduce((sum, invoice) => sum + invoice.amount, 0);
    return { ...bundle, due, collected };
  }), [bundles]);

  const filtered = rows.filter(({ partner }) =>
    `${partner.name} ${partner.sector ?? ""}`.toLowerCase().includes(query.toLowerCase()),
  );
  const selected = rows.find(({ partner }) => partner.id === selectedId) ?? rows[0] ?? null;
  const active = rows.filter(({ partner }) => partner.status === "active").length;
  const invoiceCount = rows.reduce((sum, row) => sum + row.invoices.length, 0);

  return (
    <div className="admin-dashboard min-h-[calc(100vh-68px)] p-3 sm:p-5">
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold sm:text-2xl">Content Dashboard</h1>
          <p className="mt-1 text-[11px] text-muted-foreground sm:text-xs">
            Create, manage and publish content for your stores, listings and campaigns.
          </p>
        </div>
        <Button asChild size="sm" className="rounded-[2px]">
          <Link to="/admin/marketing"><Sparkles /> <span className="hidden sm:inline">New Content</span></Link>
        </Button>
      </header>

      <section className="admin-workflow mt-4" aria-label="Operations workflow">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[repeat(5,minmax(0,1fr))]">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <div key={step.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center">
                <Link to={step.to} className="grid min-h-16 grid-cols-[38px_minmax(0,1fr)] items-center gap-3 rounded-[2px] border border-border bg-card p-3 transition-colors hover:border-primary/40 hover:bg-accent/40 xl:min-h-[92px]">
                  <span className="flex size-9 items-center justify-center rounded-full bg-admin-icon text-admin-icon-foreground"><Icon className="size-4" /></span>
                  <span className="min-w-0">
                    <strong className="block truncate text-[11px]">{step.number}. {step.label}</strong>
                    <span className="mt-2 block text-[9px] leading-4 text-muted-foreground">{step.note}</span>
                    <span className={cn("mt-1.5 inline-flex rounded-full px-2 py-0.5 text-[8px] font-semibold", step.status === "Ready" ? "bg-admin-ready text-admin-ready-foreground" : "bg-tier1-soft text-tier1")}>{step.status}</span>
                  </span>
                </Link>
                {index < steps.length - 1 ? <ArrowRight className="mx-2 hidden size-4 text-muted-foreground xl:block" /> : null}
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-4 grid min-w-0 gap-3 xl:grid-cols-[220px_minmax(0,1fr)_270px]">
        <aside className="admin-panel min-w-0 p-3">
          <h2 className="text-xs font-semibold">Partner / Store Selector</h2>
          <label className="mt-4 grid h-9 grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-[2px] border border-input bg-background px-2.5">
            <Search className="size-3.5 text-muted-foreground" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search accounts…" className="min-w-0 bg-transparent text-[11px] outline-none placeholder:text-muted-foreground" />
          </label>
          <div className="mt-3 space-y-1">
            <div className="flex items-center gap-2 rounded-[2px] bg-admin-selected px-3 py-2 text-[11px] font-semibold text-admin-selected-foreground">
              <Users className="size-4" /><span className="flex-1">All accounts</span><span>{rows.length}</span>
            </div>
            {filtered.map(({ partner }) => (
              <Button
                key={partner.id}
                type="button"
                variant="ghost"
                onClick={() => setSelectedId(partner.id)}
                className={cn("h-auto w-full justify-start rounded-[2px] px-3 py-2.5 text-left text-[11px]", selected?.partner.id === partner.id && "bg-accent")}
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary"><Store className="size-3" /></span>
                <span className="min-w-0 flex-1 truncate">{partner.name}</span>
                <span className="size-1.5 shrink-0 rounded-full bg-tier1" />
              </Button>
            ))}
            {filtered.length === 0 ? <p className="px-3 py-5 text-center text-[10px] text-muted-foreground">No matching accounts.</p> : null}
          </div>
        </aside>

        <section className="admin-panel min-w-0 p-3 sm:p-4">
          <div>
            <h2 className="text-sm font-semibold">Create New Content</h2>
            <p className="mt-0.5 text-[10px] text-muted-foreground">Use the KnL Engine to generate trusted sales content for every account.</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
            {modes.map((mode, index) => {
              const Icon = mode.icon;
              return (
                <Link key={mode.label} to={mode.to} className={cn("flex min-h-16 flex-col items-center justify-center gap-2 rounded-[2px] border text-[10px] font-medium transition-colors", index === 0 ? "border-primary bg-admin-selected text-admin-selected-foreground" : "border-border hover:border-primary/40 hover:bg-accent/40")}>
                  <Icon className="size-4" />{mode.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-4">
            <p className="text-[10px] font-semibold">Selected Account</p>
            <div className="mt-1.5 grid min-h-12 grid-cols-[36px_minmax(0,1fr)_auto] items-center gap-3 rounded-[2px] border border-border px-3">
              <span className="flex size-7 items-center justify-center rounded-[2px] bg-secondary text-[10px] font-bold">{initials(selected?.partner.name)}</span>
              <span className="min-w-0"><strong className="block truncate text-[11px]">{selected?.partner.name ?? "No account selected"}</strong><span className="block truncate text-[9px] text-muted-foreground">{selected?.partner.sector ?? "Partner account"} · {selected ? planOf(selected.partner.plan).name : "No plan"}</span></span>
              <span className="text-[9px] capitalize text-tier1">{selected?.partner.status ?? "—"}</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Metric label="Accounts" value={String(rows.length)} note={`${active} active`} />
            <Metric label="Invoices" value={String(invoiceCount)} note="all schedules" />
            <Metric label="Collected" value={selected ? formatMoney(selected.collected, selected.partner.currency) : "—"} note="selected account" />
            <Metric label="Outstanding" value={selected ? formatMoney(selected.due, selected.partner.currency) : "—"} note="selected account" />
          </div>

          <div className="mt-4 rounded-[2px] border border-border p-3">
            <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold">Generate Content</p>
                <p className="mt-1 text-[10px] leading-4 text-muted-foreground">Create professional product campaigns, flyers, videos and social posts using verified account and listing details.</p>
              </div>
              <Button asChild size="sm" className="rounded-[2px]"><Link to="/admin/marketing"><Sparkles /> Generate with AI</Link></Button>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              <QuickLink to="/admin/home-style-automation" label="Product automation" />
              <QuickLink to="/admin/channels" label="Connected channels" />
              <QuickLink to="/admin/affiliate-engine" label="Affiliate autopilot" />
              <QuickLink to="/admin/reviews" label="Review queue" />
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-[2px] border border-border">
            <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
              <h3 className="text-[11px] font-semibold">Recent Accounts</h3>
              <Link to="/admin/partners" className="text-[9px] font-semibold text-primary">View all →</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[590px] text-left text-[10px]">
                <thead className="bg-muted/60 text-[8px] uppercase text-muted-foreground"><tr><th className="px-3 py-2 font-medium">Account</th><th className="px-3 py-2 font-medium">Plan</th><th className="px-3 py-2 font-medium">Billing</th><th className="px-3 py-2 font-medium">Management</th><th className="px-3 py-2 font-medium">Status</th></tr></thead>
                <tbody className="divide-y divide-border">
                  {rows.slice(0, 5).map((row) => (
                    <tr key={row.partner.id} className="hover:bg-muted/30">
                      <td className="px-3 py-2"><Link to="/admin/partners/$slug" params={{ slug: row.partner.slug }} className="font-medium hover:text-primary">{row.partner.name}</Link></td>
                      <td className="px-3 py-2 text-muted-foreground">{planOf(row.partner.plan).name}</td>
                      <td className="tabular px-3 py-2 text-muted-foreground">{formatMoney(row.partner.plan_price, row.partner.currency)}/mo</td>
                      <td className="px-3 py-2 text-muted-foreground">{row.partner.management_mode === "knl_managed" ? "KnL managed" : "Self managed"}</td>
                      <td className="px-3 py-2"><span className="rounded-full bg-tier1-soft px-2 py-0.5 text-[8px] capitalize text-tier1">{row.partner.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <aside className="admin-panel min-w-0 p-3">
          <h2 className="text-xs font-semibold">Account Preview</h2>
          <div className="admin-preview mt-3 flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[2px] p-5 text-admin-preview-foreground">
            <div className="flex items-center justify-between text-[9px] uppercase tracking-[0.12em]"><span>KnL Partner</span><span>{selected?.partner.status ?? "—"}</span></div>
            <div className="py-8 text-center">
              <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-admin-preview-line bg-admin-preview-glass text-xl font-bold">{initials(selected?.partner.name)}</span>
              <p className="mt-4 text-xl font-semibold leading-tight">{selected?.partner.name ?? "Select an account"}</p>
              <p className="mt-2 text-[10px] text-admin-preview-muted">{selected?.partner.sector ?? "KnL business account"}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 border-t border-admin-preview-line pt-3 text-center text-[8px] uppercase"><span>Plan<br/><strong>{selected ? planOf(selected.partner.plan).name : "—"}</strong></span><span>Due<br/><strong>{selected ? formatMoney(selected.due, selected.partner.currency) : "—"}</strong></span><span>Mode<br/><strong>{selected?.partner.management_mode === "self_managed" ? "Self" : "KnL"}</strong></span></div>
          </div>

          <div className="mt-4 space-y-2.5 text-[10px]">
            <Detail icon={Building2} label="Account" value={selected?.partner.name ?? "—"} />
            <Detail icon={CircleDollarSign} label="Monthly plan" value={selected ? formatMoney(selected.partner.plan_price, selected.partner.currency) : "—"} />
            <Detail icon={BarChart3} label="Collected" value={selected ? formatMoney(selected.collected, selected.partner.currency) : "—"} />
            <Detail icon={Settings2} label="Management" value={selected?.partner.management_mode === "self_managed" ? "Self managed" : "KnL managed"} />
          </div>

          {selected ? (
            <Link to="/admin/partners/$slug" params={{ slug: selected.partner.slug }} className={cn(buttonVariants({ size: "sm" }), "mt-5 w-full rounded-[2px]")}>Open Account <ArrowRight /></Link>
          ) : (
            <Button size="sm" className="mt-5 w-full rounded-[2px]" disabled>Open Account</Button>
          )}
        </aside>
      </div>
    </div>
  );
}

function initials(name?: string) {
  if (!name) return "K";
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]?.toUpperCase() ?? "").join("");
}

function Metric({ label, value, note }: { label: string; value: string; note: string }) {
  return <div className="rounded-[2px] border border-border p-3"><p className="text-[8px] uppercase text-muted-foreground">{label}</p><p className="tabular mt-1.5 truncate text-sm font-semibold">{value}</p><p className="mt-1 text-[8px] text-muted-foreground">{note}</p></div>;
}

function QuickLink({ to, label }: { to: "/admin/home-style-automation" | "/admin/channels" | "/admin/affiliate-engine" | "/admin/reviews"; label: string }) {
  return <Link to={to} className="rounded-full border border-border bg-muted/40 px-2.5 py-1 text-[8px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">{label}</Link>;
}

function Detail({ icon: Icon, label, value }: { icon: typeof Store; label: string; value: string }) {
  return <div className="grid grid-cols-[18px_70px_minmax(0,1fr)] items-center gap-2"><Icon className="size-3.5 text-muted-foreground" /><span className="text-muted-foreground">{label}</span><strong className="truncate text-right font-medium">{value}</strong></div>;
}