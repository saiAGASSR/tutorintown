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
      className="chat-link group fixed bottom-4 right-3 lg:bottom-6 lg:right-6 z-40 inline-flex items-center rounded-full bg-[#138342] hover:bg-[#106936] text-white p-3 lg:p-3.5 ring-2 ring-white shadow-lg shadow-emerald-900/25 font-semibold text-sm transition duration-300 ease-out motion-safe:hover:-translate-y-1 motion-safe:active:scale-95"
    >
      <MessageCircle className="size-5 lg:size-6" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap transition-[max-width] duration-300 group-focus-visible:max-w-32 group-hover:max-w-32">
        <span className="pl-2">WhatsApp us</span>
      </span>
    </a>
  );
}
