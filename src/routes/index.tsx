import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { SectionHeader } from "@/components/SectionHeader";
import { listStorefront, getPublicStats } from "@/lib/shop.functions";
import { FaqTeaser, ResellerTeaser, StatsStrip, StayUpdated, Testimonials, WeeklyOffers } from "@/components/HomeTrust";
import { duplicateNotes } from "@/lib/duplicate-products";

const storefrontQuery = queryOptions({ queryKey: ["storefront"], queryFn: () => listStorefront() });
import { StoreShell } from "@/components/StoreShell";
import { CategoryIcon, distinctCategoryIcons } from "@/components/CategoryIcon";
import { ProductCard, type StoreProduct } from "@/components/ProductCard";
import { HeroAnimation } from "@/components/HeroAnimation";
import { FeatureButtons } from "@/components/FeatureButtons";
import { productionUrlFor } from "@/lib/site-url";
import { catalogPriceRange, storeJsonLd } from "@/lib/seo";
import { useT } from "@/lib/i18n";
import { categoriesWithProducts } from "@/lib/category-count";
export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    // Server-render the real catalogue so names, prices and stock are in the first HTML.
    try {
      const data: any = await context.queryClient.ensureQueryData(storefrontQuery);
      return { priceRange: catalogPriceRange(data?.products ?? []) };
    } catch {
      /* fall back to client loading with skeletons */
      return { priceRange: null };
    }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: "RESELLIO — Your Digital Supply Partner" },
      {
        name: "description",
        content:
          "RESELLIO Digital Marketplace — Global Digital Wholesale & Reseller Marketplace for resellers, wholesale buyers and bulk customers. Shop with @Resellio_bot.",
      },
      { property: "og:title", content: "RESELLIO — Your Digital Supply Partner" },
      { property: "og:description", content: "Global Digital Wholesale & Reseller Marketplace — digital products for resellers, wholesale buyers and bulk customers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: productionUrlFor("/") },
    ],
    scripts: [{ type: "application/ld+json", children: JSON.stringify(storeJsonLd(loaderData?.priceRange ?? null)) }],
    links: [{ rel: "canonical", href: productionUrlFor("/") }],
  }),
  component: Landing,
});

/** Columns of the category grid: 2 on phones, 3 on tablets, 5 on desktops — mirrors the grid classes. */
function useGridCols() {
  const [cols, setCols] = useState(5);
  useEffect(() => {
    const read = () => setCols(window.innerWidth >= 1024 ? 5 : window.innerWidth >= 640 ? 3 : 2);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  return cols;
}

function Landing() {
  const t = useT();
  const fetchStore = useServerFn(listStorefront);
  const { data } = useQuery({ ...storefrontQuery, queryFn: () => fetchStore() });

  const products = (data?.products ?? []) as StoreProduct[];
  // Same definition as /store: categories holding at least one listed product.
  const categories = categoriesWithProducts((data?.categories ?? []) as any[], products as any[]);
  const catIcons = distinctCategoryIcons(categories.map((c: any) => String(c.name ?? "")));
  const fetchStats = useServerFn(getPublicStats);
  const { data: stats } = useQuery({ queryKey: ["public-stats"], queryFn: () => fetchStats(), staleTime: 300_000 });
  const notes = duplicateNotes(products as any[]);
  /* show only two lines of category cards; the rest stays behind "More" */
  const [showAllCats, setShowAllCats] = useState(false);
  const cols = useGridCols();
  const twoLines = cols * 2;
  const moreCats = categories.length > twoLines;
  const visibleCategories = moreCats && !showAllCats ? categories.slice(0, twoLines) : categories;

  return (
    <StoreShell>
      <div className="editorial">
      {/* Hero */}
      <section className="relative border-b hairline">
        <div className="mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 lg:pb-16 lg:pt-16">
          <HeroAnimation items={(data?.heroItems ?? []) as any} products={products} />
          <FeatureButtons />
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:pb-24">
          <SectionHeader
            index="02"
            label="Shop"
            title={t("Shop by category")}
            action={
              <Link to="/store" className="text-sm font-medium text-primary hover:underline">
                {t("All categories →")}
              </Link>
            }
          />
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border hairline sm:grid-cols-3 lg:grid-cols-5" style={{ background: "var(--hairline)" }}>
            {visibleCategories.map((c: any) => (
              <Link
                key={c.id}
                to="/store"
                search={{ c: c.name }}
                className="group flex min-h-[124px] flex-col justify-between bg-background p-4 transition-colors hover:bg-card"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-md border hairline text-muted-foreground transition-colors group-hover:border-primary/50 group-hover:text-primary">
                  <CategoryIcon name={c.name} src={c.image_url} icon={catIcons.get(String(c.name ?? ""))} className="h-5 w-5" />
                </span>
                <span>
                  <h3 className="text-sm font-semibold leading-snug">{c.name}</h3>
                  <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">{c.n} {t(c.n === 1 ? "product" : "products")}</p>
                </span>
              </Link>
            ))}
          </div>

          {moreCats && (
            <div className="mt-5 flex justify-start">
              <button
                type="button"
                onClick={() => setShowAllCats((v) => !v)}
                aria-expanded={showAllCats}
                className="inline-flex items-center gap-2 border-b hairline pb-1 text-sm font-medium text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
              >
                {showAllCats ? t("Show less") : t("More")}
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${showAllCats ? "rotate-180" : ""}`}
                  strokeWidth={1.75}
                />
              </button>
            </div>
          )}
        </section>
      )}

      {/* Featured */}
      {products.length > 0 && (
        <section className="border-y hairline bg-card/40">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
            <SectionHeader
              index="03"
              label="Featured"
              title={t("Featured Products")}
              action={
                <Link to="/store" className="text-sm font-medium text-primary hover:underline">
                  {t("View All →")}
                </Link>
              }
            />
            <div className="grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.slice(0, 12).map((p, i) => (
                <ProductCard key={p.id} product={p} priority={i < 4} variantNote={notes.get(p.id)} />
              ))}
            </div>
          </div>
        </section>
      )}

      {data ? (
        <StatsStrip products={products.length} categories={categories.length} delivered={stats?.delivered ?? null} />
      ) : null}
      {/* Real verified reviews only — none exist yet, so this stays hidden. */}
      <Testimonials reviews={[]} />
      <FaqTeaser />
      <ResellerTeaser />
      <StayUpdated />
      <WeeklyOffers products={products} />
      </div>
    </StoreShell>
  );
}
