import type { Metadata } from "next";
import { Suspense } from "react";
import { PublicShell } from "@/components/public-shell";
import { CategoryCard } from "@/components/category-card";
import { getCategories } from "@/lib/data/store";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Browse all eight curated girls' clothing categories at Sunshine Kids Wear, Ulhasnagar.",
};

async function CategoriesList() {
  const categories = await getCategories();

  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
      {categories.map((category) => (
        <CategoryCard key={category.slug} category={category} />
      ))}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <PublicShell>
      <section className="border-b border-stone/70 bg-gradient-to-b from-cream to-sand/50">
        <div className="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-champagne-dark uppercase">
            Girls&apos; Collection
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-ink sm:text-5xl">
            Shop by Category
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-taupe sm:text-base">
            From gentle newborn pieces to stylish party and ethnic wear for ages
            up to 16–17 years.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-[5/6] animate-pulse rounded-2xl bg-sand" />
              ))}
            </div>
          }
        >
          <CategoriesList />
        </Suspense>
      </section>
    </PublicShell>
  );
}
