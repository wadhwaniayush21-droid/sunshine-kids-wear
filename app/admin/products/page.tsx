import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PlusCircle } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { AdminProductsTable } from "@/components/admin/admin-products-table";
import { getAdminCategories, getAdminProducts } from "@/lib/data/admin";
import { requireAdmin } from "@/lib/supabase/admin-auth";

export const metadata: Metadata = {
  title: "Manage Products",
  robots: { index: false, follow: false },
};

async function ProductsListContent() {
  const admin = await requireAdmin();
  const [products, categories] = await Promise.all([
    getAdminProducts(),
    getAdminCategories(),
  ]);

  return (
    <AdminShell adminEmail={admin.email}>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-champagne-dark uppercase">
            Catalogue Management
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">
            Products ({products.length})
          </h1>
          <p className="mt-1 text-sm text-taupe">
            Add, edit, publish, hide, or mark products as sold out instantly.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex w-fit items-center gap-2 rounded-full bg-[#2B2623] px-6 py-3 text-xs font-medium text-cream transition-colors hover:bg-[#3F3732]"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Add New Product</span>
        </Link>
      </div>

      <AdminProductsTable products={products} categories={categories} />
    </AdminShell>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F3ED] text-sm text-taupe">
          Loading products...
        </div>
      }
    >
      <ProductsListContent />
    </Suspense>
  );
}
