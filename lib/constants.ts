export const SITE_CONFIG = {
  name: "Sunshine Kids Wear",
  tagline: "For Exclusive Children Wear",
  description:
    "Curated mid-range to premium girls' clothing boutique in Ulhasnagar, Maharashtra — from newborn essentials to stylish wear for ages up to 16–17 years.",
  address: {
    line1: "Shop No. 64, Japani Bazar",
    line2: "Near Avtar Gali, Opposite Roopam Collection",
    city: "Ulhasnagar – 2",
    state: "Maharashtra",
    country: "India",
    full: "Shop No. 64, Japani Bazar, Near Avtar Gali, Opposite Roopam Collection, Ulhasnagar – 2, Maharashtra, India",
  },
  contacts: {
    primary: {
      name: "Ravi",
      role: "Primary WhatsApp & Product Enquiries",
      phone: "9970351876",
      displayPhone: "+91 99703 51876",
      whatsappNumber: "919970351876",
    },
    alternative: {
      name: "Vicky",
      role: "Alternative Store Contact",
      phone: "8793818893",
      displayPhone: "+91 87938 18893",
      whatsappNumber: "918793818893",
    },
  },
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  /**
   * Configure verified Google Maps links via environment variables once exact
   * shop pin location is confirmed. Empty string shows an unconfigured notice.
   */
  googleMapsUrl: process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL || "",
  googleMapsEmbedUrl: process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL || "",
} as const;

export interface StaticCategoryDef {
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  imageUrl: string;
  accentBg: string;
}

/**
 * Exact 8 approved categories for Sunshine Kids Wear.
 * Used as seed reference and graceful fallback before Supabase is configured.
 */
export const STORE_CATEGORIES: StaticCategoryDef[] = [
  {
    name: "Frocks & Dresses",
    slug: "frocks-and-dresses",
    description: "Graceful everyday frocks and occasion-ready silhouettes for every age.",
    sortOrder: 1,
    imageUrl: "/images/categories/frocks-and-dresses.svg",
    accentBg: "#F6ECE4",
  },
  {
    name: "Casual Wear",
    slug: "casual-wear",
    description: "Soft, breathable tops, tees, and relaxed daily outfits made to move.",
    sortOrder: 2,
    imageUrl: "/images/categories/casual-wear.svg",
    accentBg: "#EFECE6",
  },
  {
    name: "Ethnic Wear",
    slug: "ethnic-wear",
    description: "Festive kurtas, lehengas, and traditional ensembles crafted for celebrations.",
    sortOrder: 3,
    imageUrl: "/images/categories/ethnic-wear.svg",
    accentBg: "#F7EAE6",
  },
  {
    name: "Party Wear",
    slug: "party-wear",
    description: "Statement gowns and shimmering dresses for birthdays and special evenings.",
    sortOrder: 4,
    imageUrl: "/images/categories/party-wear.svg",
    accentBg: "#F1EBF0",
  },
  {
    name: "Nightwear",
    slug: "nightwear",
    description: "Gentle cotton pyjama sets and cozy sleepwear for restful nights.",
    sortOrder: 5,
    imageUrl: "/images/categories/nightwear.svg",
    accentBg: "#EBF0F2",
  },
  {
    name: "Co-ord Sets",
    slug: "co-ord-sets",
    description: "Effortlessly paired two-piece sets styled for modern everyday charm.",
    sortOrder: 6,
    imageUrl: "/images/categories/co-ord-sets.svg",
    accentBg: "#F4EDE3",
  },
  {
    name: "Western Wear",
    slug: "western-wear",
    description: "Chic contemporary styles, jumpsuits, and trend-forward outfits for girls.",
    sortOrder: 7,
    imageUrl: "/images/categories/western-wear.svg",
    accentBg: "#ECEAE7",
  },
  {
    name: "Baby Collection",
    slug: "baby-collection",
    description: "Delicate newborn to infant essentials designed with extra-soft care.",
    sortOrder: 8,
    imageUrl: "/images/categories/baby-collection.svg",
    accentBg: "#F5EEE9",
  },
];

export const AGE_GROUPS = [
  "Newborn (0–6 Months)",
  "Infant (6–12 Months)",
  "Toddler (1–3 Years)",
  "Little Girls (4–6 Years)",
  "Kids (7–10 Years)",
  "Pre-Teen (11–13 Years)",
  "Teen (14–17 Years)",
] as const;

export const COMMON_SIZES = [
  "NB",
  "0-3M",
  "3-6M",
  "6-12M",
  "1-2Y",
  "2-3Y",
  "3-4Y",
  "4-5Y",
  "5-6Y",
  "6-7Y",
  "7-8Y",
  "8-9Y",
  "9-10Y",
  "10-11Y",
  "11-12Y",
  "12-13Y",
  "13-14Y",
  "14-15Y",
  "15-16Y",
  "16-17Y",
] as const;

export const AVAILABILITY_STATUSES = [
  { value: "available", label: "Available", badgeClass: "bg-[#E8F1EB] text-[#2F5A3E] border-[#C9DEC9]" },
  { value: "low_stock", label: "Limited Stock", badgeClass: "bg-[#FAF0DC] text-[#7D5A1C] border-[#E8D2A2]" },
  { value: "sold_out", label: "Sold Out", badgeClass: "bg-[#F5E6E4] text-[#83342E] border-[#E4C2BE]" },
  { value: "discontinued", label: "Discontinued", badgeClass: "bg-[#EFECE8] text-[#5F5751] border-[#DBD4CC]" },
] as const;

export type AvailabilityStatus = (typeof AVAILABILITY_STATUSES)[number]["value"];

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const STORAGE_BUCKET = "product-images";
