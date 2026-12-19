import Link from "next/link";
import { PublicShell } from "@/components/public-shell";

export default function ProductNotFound() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-champagne-dark uppercase">
          Not Found
        </p>
        <h1 className="mt-3 font-serif text-4xl font-semibold text-ink">
          Product Unavailable
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-taupe">
          This product may have been removed or unpublished from our catalogue.
          Please browse our latest girls&apos; collection instead.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Link
            href="/collection"
            className="rounded-full bg-[#2B2623] px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-[#3F3732]"
          >
            Browse Collection
          </Link>
          <Link
            href="/"
            className="rounded-full border border-stone bg-white px-6 py-3 text-sm font-medium text-ink transition-colors hover:bg-sand"
          >
            Go Home
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
