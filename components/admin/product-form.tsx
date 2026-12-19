"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { saveProductAction } from "@/app/admin/actions";
import {
  AGE_GROUPS,
  ALLOWED_IMAGE_TYPES,
  AVAILABILITY_STATUSES,
  COMMON_SIZES,
  MAX_IMAGE_SIZE_BYTES,
  STORAGE_BUCKET,
  type AvailabilityStatus,
} from "@/lib/constants";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Category, ProductWithDetails } from "@/lib/types";
import { cn, slugify } from "@/lib/utils";

interface ImageDraft {
  id?: string;
  image_url: string;
  storage_path: string | null;
  alt_text: string;
  is_primary: boolean;
}

interface ProductFormProps {
  categories: Category[];
  initialProduct?: ProductWithDetails | null;
}

export function ProductForm({ categories, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isEditing = Boolean(initialProduct);

  const [name, setName] = useState(initialProduct?.name ?? "");
  const [slug, setSlug] = useState(initialProduct?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initialProduct));
  const [description, setDescription] = useState(initialProduct?.description ?? "");
  const [categoryId, setCategoryId] = useState(
    initialProduct?.category_id ?? categories[0]?.id ?? ""
  );
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ""
  );
  const [originalPrice, setOriginalPrice] = useState(
    initialProduct?.original_price ? String(initialProduct.original_price) : ""
  );
  const [ageGroup, setAgeGroup] = useState<string>(
    initialProduct?.age_group ?? AGE_GROUPS[2]
  );
  const [sizes, setSizes] = useState<string[]>(initialProduct?.sizes ?? []);
  const [stockQuantity, setStockQuantity] = useState(
    initialProduct?.stock_quantity !== null &&
      initialProduct?.stock_quantity !== undefined
      ? String(initialProduct.stock_quantity)
      : ""
  );
  const [availabilityStatus, setAvailabilityStatus] =
    useState<AvailabilityStatus>(
      initialProduct?.availability_status ?? "available"
    );
  const [isFeatured, setIsFeatured] = useState(
    initialProduct?.is_featured ?? false
  );
  const [isNewArrival, setIsNewArrival] = useState(
    initialProduct?.is_new_arrival ?? true
  );
  const [isPublished, setIsPublished] = useState(
    initialProduct?.is_published ?? true
  );

  const [images, setImages] = useState<ImageDraft[]>(
    (initialProduct?.images ?? []).map((img) => ({
      id: img.id,
      image_url: img.image_url,
      storage_path: img.storage_path,
      alt_text: img.alt_text ?? "",
      is_primary: img.is_primary,
    }))
  );
  const [removedStoragePaths, setRemovedStoragePaths] = useState<string[]>([]);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  function handleNameChange(value: string) {
    setName(value);
    if (!slugEdited) {
      setSlug(slugify(value));
    }
  }

  function toggleSize(size: string) {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((item) => item !== size) : [...prev, size]
    );
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setError(null);
    setUploading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const uploadedDrafts: ImageDraft[] = [];

      for (const file of Array.from(fileList)) {
        if (
          !ALLOWED_IMAGE_TYPES.includes(
            file.type as (typeof ALLOWED_IMAGE_TYPES)[number]
          )
        ) {
          setError(
            `Skipped "${file.name}": only JPG, PNG, and WEBP images are allowed.`
          );
          continue;
        }

        if (file.size > MAX_IMAGE_SIZE_BYTES) {
          setError(
            `Skipped "${file.name}": file exceeds the 5 MB upload limit.`
          );
          continue;
        }

        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const safePrefix = slugify(name || "product") || "product";
        const uniqueName = `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 8)}.${ext}`;
        const storagePath = `products/${safePrefix}/${uniqueName}`;

        const { error: uploadError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .upload(storagePath, file, {
            contentType: file.type,
            cacheControl: "3600",
            upsert: false,
          });

        if (uploadError) {
          setError(`Upload failed for "${file.name}": ${uploadError.message}`);
          continue;
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);

        uploadedDrafts.push({
          image_url: publicUrl,
          storage_path: storagePath,
          alt_text: name || "Product photograph",
          is_primary: false,
        });
      }

      if (uploadedDrafts.length > 0) {
        setImages((prev) => {
          const combined = [...prev, ...uploadedDrafts];
          if (!combined.some((img) => img.is_primary)) {
            combined[0].is_primary = true;
          }
          return combined;
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while uploading images."
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  function setPrimaryImage(index: number) {
    setImages((prev) =>
      prev.map((img, i) => ({
        ...img,
        is_primary: i === index,
      }))
    );
  }

  function moveImage(index: number, direction: -1 | 1) {
    setImages((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  }

  function removeImage(index: number) {
    const removed = images[index];
    if (removed?.storage_path) {
      setRemovedStoragePaths((prev) => [...prev, removed.storage_path!]);
    }
    setImages((prev) => {
      const filtered = prev.filter((_, i) => i !== index);
      if (filtered.length > 0 && !filtered.some((img) => img.is_primary)) {
        filtered[0].is_primary = true;
      }
      return filtered;
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setFieldErrors({});
    setSaving(true);

    try {
      const result = await saveProductAction({
        id: initialProduct?.id,
        product: {
          name,
          slug,
          description,
          category_id: categoryId,
          price,
          original_price: originalPrice === "" ? null : originalPrice,
          age_group: ageGroup,
          sizes,
          stock_quantity: stockQuantity === "" ? null : stockQuantity,
          availability_status: availabilityStatus,
          is_featured: isFeatured,
          is_new_arrival: isNewArrival,
          is_published: isPublished,
        },
        images: images.map((img, index) => ({
          id: img.id,
          image_url: img.image_url,
          storage_path: img.storage_path,
          alt_text: img.alt_text || `${name} photo ${index + 1}`,
          sort_order: index,
          is_primary: img.is_primary,
        })),
        removedStoragePaths,
      });

      if (!result.success) {
        setError(result.error || "Could not save product.");
        setFieldErrors(result.fieldErrors ?? {});
        return;
      }

      setSuccessMsg(
        isEditing
          ? "Product updated successfully!"
          : "Product created successfully!"
      );
      setRemovedStoragePaths([]);
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An unexpected error occurred."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Header actions */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-taupe hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Products</span>
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-ink">
            {isEditing ? "Edit Product" : "Add New Product"}
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="rounded-full border border-stone bg-white px-5 py-2.5 text-xs font-medium text-ink hover:bg-sand"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-full bg-[#2B2623] px-6 py-2.5 text-xs font-medium text-cream transition-colors hover:bg-[#3F3732] disabled:opacity-50"
          >
            {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>
              {saving
                ? "Saving..."
                : isEditing
                  ? "Save Changes"
                  : "Publish / Save Product"}
            </span>
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-[#E4C2BE] bg-[#F5E6E4] px-5 py-3.5 text-sm text-[#83342E]">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="rounded-2xl border border-[#C9DEC9] bg-[#E8F1EB] px-5 py-3.5 text-sm text-[#2F5A3E]">
          {successMsg}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left main column */}
        <div className="space-y-6 lg:col-span-8">
          {/* Basic details */}
          <div className="rounded-3xl border border-stone bg-white p-6 sm:p-7">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Product Details
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="product-name"
                  className="block text-xs font-medium text-ink"
                >
                  Product Name *
                </label>
                <input
                  id="product-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Floral Tiered Party Frock"
                  className="mt-1.5 w-full rounded-xl border border-stone bg-cream/50 px-4 py-2.5 text-sm text-ink focus:border-champagne focus:bg-white focus:outline-none"
                />
                {fieldErrors.name && (
                  <p className="mt-1 text-xs text-[#83342E]">
                    {fieldErrors.name[0]}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="product-slug"
                  className="block text-xs font-medium text-ink"
                >
                  URL Slug *
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="hidden text-xs text-muted sm:inline">
                    /products/
                  </span>
                  <input
                    id="product-slug"
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => {
                      setSlugEdited(true);
                      setSlug(slugify(e.target.value));
                    }}
                    placeholder="floral-tiered-party-frock"
                    className="w-full rounded-xl border border-stone bg-cream/50 px-4 py-2.5 font-mono text-xs text-ink focus:border-champagne focus:bg-white focus:outline-none"
                  />
                </div>
                {fieldErrors.slug && (
                  <p className="mt-1 text-xs text-[#83342E]">
                    {fieldErrors.slug[0]}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="product-description"
                  className="block text-xs font-medium text-ink"
                >
                  Description *
                </label>
                <textarea
                  id="product-description"
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the fabric, fit, occasion, and styling details..."
                  className="mt-1.5 w-full rounded-xl border border-stone bg-cream/50 px-4 py-2.5 text-sm text-ink focus:border-champagne focus:bg-white focus:outline-none"
                />
                {fieldErrors.description && (
                  <p className="mt-1 text-xs text-[#83342E]">
                    {fieldErrors.description[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="product-category"
                  className="block text-xs font-medium text-ink"
                >
                  Category *
                </label>
                <select
                  id="product-category"
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-stone bg-cream/50 px-4 py-2.5 text-sm text-ink focus:border-champagne focus:bg-white focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.category_id && (
                  <p className="mt-1 text-xs text-[#83342E]">
                    {fieldErrors.category_id[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="product-age"
                  className="block text-xs font-medium text-ink"
                >
                  Age Group *
                </label>
                <select
                  id="product-age"
                  required
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-stone bg-cream/50 px-4 py-2.5 text-sm text-ink focus:border-champagne focus:bg-white focus:outline-none"
                >
                  {AGE_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Product Images */}
          <div className="rounded-3xl border border-stone bg-white p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-semibold text-ink">
                  Product Photographs
                </h2>
                <p className="mt-0.5 text-xs text-taupe">
                  Upload JPG, PNG, or WEBP (max 5 MB each). Reorder photos and
                  star the primary display image.
                </p>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-cream px-4 py-2 text-xs font-medium text-ink transition-colors hover:bg-sand disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                <span>{uploading ? "Uploading..." : "Upload Photos"}</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {images.length === 0 ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-5 flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone bg-cream/60 px-6 py-12 text-center transition-colors hover:border-champagne hover:bg-sand/50"
              >
                <ImagePlus className="h-8 w-8 text-muted" />
                <p className="mt-3 text-sm font-medium text-ink">
                  Click to upload product photos
                </p>
                <p className="mt-1 text-xs text-muted">
                  You can select multiple photos at once
                </p>
              </button>
            ) : (
              <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {images.map((image, index) => (
                  <div
                    key={`${image.image_url}-${index}`}
                    className={cn(
                      "group overflow-hidden rounded-2xl border bg-cream",
                      image.is_primary
                        ? "border-champagne ring-2 ring-champagne/30"
                        : "border-stone"
                    )}
                  >
                    <div className="relative aspect-[4/5] w-full bg-sand">
                      <Image
                        src={image.image_url}
                        alt={image.alt_text || `Photo ${index + 1}`}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                      {image.is_primary && (
                        <span className="absolute top-2 left-2 rounded-full bg-[#2B2623] px-2 py-0.5 text-[10px] font-medium text-cream">
                          Primary
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-1 border-t border-stone bg-white p-1.5">
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => moveImage(index, -1)}
                          disabled={index === 0}
                          className="rounded p-1 text-taupe hover:bg-sand disabled:opacity-30"
                          title="Move left"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImage(index, 1)}
                          disabled={index === images.length - 1}
                          className="rounded p-1 text-taupe hover:bg-sand disabled:opacity-30"
                          title="Move right"
                        >
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => setPrimaryImage(index)}
                          className={cn(
                            "rounded p-1 hover:bg-sand",
                            image.is_primary
                              ? "text-champagne-dark"
                              : "text-muted"
                          )}
                          title="Set as primary image"
                        >
                          <Star
                            className="h-3.5 w-3.5"
                            fill={image.is_primary ? "currentColor" : "none"}
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="rounded p-1 text-taupe hover:bg-[#FAF0EE] hover:text-[#83342E]"
                          title="Remove image"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sizes */}
          <div className="rounded-3xl border border-stone bg-white p-6 sm:p-7">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Available Sizes *
            </h2>
            <p className="mt-0.5 text-xs text-taupe">
              Select all sizes currently available for this outfit.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {COMMON_SIZES.map((size) => {
                const selected = sizes.includes(size);
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => toggleSize(size)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                      selected
                        ? "border-[#2B2623] bg-[#2B2623] text-cream"
                        : "border-stone bg-cream text-taupe hover:border-champagne hover:text-ink"
                    )}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
            {fieldErrors.sizes && (
              <p className="mt-2 text-xs text-[#83342E]">
                {fieldErrors.sizes[0]}
              </p>
            )}
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-6 lg:col-span-4">
          {/* Pricing */}
          <div className="rounded-3xl border border-stone bg-white p-6">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Pricing (INR)
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="product-price"
                  className="block text-xs font-medium text-ink"
                >
                  Selling Price (₹) *
                </label>
                <input
                  id="product-price"
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="1499"
                  className="mt-1.5 w-full rounded-xl border border-stone bg-cream/50 px-4 py-2.5 text-sm text-ink focus:border-champagne focus:bg-white focus:outline-none"
                />
                {fieldErrors.price && (
                  <p className="mt-1 text-xs text-[#83342E]">
                    {fieldErrors.price[0]}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="product-original-price"
                  className="block text-xs font-medium text-ink"
                >
                  Original Price / MRP (₹, optional)
                </label>
                <input
                  id="product-original-price"
                  type="number"
                  min="1"
                  step="1"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="1899"
                  className="mt-1.5 w-full rounded-xl border border-stone bg-cream/50 px-4 py-2.5 text-sm text-ink focus:border-champagne focus:bg-white focus:outline-none"
                />
                {fieldErrors.original_price && (
                  <p className="mt-1 text-xs text-[#83342E]">
                    {fieldErrors.original_price[0]}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Inventory */}
          <div className="rounded-3xl border border-stone bg-white p-6">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Inventory &amp; Status
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="availability-status"
                  className="block text-xs font-medium text-ink"
                >
                  Availability Status *
                </label>
                <select
                  id="availability-status"
                  value={availabilityStatus}
                  onChange={(e) =>
                    setAvailabilityStatus(e.target.value as AvailabilityStatus)
                  }
                  className="mt-1.5 w-full rounded-xl border border-stone bg-cream/50 px-4 py-2.5 text-sm text-ink focus:border-champagne focus:bg-white focus:outline-none"
                >
                  {AVAILABILITY_STATUSES.map((status) => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="stock-quantity"
                  className="block text-xs font-medium text-ink"
                >
                  Stock Quantity (optional)
                </label>
                <input
                  id="stock-quantity"
                  type="number"
                  min="0"
                  step="1"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  placeholder="Leave blank if not tracked"
                  className="mt-1.5 w-full rounded-xl border border-stone bg-cream/50 px-4 py-2.5 text-sm text-ink focus:border-champagne focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Visibility toggles */}
          <div className="rounded-3xl border border-stone bg-white p-6">
            <h2 className="font-serif text-xl font-semibold text-ink">
              Visibility &amp; Placement
            </h2>

            <div className="mt-4 space-y-3.5">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-stone/70 bg-cream/60 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-ink">
                    Publish on Website
                  </p>
                  <p className="text-[11px] text-taupe">
                    Visible in the public catalogue
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-4 w-4 accent-[#2B2623]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-stone/70 bg-cream/60 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-ink">
                    New Arrival
                  </p>
                  <p className="text-[11px] text-taupe">
                    Highlights product on homepage
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={isNewArrival}
                  onChange={(e) => setIsNewArrival(e.target.checked)}
                  className="h-4 w-4 accent-[#2B2623]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-stone/70 bg-cream/60 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-ink">
                    Featured Product
                  </p>
                  <p className="text-[11px] text-taupe">
                    Shown in Featured section
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-[#2B2623]"
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
