import { Suspense, type ReactNode } from "react";
import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { FloatingWhatsApp } from "./floating-whatsapp";

function HeaderFallback() {
  return (
    <header className="sticky top-0 z-40 border-b border-stone/80 bg-cream/95">
      <div className="h-7 bg-[#2B2623]" />
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <span className="font-serif text-2xl font-semibold tracking-[0.06em] text-ink">
          Sunshine
        </span>
      </div>
    </header>
  );
}

export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-cream text-ink">
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <FloatingWhatsApp />
    </div>
  );
}
