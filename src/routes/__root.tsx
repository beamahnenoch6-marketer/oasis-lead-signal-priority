import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { StoreCartProvider } from '@/components/market/store-cart';
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { Toaster } from "@/components/ui/sonner";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/oasis/app-sidebar";
import { ThemeToggle } from "@/components/oasis/theme-toggle";
import { UserMenu } from "@/components/oasis/user-menu";
import { supabase } from "@/integrations/supabase/client";
import { OsShell } from "@/components/business/os-shell";


import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "KnL Engine — Lead Intelligence & Automation Engine" },
      {
        name: "description",
        content: "Real-time B2B lead scoring, tiered routing and speed-to-lead telemetry.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Figtree:wght@400;500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Outfit:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap",
      },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('oasis-theme')==='dark'){document.documentElement.classList.add('dark')}}catch(e){}",
          }}
        />
      </head>
      <body>
        {children}
        <Toaster position="bottom-right" />
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();
  // Keep chrome aligned with the mounted page, not the pending destination.
  const pathname = useRouterState({ select: (s) => s.matches.at(-1)?.pathname ?? s.location.pathname });

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      router.invalidate();
      if (event !== "SIGNED_OUT") queryClient.invalidateQueries();
    });
    return () => sub.subscription.unsubscribe();
  }, [router, queryClient]);

  // The public capture page, KnL marketing site, auth screens, admin console
  // and shared waitlist landing ship their own chrome.
  if (
    pathname === "/" ||
    pathname.startsWith("/capture") ||
    pathname.startsWith("/admin") ||
    pathname === "/os" ||
    pathname === "/hr" || pathname === "/hr-login" ||
    pathname.startsWith("/studio") ||
    pathname.startsWith("/knl") ||
    pathname.startsWith("/market") ||
    pathname === "/supermarket" ||
    pathname.startsWith("/supermarket/") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/wholesale") ||
    pathname.startsWith("/privacy") ||
    pathname.startsWith("/terms") ||
    pathname.startsWith("/data-deletion") ||
    pathname.startsWith("/track") ||
    pathname === "/waitlist" ||
    pathname === "/business-os" ||
    pathname === "/reels" ||
    pathname === "/team" ||
    pathname.startsWith("/l/") ||
    pathname.startsWith("/f/") || pathname.startsWith("/shortlist/")
  ) {
    return (
      <QueryClientProvider client={queryClient}>
        <StoreCartProvider><Outlet /></StoreCartProvider>
      </QueryClientProvider>
    );
  }

  // Business OS tools never mount legacy chrome, even while roles are loading.
  if (["/store", "/account", "/billing"].includes(pathname)) {
    return (
      <QueryClientProvider client={queryClient}>
        <OsShell><Outlet /></OsShell>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <EngineChrome>
      <SidebarProvider>
        <div className="flex min-h-screen w-full bg-background text-foreground">
          <AppSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 grid h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-border bg-background/85 px-2 backdrop-blur sm:gap-3 sm:px-4">
              <SidebarTrigger />
              <span className="min-w-0 truncate text-sm font-medium">Revenue operations</span>
              <div className="flex shrink-0 items-center gap-1 sm:gap-3">
                <span className="tabular hidden text-[11px] text-muted-foreground md:inline">
                  last sync 12s ago
                </span>
                <ThemeToggle />
                <UserMenu />
              </div>
            </header>
            <main className="min-w-0 flex-1">
              {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
              <Outlet />
            </main>
          </div>
        </div>
      </SidebarProvider>
      </EngineChrome>
    </QueryClientProvider>
  );
}

// Partners never see the old engine chrome: every page renders inside the
// Business OS shell. Admins keep the engine sidebar. (Display only — data
// access is enforced server-side/RLS.)
function EngineChrome({ children }: { children: ReactNode }) {
  const { data: isAdmin, isLoading } = useQuery({
    queryKey: ["chrome-is-admin"],
    staleTime: 5 * 60_000,
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return false;
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
      return (data ?? []).some((r: { role: string }) => r.role === "admin");
    },
  });
  if (isLoading) return null;
  if (isAdmin) return <>{children}</>;
  return <OsShell><Outlet /></OsShell>;
}
