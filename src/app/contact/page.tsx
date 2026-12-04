import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { ContactForm } from "@/components/ContactForm";
import { BRAND, buildWhatsAppUrl } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact ${BRAND.name} in Hyderabad via phone, WhatsApp, email, or our general enquiry form.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <PublicShell>
      <section className="bg-gradient-to-br from-[#2B33BA] to-[#3B43DC] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Contact {BRAND.name}
          </h1>
          <p className="mt-2 text-indigo-100 max-w-2xl">
            Have questions before posting a requirement or completing tutor
            verification? Reach our Hyderabad support team directly.
          </p>
        </div>
      </section>

      <section className="py-14 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-slate-200 p-6 bg-white space-y-4">
            <h2 className="text-lg font-extrabold text-[#171B36]">
              Direct Channels
            </h2>
            <a
              href={`tel:${BRAND.phone.replace(/\s+/g, "")}`}
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-[#FFF4E8] transition"
            >
              <Phone className="w-5 h-5 text-[#FF6B1A]" />
              <div>
                <p className="text-xs text-slate-500">Phone</p>
                <p className="text-sm font-bold text-[#171B36]">{BRAND.phone}</p>
              </div>
            </a>
            <a
              href={buildWhatsAppUrl(`Hi ${BRAND.name}, I have a question.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 transition"
            >
              <MessageCircle className="w-5 h-5 text-emerald-700" />
              <div>
                <p className="text-xs text-emerald-700">WhatsApp Support</p>
                <p className="text-sm font-bold text-emerald-900">
                  Chat directly (24h SLA)
                </p>
              </div>
            </a>
            <a
              href={`mailto:${BRAND.email}`}
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 transition"
            >
              <Mail className="w-5 h-5 text-[#3B43DC]" />
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="text-sm font-bold text-[#171B36]">{BRAND.email}</p>
              </div>
            </a>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <MapPin className="w-5 h-5 text-[#FF6B1A]" />
              <div>
                <p className="text-xs text-slate-500">Service Region</p>
                <p className="text-sm font-bold text-[#171B36]">
                  Hyderabad, Telangana
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 p-6 sm:p-8 bg-white">
          <h2 className="text-xl font-extrabold text-[#171B36] mb-1">
            Send a General Enquiry
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            Looking for a tutor right away? Use the dedicated 4-step{" "}
            <a href="/find-a-tutor" className="text-[#FF6B1A] font-semibold underline">
              Find a Tutor form
            </a>{" "}
            for priority matching.
          </p>
          <ContactForm />
        </div>
      </section>
    </PublicShell>
  );
}
