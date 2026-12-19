"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Search,
  Trash2,
} from "lucide-react";
import {
  deleteProductAction,
  quickUpdateProductStatusAction,
} from "@/app/admin/actions";
import type { Category, ProductWithDetails } from "@/lib/types";
import {
  cn,
  formatPrice,
  getAvailabilityMeta,
  getPrimaryProductImage,
} from "@/lib/utils";

interface AdminProductsTableProps {
  products: ProductWithDetails[];
  categories: Category[];
}

export function AdminProductsTable({
  products,
  categories,
}: AdminProductsTableProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = products.filter((product) => {
    if (
      query.trim() &&
      !product.name.toLowerCase().includes(query.trim().toLowerCase())
    ) {
      return false;
    }
    if (categoryFilter && product.category_id !== categoryFilter) {
      return false;
    }
    if (statusFilter === "published" && !product.is_published) return false;
    if (statusFilter === "draft" && product.is_published) return false;
    if (
      statusFilter === "sold_out" &&
      product.availability_status !== "sold_out"
    ) {
      return false;
    }
    return true;
  });

  function handleTogglePublish(product: ProductWithDetails) {
    setFeedback(null);
    startTransition(async () => {
      const res = await quickUpdateProductStatusAction(product.id, {
        is_published: !product.is_published,
      });
      if (!res.success) {
        setFeedback(res.error || "Could not update publish status.");
      } else {
        router.refresh();
      }
    });
  }

  function handleToggleSoldOut(product: ProductWithDetails) {
    setFeedback(null);
    const nextStatus =
      product.availability_status === "sold_out" ? "available" : "sold_out";
    startTransition(async () => {
      const res = await quickUpdateProductStatusAction(product.id, {
        availability_status: nextStatus,
      });
      if (!res.success) {
        setFeedback(res.error || "Could not update availability status.");
      } else {
        router.refresh();
      }
    });
  }

  function handleDelete(product: ProductWithDetails) {
    const confirmed = window.confirm(
      `Delete "${product.name}" permanently? This also removes its uploaded images.`
    );
    if (!confirmed) return;

    setFeedback(null);
    startTransition(async () => {
      const res = await deleteProductAction(product.id);
      if (!res.success) {
        setFeedback(res.error || "Could not delete product.");
      } else {
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div className="rounded-2xl border border-[#E4C2BE] bg-[#F5E6E4] px-4 py-3 text-xs text-[#83342E]">
          {feedback}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-stone bg-white p-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full rounded-full border border-stone bg-cream/60 py-2 pr-4 pl-9 text-xs text-ink focus:border-champagne focus:bg-white focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-full border border-stone bg-cream/60 px-4 py-2 text-xs text-ink focus:border-champagne focus:outline-none"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border border-stone bg-cream/60 px-4 py-2 text-xs text-ink focus:border-champagne focus:outline-none"
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft / Hidden</option>
          <option value="sold_out">Sold Out</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-3xl border border-stone bg-white">
        {filtered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-serif text-xl font-semibold text-ink">
              No products found
            </p>
            <p className="mt-1 text-xs text-taupe">
              {products.length === 0
                ? "Add your first product to start building your online catalogue."
                : "Try adjusting your search or filter selections."}
            </p>
            {products.length === 0 && (
              <Link
                href="/admin/products/new"
                className="mt-5 inline-flex rounded-full bg-[#2B2623] px-5 py-2.5 text-xs font-medium text-cream hover:bg-[#3F3732]"
              >
                Add First Product
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-stone bg-cream/80 text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5">Visibility</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone/60">
                {filtered.map((product) => {
                  const availability = getAvailabilityMeta(
                    product.availability_status
                  );
                  const img = getPrimaryProductImage(product.images);
                  const isSoldOut = product.availability_status === "sold_out";

                  return (
                    <tr
                      key={product.id}
                      className={cn(
                        "transition-colors hover:bg-cream/50",
                        isPending && "opacity-70"
                      )}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg border border-stone bg-sand">
                            <Image
                              src={img}
                              alt={product.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <p className="font-medium text-ink">
                              {product.name}
                            </p>
                            <p className="mt-0.5 text-[11px] text-muted">
                              {product.age_group}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-taupe">
                        {product.category?.name || "—"}
                      </td>

                      <td className="px-4 py-3.5 font-semibold text-ink">
                        {formatPrice(product.price)}
                      </td>

                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggleSoldOut(product)}
                          disabled={isPending}
                          className={cn(
                            "rounded-full border px-2.5 py-1 text-[10px] font-medium transition-opacity hover:opacity-80",
                            availability.badgeClass
                          )}
                          title={
                            isSoldOut
                              ? "Click to mark Available"
                              : "Click to mark Sold Out"
                          }
                        >
                          {availability.label}
                        </button>
                        {product.stock_quantity !== null && (
                          <p className="mt-1 text-[10px] text-muted">
                            Qty: {product.stock_quantity}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(product)}
                          disabled={isPending}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-medium transition-colors",
                            product.is_published
                              ? "border-[#C9DEC9] bg-[#E8F1EB] text-[#2F5A3E]"
                              : "border-stone bg-sand text-taupe"
                          )}
                        >
                          {product.is_published ? (
                            <>
                              <Eye className="h-3 w-3" />
                              <span>Published</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-3 w-3" />
                              <span>Hidden</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          {product.is_published && (
                            <Link
                              href={`/products/${product.slug}`}
                              target="_blank"
                              className="rounded-lg p-2 text-taupe hover:bg-sand hover:text-ink"
                              title="View live product page"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          )}
                          <Link
                            href={`/admin/products/${product.id}/edit`}
                            className="rounded-lg p-2 text-taupe hover:bg-sand hover:text-ink"
                            title="Edit product"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            disabled={isPending}
                            className="rounded-lg p-2 text-taupe hover:bg-[#FAF0EE] hover:text-[#83342E]"
                            title="Delete product"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
