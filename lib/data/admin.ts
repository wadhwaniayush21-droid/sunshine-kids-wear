import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Category, DashboardStats, ProductImage, ProductWithDetails } from "@/lib/types";

interface RawAdminProductRow {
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

function normalizeRow(row: RawAdminProductRow): ProductWithDetails {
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

export async function getAdminCategories(): Promise<Category[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, image_url, sort_order")
    .order("sort_order", { ascending: true });

  if (error || !data) {
    return [];
  }

  return data;
}

export async function getAdminProducts(): Promise<ProductWithDetails[]> {
  const supabase = await createSupabaseServerClient();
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
    .order("created_at", { ascending: false });

  if (error || !data) {
    return [];
  }

  return (data as unknown as RawAdminProductRow[]).map(normalizeRow);
}

export async function getAdminProductById(id: string): Promise<ProductWithDetails | null> {
  const supabase = await createSupabaseServerClient();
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
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return normalizeRow(data as unknown as RawAdminProductRow);
}

export async function getAdminDashboardStats(): Promise<DashboardStats> {
  const [products, categories] = await Promise.all([
    getAdminProducts(),
    getAdminCategories(),
  ]);

  const counts = new Map<string, number>();
  for (const cat of categories) {
    counts.set(cat.id, 0);
  }

  let publishedProducts = 0;
  let draftProducts = 0;
  let outOfStockProducts = 0;

  for (const product of products) {
    if (product.is_published) {
      publishedProducts += 1;
    } else {
      draftProducts += 1;
    }

    if (
      product.availability_status === "sold_out" ||
      product.stock_quantity === 0
    ) {
      outOfStockProducts += 1;
    }

    counts.set(product.category_id, (counts.get(product.category_id) ?? 0) + 1);
  }

  return {
    totalProducts: products.length,
    publishedProducts,
    draftProducts,
    outOfStockProducts,
    categoryCounts: categories.map((cat) => ({
      categoryId: cat.id,
      categoryName: cat.name,
      categorySlug: cat.slug,
      count: counts.get(cat.id) ?? 0,
    })),
  };
}
