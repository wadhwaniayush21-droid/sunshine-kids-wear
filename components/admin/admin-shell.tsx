"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import {
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Package,
  PlusCircle,
} from "lucide-react";
import { signOutAdminAction } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

interface AdminShellProps {
  adminEmail: string;
  children: React.ReactNode;
}

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package, exact: false },
  { href: "/admin/products/new", label: "Add Product", icon: PlusCircle, exact: true },
];

function AdminNavDesktop() {
  const pathname = usePathname();
  return (
    <nav className="hidden items-center gap-1 md:flex">
      {ADMIN_NAV.map((item) => {
        const isActive = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href) &&
            pathname !== "/admin/products/new";
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors",
              isActive
                ? "bg-[#2B2623] text-cream"
                : "text-taupe hover:bg-sand hover:text-ink"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

function AdminNavMobile() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-2 overflow-x-auto border-t border-stone/60 px-4 py-2 md:hidden">
      {ADMIN_NAV.map((item) => {
        const isActive = item.exact
          ? pathname === item.href
          : pathname.startsWith(item.href) &&
            pathname !== "/admin/products/new";
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
              isActive
                ? "bg-[#2B2623] text-cream"
                : "border border-stone bg-cream text-taupe"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminShell({ adminEmail, children }: AdminShellProps) {
  return (
    <div className="min-h-screen bg-[#F7F3ED] text-ink">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-stone bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link href="/admin" className="flex items-baseline gap-2">
              <span className="font-serif text-2xl font-semibold text-ink">
                Sunshine
              </span>
              <span className="rounded-full bg-sand px-2.5 py-0.5 text-[10px] font-semibold tracking-[0.14em] text-champagne-dark uppercase">
                Admin
              </span>
            </Link>

            <Suspense fallback={null}>
              <AdminNavDesktop />
            </Suspense>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted lg:inline">
              {adminEmail}
            </span>
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1.5 rounded-full border border-stone bg-cream px-3.5 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-sand sm:inline-flex"
            >
              <span>View Store</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <form action={signOutAdminAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full border border-stone bg-white px-3.5 py-1.5 text-xs font-medium text-taupe transition-colors hover:border-[#D9B8B4] hover:bg-[#FAF0EE] hover:text-[#83342E]"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>

        {/* Mobile sub-nav */}
        <Suspense fallback={null}>
          <AdminNavMobile />
        </Suspense>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
