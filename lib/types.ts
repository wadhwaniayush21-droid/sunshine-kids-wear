import type { AvailabilityStatus } from "./constants";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  created_at?: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  storage_path: string | null;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  category_id: string;
  price: number;
  original_price: number | null;
  age_group: string;
  sizes: string[];
  stock_quantity: number | null;
  availability_status: AvailabilityStatus;
  is_featured: boolean;
  is_new_arrival: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductWithDetails extends Product {
  category: Pick<Category, "id" | "name" | "slug"> | null;
  images: ProductImage[];
}

export interface CatalogueFilters {
  query?: string;
  categorySlug?: string;
  ageGroup?: string;
  size?: string;
  sort?: "newest" | "price_asc" | "price_desc";
  featured?: boolean;
  newArrival?: boolean;
}

export interface DashboardStats {
  totalProducts: number;
  publishedProducts: number;
  draftProducts: number;
  outOfStockProducts: number;
  categoryCounts: {
    categoryId: string;
    categoryName: string;
    categorySlug: string;
    count: number;
  }[];
}
