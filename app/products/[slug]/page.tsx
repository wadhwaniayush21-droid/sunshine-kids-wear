import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, MessageCircle, Phone } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { ProductGallery } from "@/components/product-gallery";
import { ProductCard } from "@/components/product-card";
import { SITE_CONFIG } from "@/lib/constants";
import {
  getPublishedProductBySlug,
  getRelatedProducts,
} from "@/lib/data/store";
import {
  buildProductWhatsAppUrl,
  cn,
  formatPrice,
  getAvailabilityMeta,
  getPrimaryProductImage,
} from "@/lib/utils";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  return {
    title: product.name,
    description: product.description.slice(0, 155),
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 155),
      images: [getPrimaryProductImage(product.images)],
    },
  };
}

async function ProductDetails({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getPublishedProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product.category_id, product.id, 4);
  const availability = getAvailabilityMeta(product.availability_status);
  const isSoldOut = product.availability_status === "sold_out";
  const hasDiscount =
    product.original_price !== null && product.original_price > product.price;
  const whatsappUrl = buildProductWhatsAppUrl(product.name, product.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-8 flex flex-wrap items-center gap-2 text-xs text-muted"
      >
        <Link
          href="/collection"
          className="inline-flex items-center gap-1 text-taupe transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Collection</span>
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link
              href={`/collection?category=${product.category.slug}`}
              className="text-taupe transition-colors hover:text-ink"
            >
              {product.category.name}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="text-ink">{product.name}</span>
      </nav>

      {/* Main layout */}
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
        {/* Left: Gallery */}
        <div className="lg:col-span-6">
          <ProductGallery productName={product.name} images={product.images} />
        </div>

        {/* Right: Info */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            {product.category && (
              <Link
                href={`/collection?category=${product.category.slug}`}
                className="text-[11px] font-semibold tracking-[0.18em] text-champagne-dark uppercase hover:underline"
              >
                {product.category.name}
              </Link>
            )}
            <span
              className={cn(
                "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
                availability.badgeClass
              )}
            >
              {availability.label}
            </span>
            {product.is_new_arrival && !isSoldOut && (
              <span className="rounded-full bg-[#2B2623] px-2.5 py-0.5 text-[10px] font-medium tracking-[0.1em] text-cream uppercase">
                New Arrival
              </span>
            )}
          </div>

          <h1 className="mt-3 font-serif text-3xl leading-tight font-semibold text-ink sm:text-4xl">
            {product.name}
          </h1>

          {/* Price */}
          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-ink">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-lg text-muted line-through">
                {formatPrice(product.original_price!)}
              </span>
            )}
          </div>

          {/* Description */}
          <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-taupe sm:text-base">
            {product.description}
          </p>

          {/* Attributes */}
          <div className="mt-8 space-y-5 border-t border-stone pt-6">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
                Age Group
              </p>
              <p className="mt-1.5 text-sm font-medium text-ink">
                {product.age_group}
              </p>
            </div>

            {product.sizes && product.sizes.length > 0 && (
              <div>
                <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
                  Available Sizes
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <span
                      key={size}
                      className="rounded-full border border-stone bg-white px-3.5 py-1.5 text-xs font-medium text-ink"
                    >
                      {size}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="mt-8 space-y-3 rounded-2xl border border-stone bg-white p-6">
            <p className="text-xs leading-relaxed text-taupe">
              {isSoldOut
                ? "This item is currently marked as sold out. Message us on WhatsApp to check if similar designs or restocks are available."
                : "Interested in this piece? Message our store directly on WhatsApp to check live stock and reserve your visit."}
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#2E6B47] px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-[#25593A]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>
                  Enquire on WhatsApp ({SITE_CONFIG.contacts.primary.name})
                </span>
              </a>

              <a
                href={`tel:+91${SITE_CONFIG.contacts.primary.phone}`}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-stone bg-cream px-5 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-sand"
              >
                <Phone className="h-4 w-4 text-champagne-dark" />
                <span>Call Store</span>
              </a>
            </div>
            <p className="text-[11px] text-muted">
              Note: Clicking WhatsApp opens a chat enquiry and does not place an
              automated order or reserve stock automatically.
            </p>
          </div>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-20 border-t border-stone pt-14">
          <h2 className="font-serif text-3xl font-semibold text-ink">
            More from {product.category?.name || "This Collection"}
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductPage(props: ProductPageProps) {
  return (
    <PublicShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
            <div className="grid gap-10 lg:grid-cols-2">
              <div className="aspect-[4/5] animate-pulse rounded-3xl bg-sand" />
              <div className="space-y-4">
                <div className="h-8 w-2/3 animate-pulse rounded bg-sand" />
                <div className="h-10 w-1/3 animate-pulse rounded bg-sand" />
                <div className="h-28 w-full animate-pulse rounded bg-sand" />
              </div>
            </div>
          </div>
        }
      >
        <ProductDetails params={props.params} />
      </Suspense>
    </PublicShell>
  );
}
