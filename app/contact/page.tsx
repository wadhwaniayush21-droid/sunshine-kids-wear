import type { Metadata } from "next";
import { ExternalLink, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { SITE_CONFIG } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Visit Sunshine Kids Wear at Shop No. 64, Japani Bazar, Ulhasnagar – 2, or reach us on WhatsApp and phone.",
};

export default function ContactPage() {
  const raviWhatsApp = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.name}! I would like to enquire about your products.`
  );
  const vickyWhatsApp = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.name}! I would like to get in touch regarding your store.`,
    SITE_CONFIG.contacts.alternative.whatsappNumber
  );

  const hasMapsUrl = Boolean(SITE_CONFIG.googleMapsUrl);
  const hasMapsEmbed = Boolean(SITE_CONFIG.googleMapsEmbedUrl);

  return (
    <PublicShell>
      <section className="border-b border-stone/70 bg-gradient-to-b from-cream to-sand/50">
        <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-champagne-dark uppercase">
            Get In Touch
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-ink sm:text-5xl">
            Contact &amp; Store Location
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-taupe sm:text-base">
            We are happy to assist with product enquiries, size availability,
            and store directions.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Contact Details */}
          <div className="space-y-6 lg:col-span-5">
            {/* Address Card */}
            <div className="rounded-3xl border border-stone bg-white p-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sand text-champagne-dark">
                <MapPin className="h-5 w-5" />
              </div>
              <h2 className="mt-4 font-serif text-2xl font-semibold text-ink">
                Store Address
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-taupe">
                <strong className="font-semibold text-ink">
                  {SITE_CONFIG.address.line1}
                </strong>
                <br />
                {SITE_CONFIG.address.line2}
                <br />
                {SITE_CONFIG.address.city}, {SITE_CONFIG.address.state},{" "}
                {SITE_CONFIG.address.country}
              </p>

              {hasMapsUrl ? (
                <a
                  href={SITE_CONFIG.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#2B2623] px-5 py-2.5 text-xs font-medium text-cream transition-colors hover:bg-[#3F3732]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Open in Google Maps</span>
                  <ExternalLink className="h-3 w-3 opacity-70" />
                </a>
              ) : (
                <p className="mt-4 rounded-xl border border-dashed border-stone bg-cream px-3.5 py-2.5 text-xs leading-relaxed text-muted">
                  Exact Google Maps directions link can be configured via{" "}
                  <code className="font-mono text-ink">NEXT_PUBLIC_GOOGLE_MAPS_URL</code>{" "}
                  once the shop pin is verified.
                </p>
              )}
            </div>

            {/* Primary Contact: Ravi */}
            <div className="rounded-3xl border border-champagne/50 bg-[#F7F1E8] p-7">
              <span className="inline-block rounded-full bg-white px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-champagne-dark uppercase">
                Primary WhatsApp Contact
              </span>
              <h3 className="mt-3 font-serif text-2xl font-semibold text-ink">
                {SITE_CONFIG.contacts.primary.name}
              </h3>
              <p className="mt-0.5 text-xs text-taupe">
                {SITE_CONFIG.contacts.primary.role}
              </p>
              <p className="mt-3 text-lg font-semibold text-ink">
                {SITE_CONFIG.contacts.primary.displayPhone}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={raviWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#2E6B47] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#25593A]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp {SITE_CONFIG.contacts.primary.name}</span>
                </a>
                <a
                  href={`tel:+91${SITE_CONFIG.contacts.primary.phone}`}
                  className="inline-flex items-center gap-2 rounded-full border border-stone bg-white px-5 py-2.5 text-xs font-medium text-ink transition-colors hover:bg-sand"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call Now</span>
                </a>
              </div>
            </div>

            {/* Alternative Contact: Vicky */}
            <div className="rounded-3xl border border-stone bg-white p-7">
              <span className="inline-block rounded-full bg-sand px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-taupe uppercase">
                Alternative Contact
              </span>
              <h3 className="mt-3 font-serif text-2xl font-semibold text-ink">
                {SITE_CONFIG.contacts.alternative.name}
              </h3>
              <p className="mt-0.5 text-xs text-taupe">
                {SITE_CONFIG.contacts.alternative.role}
              </p>
              <p className="mt-3 text-lg font-semibold text-ink">
                {SITE_CONFIG.contacts.alternative.displayPhone}
              </p>

              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={vickyWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-stone bg-cream px-5 py-2.5 text-xs font-medium text-ink transition-colors hover:bg-sand"
                >
                  <MessageCircle className="h-4 w-4 text-[#2E6B47]" />
                  <span>WhatsApp {SITE_CONFIG.contacts.alternative.name}</span>
                </a>
                <a
                  href={`tel:+91${SITE_CONFIG.contacts.alternative.phone}`}
                  className="inline-flex items-center gap-2 rounded-full border border-stone bg-white px-5 py-2.5 text-xs font-medium text-ink transition-colors hover:bg-sand"
                >
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call Now</span>
                </a>
              </div>
            </div>
          </div>

          {/* Map area */}
          <div className="lg:col-span-7">
            <div className="flex h-full min-h-[420px] flex-col overflow-hidden rounded-3xl border border-stone bg-white">
              <div className="border-b border-stone px-7 py-5">
                <h2 className="font-serif text-2xl font-semibold text-ink">
                  Find Us in Japani Bazar
                </h2>
                <p className="mt-1 text-xs text-taupe">
                  Near Avtar Gali, Opposite Roopam Collection, Ulhasnagar – 2
                </p>
              </div>

              {hasMapsEmbed ? (
                <iframe
                  title="Sunshine Kids Wear Store Map"
                  src={SITE_CONFIG.googleMapsEmbedUrl}
                  className="h-full min-h-[380px] w-full flex-1 border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              ) : (
                <div className="flex flex-1 flex-col items-center justify-center bg-cream/70 px-8 py-16 text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sand text-champagne-dark">
                    <MapPin className="h-7 w-7" />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl font-semibold text-ink">
                    Verified Map Pin Ready to Connect
                  </h3>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-taupe">
                    To avoid displaying an inaccurate location, we haven&apos;t
                    embedded unverified map coordinates. Once you verify the exact
                    Google Maps pin for Shop No. 64, Japani Bazar, add the embed
                    URL to <code className="font-mono text-xs text-ink">NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL</code>.
                  </p>
                  <p className="mt-4 rounded-xl border border-stone bg-white px-4 py-2.5 text-xs text-ink">
                    {SITE_CONFIG.address.full}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
