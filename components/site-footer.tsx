import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { SITE_CONFIG, STORE_CATEGORIES } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/utils";

export function SiteFooter() {
  const raviWhatsApp = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.name}! I would like to enquire about your collection.`
  );
  const vickyWhatsApp = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.name}! I would like to get in touch regarding your store.`,
    SITE_CONFIG.contacts.alternative.whatsappNumber
  );

  return (
    <footer className="mt-auto border-t border-stone bg-[#F4EDE3]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand column */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-flex flex-col leading-none">
              <span className="font-serif text-3xl font-semibold tracking-[0.05em] text-ink">
                Sunshine
              </span>
              <span className="mt-1 text-[10px] font-medium tracking-[0.3em] text-champagne-dark uppercase">
                Kids Wear
              </span>
            </Link>
            <p className="mt-4 text-xs tracking-[0.14em] text-champagne-dark uppercase">
              {SITE_CONFIG.tagline}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-taupe">
              A curated girls&apos; clothing boutique offering comfortable,
              mid-range to premium styles from newborn up to 16–17 years.
            </p>
            <p className="mt-4 inline-flex items-center rounded-full border border-stone bg-cream px-3 py-1 text-[11px] font-medium tracking-[0.06em] text-taupe">
              Boys&apos; Collection — Coming Soon
            </p>
          </div>

          {/* Categories column */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink">
              Categories
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-taupe">
              {STORE_CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/collection?category=${category.slug}`}
                    className="transition-colors hover:text-ink"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-taupe">
              <li>
                <Link href="/" className="transition-colors hover:text-ink">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/collection"
                  className="transition-colors hover:text-ink"
                >
                  Girls&apos; Collection
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="transition-colors hover:text-ink"
                >
                  All Categories
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-ink">
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors hover:text-ink"
                >
                  Contact &amp; Directions
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact column */}
          <div>
            <h3 className="font-serif text-lg font-semibold text-ink">
              Visit &amp; Contact
            </h3>
            <div className="mt-4 space-y-4 text-sm text-taupe">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne-dark" />
                <p className="leading-relaxed">
                  {SITE_CONFIG.address.line1}, {SITE_CONFIG.address.line2},{" "}
                  {SITE_CONFIG.address.city}, {SITE_CONFIG.address.state},{" "}
                  {SITE_CONFIG.address.country}.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
                  Primary Contact ({SITE_CONFIG.contacts.primary.name})
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`tel:+91${SITE_CONFIG.contacts.primary.phone}`}
                    className="inline-flex items-center gap-1.5 text-ink hover:text-champagne-dark"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>{SITE_CONFIG.contacts.primary.displayPhone}</span>
                  </a>
                  <a
                    href={raviWhatsApp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#2E6B47] hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">
                  Alternative ({SITE_CONFIG.contacts.alternative.name})
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={`tel:+91${SITE_CONFIG.contacts.alternative.phone}`}
                    className="inline-flex items-center gap-1.5 text-ink hover:text-champagne-dark"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    <span>{SITE_CONFIG.contacts.alternative.displayPhone}</span>
                  </a>
                  <a
                    href={vickyWhatsApp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#2E6B47] hover:underline"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-stone pt-6 text-xs text-muted sm:flex-row">
          <p>© 2026 {SITE_CONFIG.name}. All rights reserved.</p>
          <p>Shop No. 64, Japani Bazar, Ulhasnagar – 2, Maharashtra</p>
        </div>
      </div>
    </footer>
  );
}
