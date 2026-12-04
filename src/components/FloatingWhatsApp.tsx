"use client";

import { MessageCircle } from "lucide-react";
import { BRAND, buildWhatsAppUrl } from "@/lib/constants";

export function FloatingWhatsApp() {
  const href = buildWhatsAppUrl(
    `Hi ${BRAND.name}, I need help finding a verified home/online tutor in Hyderabad.`
  );

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white px-4 py-3 shadow-lg shadow-emerald-900/25 font-semibold text-sm transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-105 hover:shadow-xl active:scale-95"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  );
}
