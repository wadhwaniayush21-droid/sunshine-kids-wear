import { MessageCircle } from "lucide-react";
import { SITE_CONFIG } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/utils";

export function FloatingWhatsApp() {
  const url = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.name}! I am visiting your website and would like to enquire about your girls' clothing collection.`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat with ${SITE_CONFIG.contacts.primary.name} on WhatsApp`}
      className="fixed right-5 bottom-5 z-50 inline-flex items-center gap-2 rounded-full bg-[#2E6B47] px-4 py-3 text-sm font-medium text-white shadow-lg shadow-[#2B2623]/15 transition-all hover:-translate-y-0.5 hover:bg-[#25593A] focus-visible:outline-[#2E6B47]"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp Enquiry</span>
    </a>
  );
}
