"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, MessageCircle, X } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/collection", label: "Girls' Collection" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const generalWhatsAppUrl = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.name}! I would like to enquire about your girls' collection.`
  );

  return (
    <header className="sticky top-0 z-40 border-b border-stone/80 bg-cream/95 backdrop-blur-md">
      {/* Top subtle boutique bar */}
      <div className="bg-[#2B2623] px-4 py-1.5 text-center text-[11px] tracking-[0.18em] text-[#EFE7DC] uppercase">
        <span>{SITE_CONFIG.tagline}</span>
        <span className="mx-2 opacity-50">•</span>
        <span className="hidden sm:inline">Ulhasnagar – 2, Maharashtra</span>
        <span className="sm:hidden">Ulhasnagar – 2</span>
      </div>

      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Wordmark */}
        <Link
          href="/"
          className="group flex flex-col leading-none"
          onClick={() => setMobileOpen(false)}
        >
          <span className="font-serif text-2xl font-semibold tracking-[0.06em] text-ink sm:text-[26px]">
            Sunshine
          </span>
          <span className="mt-0.5 text-[10px] font-medium tracking-[0.28em] text-champagne-dark uppercase">
            Kids Wear
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative py-1 text-[13px] font-medium tracking-[0.04em] transition-colors",
                  isActive
                    ? "text-ink"
                    : "text-taupe hover:text-ink"
                )}
              >
                {item.label}
                {isActive && (
                  <span className="absolute right-0 -bottom-0.5 left-0 h-[1.5px] bg-champagne" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          <a
            href={generalWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2 text-xs font-medium tracking-[0.04em] text-ink transition-all hover:border-champagne hover:bg-sand sm:inline-flex"
          >
            <MessageCircle className="h-3.5 w-3.5 text-[#2E6B47]" />
            <span>WhatsApp Enquiry</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone text-ink transition-colors hover:bg-sand lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-stone bg-cream lg:hidden">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
          >
            {NAV_LINKS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-xl px-4 py-3 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-sand text-ink"
                      : "text-taupe hover:bg-sand/60 hover:text-ink"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="mt-3 border-t border-stone pt-3">
              <a
                href={generalWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2B2623] px-5 py-3 text-sm font-medium text-cream transition-colors hover:bg-[#3F3732]"
                onClick={() => setMobileOpen(false)}
              >
                <MessageCircle className="h-4 w-4 text-[#A7D7B8]" />
                <span>WhatsApp Ravi ({SITE_CONFIG.contacts.primary.displayPhone})</span>
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
