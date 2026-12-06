import Link from "next/link";
import { GraduationCap, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import {
  BRAND,
  HYDERABAD_LOCALITIES,
  SUBJECT_SEO_PAGES,
  buildWhatsAppUrl,
} from "@/lib/constants";
import { SubscribeBox } from "./SubscribeBox";

export function Footer() {
  const whatsappHref = buildWhatsAppUrl(
    `Hello ${BRAND.name}, I would like to enquire about a verified tutor in Hyderabad.`
  );

  return (
    <footer className="bg-[#171B36] text-slate-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <SubscribeBox />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand Column */}
        <div>
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-10 h-10 rounded-xl bg-[#FF6B1A] text-white flex items-center justify-center">
              <GraduationCap className="w-6 h-6" />
            </span>
            <div>
              <span className="block text-lg font-extrabold text-white">
                {BRAND.name}
              </span>
              <span className="block text-xs text-slate-400">
                Consultancy-Led Tutor Matching
              </span>
            </div>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed mb-5">
            Connecting families in Hyderabad with background-verified home,
            tutor-home, and online tutors—without exposing your private contact
            details publicly.
          </p>
          <div className="space-y-2 text-sm">
            <a
              href={`tel:${BRAND.phone.replace(/\s+/g, "")}`}
              className="flex items-center gap-2 hover:text-white transition"
            >
              <Phone className="w-4 h-4 text-[#FF6B1A]" />
              {BRAND.phone}
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-white transition"
            >
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              WhatsApp Support (24h SLA)
            </a>
            <a
              href={`mailto:${BRAND.email}`}
              className="flex items-center gap-2 hover:text-white transition"
            >
              <Mail className="w-4 h-4 text-[#FF6B1A]" />
              {BRAND.email}
            </a>
            <div className="flex items-center gap-2 text-slate-400">
              <MapPin className="w-4 h-4 text-[#FF6B1A]" />
              Hyderabad, Telangana
            </div>
          </div>
        </div>

        {/* Platform */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
            Quick Links
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/find-a-tutor" className="hover:text-white transition">
                Find a Tutor (Post Requirement)
              </Link>
            </li>
            <li>
              <Link href="/become-a-tutor" className="hover:text-white transition">
                Become a Tutor (Join Network)
              </Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-white transition">
                Home, Tutor-Home &amp; Online Modes
              </Link>
            </li>
            <li>
              <Link href="/areas" className="hover:text-white transition">
                Hyderabad Areas We Serve
              </Link>
            </li>
            <li>
              <Link href="/testimonials" className="hover:text-white transition">
                Parent Testimonials
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white transition">
                About {BRAND.name}
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-white transition">
                Frequently Asked Questions
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition">
                Contact Us
              </Link>
            </li>
          </ul>
        </div>

        {/* Hyderabad Local SEO */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
            Hyderabad Zones
          </h3>
          <ul className="space-y-2 text-sm">
            {HYDERABAD_LOCALITIES.slice(0, 7).map((loc) => (
              <li key={loc.slug}>
                <Link
                  href={`/areas/hyderabad/${loc.slug}`}
                  className="hover:text-white transition"
                >
                  Home Tuition in {loc.locality}
                </Link>
              </li>
            ))}
          </ul>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mt-5 mb-2">
            Popular Subjects
          </h4>
          <ul className="space-y-1.5 text-sm">
            {SUBJECT_SEO_PAGES.slice(0, 4).map((sub) => (
              <li key={sub.slug}>
                <Link href={`/tutors/${sub.slug}`} className="hover:text-white transition">
                  {sub.subject} Tutors
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Policies & Compliance */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">
            Policies &amp; Safety
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/legal/privacy-policy" className="hover:text-white transition">
                Privacy &amp; Data Protection Policy
              </Link>
            </li>
            <li>
              <Link href="/legal/terms" className="hover:text-white transition">
                Terms of Use
              </Link>
            </li>
            <li>
              <Link href="/legal/parent-terms" className="hover:text-white transition">
                Parent &amp; Student Terms
              </Link>
            </li>
            <li>
              <Link href="/legal/tutor-terms" className="hover:text-white transition">
                Tutor Verification &amp; Fee Terms
              </Link>
            </li>
            <li>
              <Link
                href="/legal/refund-replacement-policy"
                className="hover:text-white transition"
              >
                7-Day Replacement &amp; Refund Policy
              </Link>
            </li>
          </ul>
          <div className="mt-6 p-3.5 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300">
            <strong className="text-white block mb-1">Privacy First</strong>
            Parent addresses, phone numbers, and tutor ID proofs are strictly
            admin-protected and never listed publicly.
          </div>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 px-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} {BRAND.name}. All rights reserved. Hyderabad, Telangana.
      </div>
    </footer>
  );
}
