"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  productName: string;
  images: ProductImage[];
}

export function ProductGallery({ productName, images }: ProductGalleryProps) {
  const ordered =
    images.length > 0
      ? [...images].sort((a, b) => {
          if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
          return a.sort_order - b.sort_order;
        })
      : [
          {
            id: "placeholder",
            product_id: "",
            image_url: "/images/product-placeholder.svg",
            storage_path: null,
            alt_text: productName,
            sort_order: 0,
            is_primary: true,
          },
        ];

  const [selectedIndex, setSelectedIndex] = useState(0);
  const current = ordered[selectedIndex] ?? ordered[0];

  return (
    <div className="space-y-4">
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-stone bg-sand">
        <Image
          src={current.image_url}
          alt={current.alt_text || productName}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {ordered.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
          {ordered.map((image, index) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setSelectedIndex(index)}
              className={cn(
                "relative aspect-square overflow-hidden rounded-xl border bg-sand transition-all",
                index === selectedIndex
                  ? "border-champagne ring-2 ring-champagne/40"
                  : "border-stone opacity-75 hover:opacity-100"
              )}
              aria-label={`View image ${index + 1} of ${productName}`}
            >
              <Image
                src={image.image_url}
                alt={image.alt_text || `${productName} view ${index + 1}`}
                fill
                sizes="100px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
