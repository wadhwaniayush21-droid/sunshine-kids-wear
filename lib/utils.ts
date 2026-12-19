import { AVAILABILITY_STATUSES, SITE_CONFIG, type AvailabilityStatus } from "./constants";

/**
 * Combines conditional CSS class names cleanly without extra dependencies.
 */
export function cn(...classes: Array<string | undefined | null | false>): string {
  return classes.filter(Boolean).join(" ");
}

/**
 * Formats a price in Indian Rupees (INR).
 */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Generates a URL-friendly slug from a product name.
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Builds a wa.me WhatsApp enquiry link.
 * Always defaults to Ravi's number (primary enquiry contact).
 */
export function buildWhatsAppUrl(
  message: string,
  number: string = SITE_CONFIG.contacts.primary.whatsappNumber
): string {
  const cleanNumber = number.replace(/\D/g, "");
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

/**
 * Builds a product-specific WhatsApp enquiry message and URL.
 */
export function buildProductWhatsAppUrl(productName: string, productSlug: string): string {
  const baseUrl = SITE_CONFIG.siteUrl.replace(/\/$/, "");
  const productUrl = `${baseUrl}/products/${productSlug}`;
  const message = `Hello ${SITE_CONFIG.name}! I am interested in the ${productName}. Could you please share more details?\n${productUrl}`;
  return buildWhatsAppUrl(message);
}

/**
 * Returns the display metadata for a product availability status.
 */
export function getAvailabilityMeta(status: AvailabilityStatus) {
  return (
    AVAILABILITY_STATUSES.find((item) => item.value === status) ??
    AVAILABILITY_STATUSES[0]
  );
}

/**
 * Returns the primary image URL of a product, or a clean placeholder SVG.
 */
export function getPrimaryProductImage(
  images: Array<{ image_url: string; is_primary: boolean; sort_order: number }> | undefined
): string {
  if (!images || images.length === 0) {
    return "/images/product-placeholder.svg";
  }
  const primary = images.find((img) => img.is_primary);
  if (primary) return primary.image_url;
  const sorted = [...images].sort((a, b) => a.sort_order - b.sort_order);
  return sorted[0]?.image_url || "/images/product-placeholder.svg";
}

/**
 * Ensures image links are relative or valid http/https URLs.
 */
export function isSafeImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith("/")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
