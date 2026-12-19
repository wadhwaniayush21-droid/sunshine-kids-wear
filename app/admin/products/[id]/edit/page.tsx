import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { ProductForm } from "@/components/admin/product-form";
import { getAdminCategories, getAdminProductById } from "@/lib/data/admin";
import { requireAdmin } from "@/lib/supabase/admin-auth";

export const metadata: Metadata = {
  title: "Edit Product",
  robots: { index: false, follow: false },
};

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

async function EditProductContent({ params }: EditProductPageProps) {
  const admin = await requireAdmin();
  const { id } = await params;

  const [categories, product] = await Promise.all([
    getAdminCategories(),
    getAdminProductById(id),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <AdminShell adminEmail={admin.email}>
      <ProductForm categories={categories} initialProduct={product} />
    </AdminShell>
  );
}

export default function EditProductPage(props: EditProductPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F3ED] text-sm text-taupe">
          Loading product details...
        </div>
      }
    >
      <EditProductContent params={props.params} />
    </Suspense>
  );
}
