import { useState } from "react";
import { createFileRoute, Link, Outlet, redirect, useRouterState } from "@tanstack/react-router";
import {

  BookOpen,
  Boxes,
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  CircleDollarSign,
  FileCheck2,
  Gauge,
  LayoutDashboard,
  Megaphone,
  Menu,
  RadioTower,
  Settings,
  ShoppingBag,
  Store,
  Users,
  WandSparkles,
  Webhook,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserMenu } from "@/components/oasis/user-menu";
import { NotificationBell } from "@/components/oasis/account-actions";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/auth" });
  },
  head: () => ({
    meta: [
      { title: "KnL admin console" },
      { name: "description", content: "Manage KnL clients, stores, content, payments and account requests." },
      { property: "og:title", content: "KnL admin console" },
      { property: "og:description", content: "Manage KnL clients, stores, content, payments and account requests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
  errorComponent: AdminError,
});

function AdminError({ error }: { error: unknown }) {
  const message = error instanceof Error ? error.message : "Something went wrong.";
  const unauthorized = /unauthor/i.test(message);
  return (
    <div className="mx-auto max-w-lg space-y-3 p-10">
      <p className="text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {unauthorized ? "Sign-in required" : "Error"}
      </p>
      <h1 className="text-lg font-semibold">
        {unauthorized ? "This console needs an admin session" : "Could not load this page"}
      </h1>
      <p className="text-xs text-muted-foreground">
        {unauthorized ? "Sign in with an admin account to continue." : message}
      </p>
      <div className="flex gap-2 pt-1">
        <Button asChild size="sm"><Link to="/auth">Sign in</Link></Button>
        <Button asChild size="sm" variant="outline"><Link to="/">Back to KnL Mall</Link></Button>
      </div>
    </div>
  );
}

type NavItem = { title: string; url: string; exact?: boolean };
type NavSection = { label: string; icon: typeof LayoutDashboard; items: NavItem[] };

// One sidebar entry per section; the pages inside a section appear as tabs at the top.
const navSections: NavSection[] = [
  { label: "Overview", icon: LayoutDashboard, items: [{ title: "Dashboard", url: "/admin", exact: true }] },
  { label: "Team", icon: Users, items: [{ title: "Team", url: "/admin/team" }] },
  { label: "HR agencies", icon: Users, items: [{ title: "HR agencies", url: "/admin/hr-agencies" }] },
  { label: "Calls", icon: RadioTower, items: [{ title: "Voice calls", url: "/admin/calls" }] },
  {
    label: "Clients",
    icon: Users,
    items: [
      { title: "All users", url: "/admin/users" },
      { title: "Requests", url: "/admin/requests" },
      { title: "Credits", url: "/admin/credits" },
      { title: "Pipeline", url: "/admin/pipeline" },
      { title: "Onboarding", url: "/admin/onboarding" },
      { title: "Plan subscribers", url: "/admin/partners" },
      { title: "Activations", url: "/admin/activations" },
      { title: "Seller applications", url: "/admin/sellers" },
    ],
  },
  {
    label: "Shop",
    icon: ShoppingBag,
    items: [
      { title: "Combos", url: "/admin/combos" },
      { title: "Services", url: "/admin/services" },
      { title: "Reviews", url: "/admin/reviews" },
    ],
  },
  {
    label: "Content",
    icon: Megaphone,
    items: [
      { title: "Marketing", url: "/admin/marketing" },
      { title: "Meta Ads", url: "/admin/ads" },
      { title: "Videos & reels", url: "/admin/videos" },
      { title: "Email marketing", url: "/admin/email" },
      { title: "Home & Style", url: "/admin/home-style-automation" },
      { title: "Store automation", url: "/admin/store-automation" },
      { title: "KNL Studio", url: "/studio" },
      { title: "Studio testers", url: "/admin/studio-testers" },
    ],
  },
  {
    label: "Affiliate",
    icon: CircleDollarSign,
    items: [
      { title: "Programs & earnings", url: "/admin/affiliate" },
      { title: "Autopilot", url: "/admin/affiliate-engine" },
    ],
  },
  {
    label: "Settings",
    icon: Settings,
    items: [
      { title: "Business", url: "/admin/business" },
      { title: "Payments", url: "/admin/payments" },
      { title: "AI & APIs", url: "/admin/ai" },
      { title: "Social channels", url: "/admin/channels" },
      { title: "Meta API", url: "/admin/meta" },
      { title: "Webhooks", url: "/admin/webhooks" },
      { title: "System", url: "/admin/system" },
    ],
  },
];

const isActive = (pathname: string, item: NavItem) =>
  item.exact ? pathname === item.url : pathname === item.url || pathname.startsWith(item.url + "/");

function AdminLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const activeSection =
    navSections.find((s) => s.items.some((i) => isActive(pathname, i))) ?? navSections[0]!;
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="admin-shell min-h-screen bg-background text-foreground">
      {mobileOpen ? (
        <Button
          type="button"
          variant="ghost"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 h-auto w-auto rounded-none bg-admin-overlay hover:bg-admin-overlay lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <aside
        className={cn(
          "admin-sidebar fixed inset-y-0 left-0 z-50 flex flex-col transition-[width,transform] duration-200",
          collapsed ? "lg:w-[76px]" : "lg:w-[230px]",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="grid h-[68px] grid-cols-[minmax(0,1fr)_auto] items-center border-b border-admin-sidebar-line px-4">
          <Link to="/admin" className="flex min-w-0 items-center gap-2.5" onClick={() => setMobileOpen(false)}>
            <span className="admin-mark flex size-8 shrink-0 items-center justify-center text-lg font-black">K</span>
            {!collapsed ? (
              <span className="min-w-0">
                <span className="block truncate text-xl font-semibold text-admin-sidebar-foreground">KnL</span>
                <span className="block text-[8px] uppercase tracking-[0.28em] text-admin-sidebar-muted">Admin</span>
              </span>
            ) : null}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close navigation"
            className="text-admin-sidebar-muted hover:bg-admin-sidebar-active hover:text-admin-sidebar-foreground lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <X />
          </Button>
        </div>

        <nav className="min-h-0 flex-1 overflow-y-auto px-2 py-4" aria-label="Admin navigation">
          <div className="space-y-0.5">
            {navSections.map((section) => {
              const active = section === activeSection;
              const Icon = section.icon;
              return (
                <Link
                  key={section.label}
                  to={section.items[0]!.url}
                  title={collapsed ? section.label : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex h-10 items-center gap-3 rounded-[2px] px-3 text-[12px] font-medium transition-colors",
                    active
                      ? "bg-admin-sidebar-active text-admin-sidebar-foreground"
                      : "text-admin-sidebar-muted hover:bg-admin-sidebar-hover hover:text-admin-sidebar-foreground",
                    collapsed && "justify-center px-0",
                  )}
                >
                  <Icon className="size-4 shrink-0" strokeWidth={1.8} />
                  {!collapsed ? (
                    <span className="flex min-w-0 flex-1 items-center justify-between">
                      <span className="truncate">{section.label}</span>
                      {section.items.length > 1 ? (
                        <span className="tabular text-[9px] text-admin-sidebar-muted">{section.items.length}</span>
                      ) : null}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="border-t border-admin-sidebar-line p-3">
          <Link
            to="/"
            className={cn(
              "flex items-center gap-3 rounded-[2px] border border-admin-sidebar-line p-3 text-admin-sidebar-foreground",
              collapsed && "justify-center p-2",
            )}
          >
            <Store className="size-5 shrink-0 text-admin-sidebar-brand" />
            {!collapsed ? (
              <span className="min-w-0">
                <span className="block truncate text-xs font-semibold">KnL Mall</span>
                <span className="block truncate text-[9px] text-admin-sidebar-muted">Digital marketplace</span>
              </span>
            ) : null}
          </Link>
          <Button
            variant="ghost"
            size="icon"
            aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
            className="mt-2 hidden w-full text-admin-sidebar-muted hover:bg-admin-sidebar-hover hover:text-admin-sidebar-foreground lg:flex"
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <ChevronRight /> : <ChevronLeft />}
          </Button>
        </div>
      </aside>

      <div className={cn("min-w-0 transition-[padding] duration-200", collapsed ? "lg:pl-[76px]" : "lg:pl-[230px]")}>
        <header className="admin-topbar sticky top-0 z-30 grid h-[68px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 sm:px-5">
          <Button variant="ghost" size="icon" aria-label="Open navigation" className="lg:hidden" onClick={() => setMobileOpen(true)}>
            <Menu />
          </Button>
          <div className="hidden min-w-0 items-center gap-3 lg:flex">
            <span className="text-[10px] text-muted-foreground">More business.</span>
            <span className="h-5 w-px bg-border" />
            <span className="text-[10px] text-muted-foreground">More opportunities.</span>
          </div>
          <div className="min-w-0 lg:hidden">
            <p className="truncate text-sm font-semibold">KnL Admin</p>
          </div>
          <div className="col-start-3 flex shrink-0 items-center gap-1 sm:gap-2">
            <NotificationBell />
            <UserMenu />
            <ChevronDown className="hidden size-3 text-muted-foreground sm:block" />
          </div>
        </header>
        {activeSection.items.length > 1 ? (
          <nav
            aria-label={`${activeSection.label} pages`}
            className="sticky top-[68px] z-20 flex gap-1 overflow-x-auto overscroll-x-contain border-b border-border bg-background px-3 sm:px-5"
          >
            <span className="flex shrink-0 items-center pr-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              {activeSection.label}
            </span>
            {activeSection.items.map((item) => (
              <Link
                key={item.url}
                to={item.url}
                className={cn(
                  "shrink-0 border-b-2 px-3 py-3 text-[12px] font-medium transition-colors",
                  isActive(pathname, item)
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {item.title}
              </Link>
            ))}
          </nav>
        ) : null}
        <main className="min-w-0"><Outlet /></main>
      </div>
    </div>
  );
}