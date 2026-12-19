import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { MessageCircle } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { CatalogueFilters } from "@/components/catalogue-filters";
import { ProductCard } from "@/components/product-card";
import { SITE_CONFIG } from "@/lib/constants";
import { getCategories, getPublishedProducts } from "@/lib/data/store";
import { buildWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Girls' Collection",
  description:
    "Explore Sunshine Kids Wear's complete girls' clothing catalogue — frocks, dresses, ethnic wear, party wear, casuals, nightwear, co-ord sets, western wear, and baby essentials.",
};

interface CollectionPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    age?: string;
    size?: string;
    sort?: string;
  }>;
}

async function CatalogueContent({ searchParams }: CollectionPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() || "";
  const categorySlug = params.category?.trim() || "";
  const ageGroup = params.age?.trim() || "";
  const size = params.size?.trim() || "";
  const sort =
    params.sort === "price_asc" || params.sort === "price_desc"
      ? params.sort
      : "newest";

  const [categories, products] = await Promise.all([
    getCategories(),
    getPublishedProducts({
      query,
      categorySlug,
      ageGroup,
      size,
      sort,
    }),
  ]);

  const activeCategory = categories.find((cat) => cat.slug === categorySlug);
  const hasFilters = Boolean(query || categorySlug || ageGroup || size);

  return (
    <>
      <section className="border-b border-stone/70 bg-gradient-to-b from-cream to-sand/50">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-champagne-dark uppercase">
            Sunshine Kids Wear
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-ink sm:text-5xl">
            {activeCategory ? activeCategory.name : "Girls' Collection"}
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-taupe sm:text-base">
            {activeCategory?.description ||
              "Mid-range to premium girls' clothing from newborn essentials up to 16–17 years. Enquire directly on WhatsApp for availability."}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <CatalogueFilters
          categories={categories}
          initialQuery={query}
          initialCategory={categorySlug}
          initialAgeGroup={ageGroup}
          initialSize={size}
          initialSort={sort}
        />

        <div className="mt-7 flex items-center justify-between border-b border-stone/70 pb-3 text-xs text-taupe">
          <span>
            {products.length} {products.length === 1 ? "product" : "products"}{" "}
            {hasFilters ? "matching your selection" : "available"}
          </span>
        </div>

        {products.length > 0 ? (
          <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-dashed border-stone bg-white/80 px-6 py-16 text-center">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              {hasFilters
                ? "No products match these filters"
                : "No products published yet"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-taupe">
              {hasFilters
                ? "Try clearing one or more filters, or message us on WhatsApp to check what is currently in store."
                : "New stock is added regularly from our private admin dashboard. Reach out on WhatsApp for current in-store styles."}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {hasFilters && (
                <Link
                  href="/collection"
                  className="rounded-full border border-stone bg-cream px-6 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-sand"
                >
                  View All Products
                </Link>
              )}
              <a
                href={buildWhatsAppUrl(
                  `Hello ${SITE_CONFIG.name}! I am looking for ${
                    activeCategory ? activeCategory.name : "girls' clothing"
                  }. Could you share available designs?`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#2B2623] px-6 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-[#3F3732]"
              >
                <MessageCircle className="h-4 w-4 text-[#A7D7B8]" />
                <span>Enquire on WhatsApp</span>
              </a>
            </div>
          </div>
        )}
      </section>
    </>
  );
}

function CatalogueSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="h-10 w-64 animate-pulse rounded bg-sand" />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-stone/60 bg-white">
            <div className="aspect-[4/5] animate-pulse bg-sand" />
            <div className="space-y-2 p-4">
              <div className="h-3 w-1/2 animate-pulse rounded bg-sand" />
              <div className="h-5 w-3/4 animate-pulse rounded bg-sand" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CollectionPage(props: CollectionPageProps) {
  return (
    <PublicShell>
      <Suspense fallback={<CatalogueSkeleton />}>
        <CatalogueContent searchParams={props.searchParams} />
      </Suspense>
    </PublicShell>
  );
}
