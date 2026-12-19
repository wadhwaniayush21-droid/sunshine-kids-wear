import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { getAuthenticatedAdmin } from "@/lib/supabase/admin-auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = {
  title: "Admin Sign In",
  robots: { index: false, follow: false },
};

async function LoginContent() {
  const configured = isSupabaseConfigured();
  if (configured) {
    const admin = await getAuthenticatedAdmin();
    if (admin) {
      redirect("/admin");
    }
  }
  return <AdminLoginForm configured={configured} />;
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-cream text-sm text-taupe">
          Loading sign-in...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
