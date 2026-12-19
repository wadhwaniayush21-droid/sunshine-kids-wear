import { STORE_CATEGORIES } from "@/lib/constants";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import type { CatalogueFilters, Category, ProductImage, ProductWithDetails } from "@/lib/types";

function getFallbackCategories(): Category[] {
  return STORE_CATEGORIES.map((cat) => ({
    id: `fallback-${cat.slug}`,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    image_url: cat.imageUrl,
    sort_order: cat.sortOrder,
  }));
}

interface RawProductRow {
  id: string;
  name: string;
  slug: string;
  description: string;
  category_id: string;
  price: number | string;
  original_price: number | string | null;
  age_group: string;
  sizes: string[] | null;
  stock_quantity: number | null;
  availability_status: ProductWithDetails["availability_status"];
  is_featured: boolean;
  is_new_arrival: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  categories?: { id: string; name: string; slug: string } | { id: string; name: string; slug: string }[] | null;
  product_images?: ProductImage[] | null;
}

function normalizeProductRow(row: RawProductRow): ProductWithDetails {
  const categoryObj = Array.isArray(row.categories)
    ? row.categories[0] ?? null
    : row.categories ?? null;

  const images = [...(row.product_images ?? [])].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
    return a.sort_order - b.sort_order;
  });

  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
    category_id: row.category_id,
    price: Number(row.price),
    original_price: row.original_price !== null ? Number(row.original_price) : null,
    age_group: row.age_group,
    sizes: row.sizes ?? [],
    stock_quantity: row.stock_quantity,
    availability_status: row.availability_status,
    is_featured: row.is_featured,
    is_new_arrival: row.is_new_arrival,
    is_published: row.is_published,
    created_at: row.created_at,
    updated_at: row.updated_at,
    category: categoryObj,
    images,
  };
}

/**
 * Fetches the 8 store categories from Supabase, or returns the approved static
 * category definitions if Supabase environment variables are not yet configured.
 */
export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) {
    return getFallbackCategories();
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("categories")
      .select("id, name, slug, description, image_url, sort_order")
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) {
      return getFallbackCategories();
    }

    return data;
  } catch {
    return getFallbackCategories();
  }
}

/**
 * Fetches a single category by slug.
 */
export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const categories = await getCategories();
  return categories.find((cat) => cat.slug === slug) ?? null;
}

/**
 * Fetches published products with optional search, category, age group, size, and sorting.
 */
export async function getPublishedProducts(
  filters: CatalogueFilters = {}
): Promise<ProductWithDetails[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  try {
    const supabase = createSupabasePublicClient();

    let categoryIdFilter: string | null = null;
    if (filters.categorySlug) {
      const { data: cat } = await supabase
        .from("categories")
        .select("id")
        .eq("slug", filters.categorySlug)
        .maybeSingle();

      if (!cat) {
        return [];
      }
      categoryIdFilter = cat.id;
    }

    let query = supabase
      .from("products")
      .select(
        `
        id,
        name,
        slug,
        description,
        category_id,
        price,
        original_price,
        age_group,
        sizes,
        stock_quantity,
        availability_status,
        is_featured,
        is_new_arrival,
        is_published,
        created_at,
        updated_at,
        categories ( id, name, slug ),
        product_images ( id, product_id, image_url, storage_path, alt_text, sort_order, is_primary )
      `
      )
      .eq("is_published", true);

    if (categoryIdFilter) {
      query = query.eq("category_id", categoryIdFilter);
    }

    if (filters.ageGroup) {
      query = query.eq("age_group", filters.ageGroup);
    }

    if (filters.size) {
      query = query.contains("sizes", [filters.size]);
    }

    if (filters.featured) {
      query = query.eq("is_featured", true);
    }

    if (filters.newArrival) {
      query = query.eq("is_new_arrival", true);
    }

    if (filters.query && filters.query.trim().length > 0) {
      const term = filters.query.trim().replace(/[%_,()]/g, "");
      if (term) {
        query = query.or(`name.ilike.%${term}%,description.ilike.%${term}%`);
      }
    }

    if (filters.sort === "price_asc") {
      query = query.order("price", { ascending: true });
    } else if (filters.sort === "price_desc") {
      query = query.order("price", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    const { data, error } = await query;
    if (error || !data) {
      return [];
    }

    return (data as unknown as RawProductRow[]).map(normalizeProductRow);
  } catch {
    return [];
  }
}

/**
 * Fetches featured published products for the homepage.
 */
export async function getFeaturedProducts(limit = 4): Promise<ProductWithDetails[]> {
  const products = await getPublishedProducts({ featured: true, sort: "newest" });
  return products.slice(0, limit);
}

/**
 * Fetches new arrival published products for the homepage.
 */
export async function getNewArrivalProducts(limit = 4): Promise<ProductWithDetails[]> {
  const products = await getPublishedProducts({ newArrival: true, sort: "newest" });
  return products.slice(0, limit);
}

/**
 * Fetches a single published product by slug, including category and ordered images.
 */
export async function getPublishedProductBySlug(
  slug: string
): Promise<ProductWithDetails | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        id,
        name,
        slug,
        description,
        category_id,
        price,
        original_price,
        age_group,
        sizes,
        stock_quantity,
        availability_status,
        is_featured,
        is_new_arrival,
        is_published,
        created_at,
        updated_at,
        categories ( id, name, slug ),
        product_images ( id, product_id, image_url, storage_path, alt_text, sort_order, is_primary )
      `
      )
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return normalizeProductRow(data as unknown as RawProductRow);
  } catch {
    return null;
  }
}

/**
 * Returns distinct available sizes across all published products for catalogue filters.
 */
export async function getRelatedProducts(
  categoryId: string,
  excludeProductId: string,
  limit = 4
): Promise<ProductWithDetails[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  try {
    const supabase = createSupabasePublicClient();
    const { data, error } = await supabase
      .from("products")
      .select(
        `
        id,
        name,
        slug,
        description,
        category_id,
        price,
        original_price,
        age_group,
        sizes,
        stock_quantity,
        availability_status,
        is_featured,
        is_new_arrival,
        is_published,
        created_at,
        updated_at,
        categories ( id, name, slug ),
        product_images ( id, product_id, image_url, storage_path, alt_text, sort_order, is_primary )
      `
      )
      .eq("is_published", true)
      .eq("category_id", categoryId)
      .neq("id", excludeProductId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error || !data) {
      return [];
    }

    return (data as unknown as RawProductRow[]).map(normalizeProductRow);
  } catch {
    return [];
  }
}
