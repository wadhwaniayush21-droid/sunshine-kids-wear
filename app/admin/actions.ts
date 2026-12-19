"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { STORAGE_BUCKET, type AvailabilityStatus } from "@/lib/constants";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { adminLoginSchema, productImageInputSchema, productSchema } from "@/lib/validation";
import { z } from "zod";

export interface ActionResult<T = unknown> {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
  data?: T;
}

const imagesArraySchema = z.array(productImageInputSchema).max(12);

async function ensureAdminOrError() {
  if (!isSupabaseConfigured()) {
    return {
      error:
        "Supabase is not configured yet. Please add your credentials to .env.local first.",
    } as const;
  }

  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return {
      error: "Unauthorized. Please sign in with the authorized admin account.",
    } as const;
  }

  const supabase = await createSupabaseServerClient();
  return { admin, supabase } as const;
}

function revalidateStorefront(slug?: string) {
  revalidatePath("/");
  revalidatePath("/collection");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (slug) {
    revalidatePath(`/products/${slug}`);
  }
}

export async function signInAdminAction(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  if (!isSupabaseConfigured()) {
    return {
      success: false,
      error:
        "Supabase is not configured yet. Follow the setup guide to add your NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
    };
  }

  const parsed = adminLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: "Please enter a valid email and password.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data: authData, error: authError } =
    await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

  if (authError || !authData.user) {
    return {
      success: false,
      error: "Invalid email or password.",
    };
  }

  // Verify the signed-in user is strictly listed as an admin in admin_profiles
  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("is_admin")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (profileError || !profile || !profile.is_admin) {
    await supabase.auth.signOut();
    return {
      success: false,
      error:
        "This account is not authorized to access the Sunshine Kids Wear admin dashboard.",
    };
  }

  redirect("/admin");
}

export async function signOutAdminAction(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

export async function saveProductAction(payload: {
  id?: string;
  product: Record<string, unknown>;
  images: Array<{
    id?: string;
    image_url: string;
    storage_path?: string | null;
    alt_text?: string | null;
    sort_order: number;
    is_primary: boolean;
  }>;
  removedStoragePaths?: string[];
}): Promise<ActionResult<{ id: string; slug: string }>> {
  const auth = await ensureAdminOrError();
  if ("error" in auth) {
    return { success: false, error: auth.error };
  }

  const parsedProduct = productSchema.safeParse(payload.product);
  if (!parsedProduct.success) {
    return {
      success: false,
      error: "Please fix the highlighted form errors before saving.",
      fieldErrors: parsedProduct.error.flatten().fieldErrors,
    };
  }

  const parsedImages = imagesArraySchema.safeParse(payload.images);
  if (!parsedImages.success) {
    return {
      success: false,
      error: "One or more uploaded images are invalid.",
    };
  }

  const { supabase } = auth;
  const productData = parsedProduct.data;

  // Ensure slug is unique
  let slugQuery = supabase
    .from("products")
    .select("id")
    .eq("slug", productData.slug);
  if (payload.id) {
    slugQuery = slugQuery.neq("id", payload.id);
  }
  const { data: existingSlug } = await slugQuery.maybeSingle();
  if (existingSlug) {
    return {
      success: false,
      error: "A product with this slug already exists. Please use a slightly different slug.",
      fieldErrors: {
        slug: ["This slug is already in use by another product."],
      },
    };
  }

  let productId = payload.id;

  if (payload.id) {
    const { error: updateError } = await supabase
      .from("products")
      .update({
        name: productData.name,
        slug: productData.slug,
        description: productData.description,
        category_id: productData.category_id,
        price: productData.price,
        original_price: productData.original_price,
        age_group: productData.age_group,
        sizes: productData.sizes,
        stock_quantity: productData.stock_quantity,
        availability_status: productData.availability_status,
        is_featured: productData.is_featured,
        is_new_arrival: productData.is_new_arrival,
        is_published: productData.is_published,
      })
      .eq("id", payload.id);

    if (updateError) {
      return {
        success: false,
        error: `Failed to update product: ${updateError.message}`,
      };
    }
  } else {
    const { data: inserted, error: insertError } = await supabase
      .from("products")
      .insert({
        name: productData.name,
        slug: productData.slug,
        description: productData.description,
        category_id: productData.category_id,
        price: productData.price,
        original_price: productData.original_price,
        age_group: productData.age_group,
        sizes: productData.sizes,
        stock_quantity: productData.stock_quantity,
        availability_status: productData.availability_status,
        is_featured: productData.is_featured,
        is_new_arrival: productData.is_new_arrival,
        is_published: productData.is_published,
      })
      .select("id")
      .single();

    if (insertError || !inserted) {
      return {
        success: false,
        error: `Failed to create product: ${insertError?.message || "Unknown error"}`,
      };
    }
    productId = inserted.id;
  }

  // Sync product images cleanly (delete existing rows & reinsert in order)
  if (productId) {
    await supabase.from("product_images").delete().eq("product_id", productId);

    const images = parsedImages.data;
    if (images.length > 0) {
      const hasPrimary = images.some((img) => img.is_primary);
      const imageRows = images.map((img, index) => ({
        product_id: productId,
        image_url: img.image_url,
        storage_path: img.storage_path ?? null,
        alt_text: img.alt_text || `${productData.name} photo ${index + 1}`,
        sort_order: index,
        is_primary: hasPrimary ? img.is_primary : index === 0,
      }));

      const { error: imagesError } = await supabase
        .from("product_images")
        .insert(imageRows);

      if (imagesError) {
        return {
          success: false,
          error: `Product saved, but failed to save images: ${imagesError.message}`,
        };
      }
    }
  }

  // Clean up removed storage files if any
  if (payload.removedStoragePaths && payload.removedStoragePaths.length > 0) {
    await supabase.storage
      .from(STORAGE_BUCKET)
      .remove(payload.removedStoragePaths);
  }

  revalidateStorefront(productData.slug);

  return {
    success: true,
    data: { id: productId!, slug: productData.slug },
  };
}

export async function quickUpdateProductStatusAction(
  productId: string,
  updates: {
    availability_status?: AvailabilityStatus;
    is_published?: boolean;
    stock_quantity?: number | null;
  }
): Promise<ActionResult> {
  const auth = await ensureAdminOrError();
  if ("error" in auth) {
    return { success: false, error: auth.error };
  }

  const { supabase } = auth;
  const { data: updated, error } = await supabase
    .from("products")
    .update(updates)
    .eq("id", productId)
    .select("slug")
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidateStorefront(updated?.slug);
  return { success: true };
}

export async function deleteProductAction(productId: string): Promise<ActionResult> {
  const auth = await ensureAdminOrError();
  if ("error" in auth) {
    return { success: false, error: auth.error };
  }

  const { supabase } = auth;

  // Fetch associated storage paths first so we clean up Supabase Storage
  const { data: product } = await supabase
    .from("products")
    .select("slug, product_images ( storage_path )")
    .eq("id", productId)
    .maybeSingle();

  const { error: deleteError } = await supabase
    .from("products")
    .delete()
    .eq("id", productId);

  if (deleteError) {
    return { success: false, error: deleteError.message };
  }

  const storagePaths = (
    (product?.product_images as Array<{ storage_path: string | null }> | null) ?? []
  )
    .map((img) => img.storage_path)
    .filter((p): p is string => Boolean(p));

  if (storagePaths.length > 0) {
    await supabase.storage.from(STORAGE_BUCKET).remove(storagePaths);
  }

  revalidateStorefront(product?.slug);
  return { success: true };
}
