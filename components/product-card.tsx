import Image from "next/image";
import Link from "next/link";
import type { ProductWithDetails } from "@/lib/types";
import {
  cn,
  formatPrice,
  getAvailabilityMeta,
  getPrimaryProductImage,
} from "@/lib/utils";

interface ProductCardProps {
  product: ProductWithDetails;
}

export function ProductCard({ product }: ProductCardProps) {
  const imageUrl = getPrimaryProductImage(product.images);
  const availability = getAvailabilityMeta(product.availability_status);
  const isSoldOut = product.availability_status === "sold_out";
  const hasDiscount =
    product.original_price !== null && product.original_price > product.price;

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone/80 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-champagne/60 hover:shadow-md hover:shadow-[#2B2623]/5"
    >
      {/* Image container */}
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-sand">
        <Image
          src={imageUrl}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className={cn(
            "object-cover transition-transform duration-500 group-hover:scale-105",
            isSoldOut && "opacity-75"
          )}
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {product.is_new_arrival && !isSoldOut && (
            <span className="rounded-full bg-[#2B2623] px-2.5 py-0.5 text-[10px] font-medium tracking-[0.1em] text-cream uppercase">
              New
            </span>
          )}
          {isSoldOut && (
            <span className="rounded-full border border-[#E4C2BE] bg-[#F5E6E4]/95 px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.08em] text-[#83342E] uppercase">
              Sold Out
            </span>
          )}
        </div>

        {!isSoldOut && product.availability_status === "low_stock" && (
          <div className="absolute top-3 right-3">
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 text-[10px] font-medium",
                availability.badgeClass
              )}
            >
              {availability.label}
            </span>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.08em] text-muted uppercase">
          <span className="truncate">
            {product.category?.name || "Girls' Collection"}
          </span>
        </div>

        <h3 className="mt-1.5 line-clamp-2 font-serif text-lg leading-snug font-semibold text-ink transition-colors group-hover:text-champagne-dark">
          {product.name}
        </h3>

        <p className="mt-1 text-xs text-taupe">{product.age_group}</p>

        <div className="mt-auto flex items-baseline justify-between gap-2 pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-semibold text-ink">
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-xs text-muted line-through">
                {formatPrice(product.original_price!)}
              </span>
            )}
          </div>

          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium",
              availability.badgeClass
            )}
          >
            {availability.label}
          </span>
        </div>
      </div>
    </Link>
  );
}
