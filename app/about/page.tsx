import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/public-shell";
import { SITE_CONFIG } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Sunshine Kids Wear — a girls' clothing boutique in Japani Bazar, Ulhasnagar – 2, Maharashtra.",
};

export default function AboutPage() {
  const whatsAppUrl = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.name}! I would like to know more about your store and collection.`
  );

  return (
    <PublicShell>
      <section className="border-b border-stone/70 bg-gradient-to-b from-cream to-sand/50">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-white/80 px-3.5 py-1 text-[11px] font-medium tracking-[0.16em] text-champagne-dark uppercase">
            <Sparkles className="h-3.5 w-3.5" />
            <span>{SITE_CONFIG.tagline}</span>
          </div>
          <h1 className="mt-5 font-serif text-4xl font-semibold text-ink sm:text-5xl">
            About {SITE_CONFIG.name}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-taupe">
            A children&apos;s clothing retail boutique in Ulhasnagar – 2,
            Maharashtra, focused on curated mid-range and premium girls&apos; wear.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="space-y-8 rounded-3xl border border-stone bg-white p-7 sm:p-11">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
              What We Offer
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-taupe sm:text-base">
              {SITE_CONFIG.name} brings together thoughtfully selected girls&apos;
              clothing designed for comfort, quality, and effortless style —
              covering age groups from newborn essentials up to 16–17 years.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-taupe sm:text-base">
              Our collection spans eight dedicated categories: Frocks &amp;
              Dresses, Casual Wear, Ethnic Wear, Party Wear, Nightwear, Co-ord
              Sets, Western Wear, and Baby Collection.
            </p>
          </div>

          <div className="grid gap-6 border-t border-stone pt-8 sm:grid-cols-3">
            <div>
              <h3 className="font-serif text-xl font-semibold text-ink">
                Quality First
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-taupe">
                Mid-range to premium fabrics and finishes selected with care for
                everyday wear and celebrations.
              </p>
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-ink">
                Every Age Covered
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-taupe">
                Styles tailored from delicate newborn silhouettes through teen
                fashion up to 16–17 years.
              </p>
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-ink">
                Personal Assistance
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-taupe">
                Direct WhatsApp enquiries and in-store guidance to help you pick
                the right outfit and size.
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-stone bg-cream p-6">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-champagne-dark uppercase">
              Looking Ahead
            </p>
            <p className="mt-2 text-sm leading-relaxed text-taupe">
              Currently, our store offers girls&apos; clothing only. A dedicated
              boys&apos; collection is planned for a future launch. This page
              content can be updated anytime as our store grows.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/collection"
              className="inline-flex items-center gap-2 rounded-full bg-[#2B2623] px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-[#3F3732]"
            >
              <span>Browse Girls&apos; Collection</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-stone bg-cream px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-sand"
            >
              <MessageCircle className="h-4 w-4 text-[#2E6B47]" />
              <span>Enquire on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
