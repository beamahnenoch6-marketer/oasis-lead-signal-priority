import { createFileRoute } from "@tanstack/react-router";
import { listMarketDeals, listStorefronts } from "@/lib/market.functions";
import { listSupermarketProducts } from "@/lib/supermarket.functions";
import { MarketPage } from "@/components/market/market-page";
import { SITE_URL, canonical } from "@/lib/site";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KnL Mall — Shop Products & Book Services" },
      {
        name: "description",
        content:
          "Shop electronics, home appliances and fashion, or book services from independent sellers on KnL Mall. Browse storefronts and contact merchants directly.",
      },
      { property: "og:title", content: "KnL Mall — Shop Products & Book Services" },
      {
        property: "og:description",
        content:
          "Browse luminous creator storefronts selling products and bookable services. Request, book and buy directly from sellers.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "KnL Mall" },
      { property: "og:url", content: canonical("/") },
      { name: "impact-site-verification", content: "ec5bd281-72c7-457a-a625-d0297a83437e" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "index, follow, max-image-preview:large" },
    ],
    links: [{ rel: "canonical", href: canonical("/") }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              name: "KnL Mall",
              url: SITE_URL,
              potentialAction: {
                "@type": "SearchAction",
                target: `${SITE_URL}/?q={search_term_string}`,
                "query-input": "required name=search_term_string",
              },
            },
            {
              "@type": "Organization",
              name: "KnL Mall",
              url: SITE_URL,
              logo: `${SITE_URL}/favicon.png`,
            },
          ],
        }),
      },
    ],
  }),

  loader: async () => {
    try {
      const [stores, deals, shopProducts] = await Promise.all([
        listStorefronts(),
        listMarketDeals(),
        listSupermarketProducts(),
      ]);
      return { stores, deals, shopProducts };
    } catch {
      return { stores: [], deals: [], shopProducts: [] };
    }
  },
  errorComponent: () => (
    <div className="flex min-h-screen items-center justify-center celestial">
      <p className="text-sm opacity-70">The market is realigning. Refresh in a moment.</p>
    </div>
  ),
  component: HomePage,
});

function HomePage() {
  const { stores, deals, shopProducts } = Route.useLoaderData();
  return <MarketPage stores={stores} deals={deals} shopProducts={shopProducts} />;
}
