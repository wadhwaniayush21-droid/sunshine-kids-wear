import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminCategories } from "@/lib/data/admin";
import { requireAdmin } from "@/lib/supabase/admin-auth";

export const metadata: Metadata = {
  title: "Add New Product",
  robots: { index: false, follow: false },
};

async function NewProductContent() {
  const admin = await requireAdmin();
  const categories = await getAdminCategories();

  return (
    <AdminShell adminEmail={admin.email}>
      <ProductForm categories={categories} />
    </AdminShell>
  );
}

export default function NewProductPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F3ED] text-sm text-taupe">
          Loading product form...
        </div>
      }
    >
      <NewProductContent />
    </Suspense>
  );
}
