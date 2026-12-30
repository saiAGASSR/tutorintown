import { PhoneCall } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { MotionPage } from "./MotionPage";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { ConversationProvider } from "./CharacterDialogue";

export function PublicShell({ children }: { children: React.ReactNode }) {
  return (
    <ConversationProvider>
      <Navbar />
      <MotionPage className="flex flex-col flex-1 bg-white">
        <main className="public-main flex-1">{children}</main>
        <Footer />
      </MotionPage>
      <a
        href={`tel:${BRAND.phone.replace(/\s+/g, "")}`}
        aria-label={`Call ${BRAND.name} at ${BRAND.phone}`}
        title={`Call ${BRAND.phone}`}
        className="floating-call fixed right-4 lg:right-6 z-40 inline-flex h-13 min-w-13 items-center justify-center rounded-full bg-brand-indigo text-white shadow-lg ring-2 ring-white focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-orange-500 motion-safe:transition-transform motion-safe:hover:-translate-y-1"
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full ring-4 ring-orange-400 motion-safe:animate-ping [animation-duration:1.6s] [animation-iteration-count:3]" />
        <PhoneCall aria-hidden="true" className="size-6" />
        <span className="hidden lg:inline pl-2 pr-4 text-sm font-bold">Call us</span>
      </a>
      <FloatingWhatsApp />
    </ConversationProvider>
  );
}
