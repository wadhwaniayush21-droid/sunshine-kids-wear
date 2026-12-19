import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  Package,
  PlusCircle,
} from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminDashboardStats } from "@/lib/data/admin";
import { requireAdmin } from "@/lib/supabase/admin-auth";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

async function DashboardContent() {
  const admin = await requireAdmin();
  const stats = await getAdminDashboardStats();

  const statCards = [
    {
      label: "Total Products",
      value: stats.totalProducts,
      icon: Package,
      tone: "bg-white text-ink border-stone",
    },
    {
      label: "Published",
      value: stats.publishedProducts,
      icon: Eye,
      tone: "bg-[#E8F1EB]/70 text-[#2F5A3E] border-[#C9DEC9]",
    },
    {
      label: "Draft / Hidden",
      value: stats.draftProducts,
      icon: EyeOff,
      tone: "bg-[#F3ECE2] text-ink border-stone",
    },
    {
      label: "Out of Stock",
      value: stats.outOfStockProducts,
      icon: AlertTriangle,
      tone: "bg-[#F5E6E4]/80 text-[#83342E] border-[#E4C2BE]",
    },
  ];

  return (
    <AdminShell adminEmail={admin.email}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-champagne-dark uppercase">
            Store Overview
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink sm:text-4xl">
            Welcome back, {admin.displayName}
          </h1>
          <p className="mt-1 text-sm text-taupe">
            Manage your Sunshine Kids Wear catalogue, photos, and stock status.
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

      {/* Summary KPI Cards */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className={`rounded-3xl border p-6 ${card.tone}`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium opacity-80">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 opacity-75" />
              </div>
              <p className="mt-3 font-serif text-4xl font-semibold">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Products by category */}
      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-stone bg-white p-6 sm:p-7 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-ink">
              Products by Category
            </h2>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-medium text-champagne-dark hover:underline"
            >
              <span>Manage all</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {stats.categoryCounts.map((item) => (
              <div
                key={item.categoryId}
                className="flex items-center justify-between rounded-2xl border border-stone/70 bg-cream/60 px-4 py-3.5"
              >
                <span className="text-sm font-medium text-ink">
                  {item.categoryName}
                </span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-champagne-dark border border-stone">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-col gap-4 rounded-3xl border border-stone bg-[#F3ECE2] p-6 sm:p-7 lg:col-span-4">
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Quick Actions
          </h2>
          <Link
            href="/admin/products/new"
            className="flex items-center justify-between rounded-2xl bg-[#2B2623] px-5 py-4 text-sm font-medium text-cream transition-colors hover:bg-[#3F3732]"
          >
            <span>Upload New Stock</span>
            <PlusCircle className="h-4 w-4" />
          </Link>
          <Link
            href="/admin/products"
            className="flex items-center justify-between rounded-2xl border border-stone bg-white px-5 py-4 text-sm font-medium text-ink transition-colors hover:bg-cream"
          >
            <span>Manage Products &amp; Stock</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/collection"
            target="_blank"
            className="flex items-center justify-between rounded-2xl border border-stone bg-cream px-5 py-4 text-sm font-medium text-ink transition-colors hover:bg-white"
          >
            <span>Preview Public Catalogue</span>
            <Eye className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </AdminShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F3ED] text-sm text-taupe">
          Loading dashboard...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
