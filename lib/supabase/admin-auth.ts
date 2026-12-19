import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./config";
import { createSupabaseServerClient } from "./server";

export interface AuthenticatedAdmin {
  id: string;
  email: string;
  displayName: string;
}

/**
 * Verifies on the server that the current visitor is signed in via Supabase Auth
 * AND is listed as an authorized admin in `public.admin_profiles`.
 * Returns null if unauthenticated, unauthorized, or if Supabase is not configured.
 */
export async function getAuthenticatedAdmin(): Promise<AuthenticatedAdmin | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user || !user.email) {
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("admin_profiles")
      .select("id, full_name, is_admin")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || !profile || !profile.is_admin) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      displayName: profile.full_name || "Store Administrator",
    };
  } catch {
    return null;
  }
}

/**
 * Protects admin Server Components. Redirects to /admin/login if unauthorized.
 */
export async function requireAdmin(): Promise<AuthenticatedAdmin> {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}
