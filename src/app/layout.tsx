import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import "./motion.css";
import "./characters.css";
import { BRAND } from "@/lib/constants";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { GoogleAnalyticsScripts } from "@/components/GoogleAnalyticsScripts";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.siteUrl),
  title: {
    default: `${BRAND.name} | Verified Home & Online Tutors in Hyderabad`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Tutor In Town connects parents in Hyderabad with verified home, tutor-home, and online 1-on-1 tutors for CBSE, ICSE, IB, IGCSE, and Telangana SSC.",
  keywords: [
    "home tuition in Hyderabad",
    "home tutors Hyderabad",
    "Tutor In Town",
    "Kondapur home tutors",
    "Miyapur home tuition",
    "Kukatpally tutors",
    "CBSE ICSE IB online tutor Hyderabad",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: BRAND.name,
    title: `${BRAND.name} — Verified Home & Online Tutors in Hyderabad`,
    description:
      "Submit your tuition requirement in under 5 minutes. Verified local tutor profiles matched within 24 hours.",
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={jakarta.variable}>
      <body className="min-h-screen flex flex-col bg-white text-[#171B36]">
        <GoogleAnalyticsScripts />
        <Suspense fallback={null}>
          <AnalyticsTracker />
        </Suspense>
        {children}
        <div aria-hidden="true" className="scroll-ink" />
      </body>
    </html>
  );
}
