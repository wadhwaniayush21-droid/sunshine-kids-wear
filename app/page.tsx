import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, MapPin, MessageCircle, Phone, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { CategoryCard } from "@/components/category-card";
import { ProductCard } from "@/components/product-card";
import { SITE_CONFIG } from "@/lib/constants";
import {
  getCategories,
  getFeaturedProducts,
  getNewArrivalProducts,
} from "@/lib/data/store";
import { buildWhatsAppUrl } from "@/lib/utils";

async function CategoriesGrid() {
  const categories = await getCategories();
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {categories.map((category) => (
        <CategoryCard key={category.slug} category={category} />
      ))}
    </div>
  );
}

async function NewArrivalsSection() {
  const products = await getNewArrivalProducts(4);

  if (products.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-stone bg-white/70 px-6 py-14 text-center">
        <p className="font-serif text-2xl font-medium text-ink">
          New Arrivals Coming Soon
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-taupe">
          Our latest girls&apos; wear catalogue is being updated. Reach out on
          WhatsApp to check current in-store arrivals at our Ulhasnagar boutique.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <a
            href={buildWhatsAppUrl(
              `Hello ${SITE_CONFIG.name}! Could you please share your latest new arrivals?`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#2B2623] px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-[#3F3732]"
          >
            <MessageCircle className="h-4 w-4 text-[#A7D7B8]" />
            <span>Ask on WhatsApp</span>
          </a>
          <Link
            href="/categories"
            className="inline-flex items-center gap-2 rounded-full border border-stone bg-cream px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-sand"
          >
            <span>Browse Categories</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

async function FeaturedProductsSection() {
  const products = await getFeaturedProducts(4);

  if (products.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-stone bg-cream px-6 py-12 text-center">
        <p className="font-serif text-xl font-medium text-ink">
          Featured Picks Will Appear Here
        </p>
        <p className="mx-auto mt-2 max-w-md text-sm text-taupe">
          Once products are published and marked as featured in the admin
          dashboard, they will display automatically in this section.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}

function GridSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-stone/60 bg-white"
        >
          <div className="aspect-[4/5] animate-pulse bg-sand" />
          <div className="space-y-2 p-4">
            <div className="h-3 w-1/2 animate-pulse rounded bg-sand" />
            <div className="h-5 w-3/4 animate-pulse rounded bg-sand" />
            <div className="h-4 w-1/3 animate-pulse rounded bg-sand" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const primaryWhatsAppUrl = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.name}! I would like to enquire about your girls' collection.`
  );

  return (
    <PublicShell>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-stone/70 bg-gradient-to-b from-[#FAF7F2] via-[#F7F1E8] to-[#F3ECE2]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-white/80 px-3.5 py-1.5 text-[11px] font-medium tracking-[0.16em] text-champagne-dark uppercase">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{SITE_CONFIG.tagline}</span>
            </div>

            <h1 className="mt-6 font-serif text-4xl leading-[1.08] font-semibold tracking-[-0.01em] text-ink sm:text-5xl lg:text-6xl">
              Timeless Girls&apos; Wear,{" "}
              <span className="italic text-champagne-dark">
                Curated for Every Moment
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-taupe sm:text-lg">
              Discover mid-range and premium girls&apos; clothing in Ulhasnagar —
              thoughtfully chosen styles from newborn essentials through ages
              16–17 years.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/collection"
                className="inline-flex items-center gap-2 rounded-full bg-[#2B2623] px-7 py-3.5 text-sm font-medium tracking-[0.03em] text-cream transition-all hover:bg-[#3F3732]"
              >
                <span>Explore Girls&apos; Collection</span>
                <ArrowRight className="h-4 w-4" />
              </Link>

              <a
                href={primaryWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-white px-7 py-3.5 text-sm font-medium tracking-[0.03em] text-ink transition-all hover:border-champagne hover:bg-sand"
              >
                <MessageCircle className="h-4 w-4 text-[#2E6B47]" />
                <span>WhatsApp Enquiry</span>
              </a>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-stone pt-6 text-xs tracking-[0.08em] text-taupe uppercase">
              <span>Newborn to 16–17 Years</span>
              <span>Mid-Range &amp; Premium</span>
              <span>Girls&apos; Exclusive Boutique</span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md overflow-hidden rounded-[2rem] border border-stone bg-white p-2.5 shadow-xl shadow-[#2B2623]/6">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.5rem] bg-sand">
                <Image
                  src="/images/hero-boutique.svg"
                  alt="Sunshine Kids Wear boutique illustration — replaceable editorial placeholder"
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 40vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Eight Categories Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-champagne-dark uppercase">
              Shop by Style
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
              Explore Our Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-champagne-dark"
          >
            <span>View all 8 categories</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10">
          <Suspense fallback={<GridSkeleton />}>
            <CategoriesGrid />
          </Suspense>
        </div>
      </section>

      {/* New Arrivals Section */}
      <section className="border-y border-stone/70 bg-white/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-champagne-dark uppercase">
                Fresh In Boutique
              </p>
              <h2 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/collection?sort=newest"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-champagne-dark"
            >
              <span>Browse full collection</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10">
            <Suspense fallback={<GridSkeleton />}>
              <NewArrivalsSection />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.2em] text-champagne-dark uppercase">
              Curated Selection
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
              Featured Products
            </h2>
          </div>
          <Link
            href="/collection"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink transition-colors hover:text-champagne-dark"
          >
            <span>See all styles</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10">
          <Suspense fallback={<GridSkeleton />}>
            <FeaturedProductsSection />
          </Suspense>
        </div>
      </section>

      {/* Subtle Boys' Collection Coming Soon Banner */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-stone bg-[#F3ECE2] px-7 py-9 sm:flex-row sm:items-center sm:px-10">
          <div>
            <span className="inline-block rounded-full border border-champagne/40 bg-cream px-3 py-1 text-[10px] font-semibold tracking-[0.18em] text-champagne-dark uppercase">
              Future Launch
            </span>
            <h3 className="mt-3 font-serif text-2xl font-semibold text-ink sm:text-3xl">
              Boys&apos; Collection — Coming Soon
            </h3>
            <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-taupe">
              Currently, Sunshine Kids Wear specializes exclusively in girls&apos;
              clothing from newborn to 16–17 years. We plan to introduce a boys&apos;
              collection in a future update.
            </p>
          </div>
          <Link
            href="/collection"
            className="shrink-0 rounded-full border border-ink/20 bg-cream px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-white"
          >
            Shop Girls&apos; Wear Now
          </Link>
        </div>
      </section>

      {/* About & Visit Store Section */}
      <section className="border-t border-stone/80 bg-white/70">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-8 lg:py-22">
          {/* About */}
          <div className="flex flex-col justify-center">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-champagne-dark uppercase">
              About Our Store
            </p>
            <h2 className="mt-2 font-serif text-3xl font-semibold text-ink sm:text-4xl">
              Welcome to {SITE_CONFIG.name}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-taupe sm:text-base">
              Located in the heart of Japani Bazar, Ulhasnagar – 2, Sunshine
              Kids Wear brings together fashionable silhouettes, dependable
              quality, and a calm boutique shopping experience for families.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-taupe sm:text-base">
              Whether you are looking for gentle baby essentials, comfortable
              daily wear, festive ethnic ensembles, or special occasion dresses,
              our catalogue helps you browse styles and enquire directly with us
              on WhatsApp.
            </p>
            <div className="mt-7">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-stone bg-cream px-6 py-3 text-sm font-medium text-ink transition-colors hover:border-champagne hover:bg-sand"
              >
                <span>Read More About Us</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Visit card */}
          <div className="rounded-3xl border border-stone bg-cream p-7 sm:p-9">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-champagne-dark uppercase">
              Visit Our Boutique
            </p>
            <h3 className="mt-2 font-serif text-2xl font-semibold text-ink">
              Store Location &amp; Enquiries
            </h3>

            <div className="mt-5 flex items-start gap-3 text-sm leading-relaxed text-taupe">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-champagne-dark" />
              <p>
                <strong className="font-semibold text-ink">
                  {SITE_CONFIG.address.line1}
                </strong>
                <br />
                {SITE_CONFIG.address.line2}
                <br />
                {SITE_CONFIG.address.city}, {SITE_CONFIG.address.state},{" "}
                {SITE_CONFIG.address.country}
              </p>
            </div>

            <div className="mt-6 grid gap-4 border-t border-stone pt-6 sm:grid-cols-2">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
                  Primary — {SITE_CONFIG.contacts.primary.name}
                </p>
                <a
                  href={`tel:+91${SITE_CONFIG.contacts.primary.phone}`}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-champagne-dark"
                >
                  <Phone className="h-4 w-4 text-champagne-dark" />
                  <span>{SITE_CONFIG.contacts.primary.displayPhone}</span>
                </a>
                <a
                  href={primaryWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex w-fit items-center gap-1.5 rounded-full bg-[#2E6B47] px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#25593A]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>

              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
                  Alternative — {SITE_CONFIG.contacts.alternative.name}
                </p>
                <a
                  href={`tel:+91${SITE_CONFIG.contacts.alternative.phone}`}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-champagne-dark"
                >
                  <Phone className="h-4 w-4 text-champagne-dark" />
                  <span>{SITE_CONFIG.contacts.alternative.displayPhone}</span>
                </a>
                <a
                  href={buildWhatsAppUrl(
                    `Hello ${SITE_CONFIG.name}! I would like to reach out regarding your store.`,
                    SITE_CONFIG.contacts.alternative.whatsappNumber
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex w-fit items-center gap-1.5 rounded-full border border-stone bg-white px-4 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-sand"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#2E6B47]" />
                  <span>WhatsApp Vicky</span>
                </a>
              </div>
            </div>

            <div className="mt-6 pt-2">
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-champagne-dark hover:underline"
              >
                <span>View contact page &amp; directions</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
