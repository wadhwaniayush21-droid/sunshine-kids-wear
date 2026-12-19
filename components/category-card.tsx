import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/lib/types";

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  const imgSrc = category.image_url || `/images/categories/${category.slug}.svg`;

  return (
    <Link
      href={`/collection?category=${category.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone/80 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-champagne/60 hover:shadow-md hover:shadow-[#2B2623]/5"
    >
      <div className="relative aspect-[5/6] w-full overflow-hidden bg-sand">
        <Image
          src={imgSrc}
          alt={category.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-serif text-xl font-semibold text-ink transition-colors group-hover:text-champagne-dark">
            {category.name}
          </h3>
          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-champagne-dark" />
        </div>
        {category.description && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-taupe">
            {category.description}
          </p>
        )}
      </div>
    </Link>
  );
}
