import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabaseEnv } from "./config";

/**
 * Server-side Supabase client bound to the current request cookies.
 * Only call inside request-scoped Server Components, Server Actions, or Route Handlers.
 */
export async function createSupabaseServerClient() {
  const { url, anonKey } = getSupabaseEnv();
  const cookieStore = await cookies();

  return createServerClient(url, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component where setting cookies is not allowed.
          // Session refresh is handled in proxy.ts or client/server actions.
        }
      },
    },
  });
}

/**
 * Read-only anonymous Supabase client for public catalogue data.
 * Does NOT call cookies(), making it safe to use inside `'use cache'` or static rendering.
 */
import { createClient } from "@supabase/supabase-js";

export function createSupabasePublicClient() {
  const { url, anonKey } = getSupabaseEnv();
  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
