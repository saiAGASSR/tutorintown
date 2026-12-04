"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, Menu, Phone, ShieldCheck, X } from "lucide-react";
import { BRAND } from "@/lib/constants";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/find-a-tutor", label: "Find a Tutor" },
  { href: "/become-a-tutor", label: "Become a Tutor" },
  { href: "/services", label: "Services" },
  { href: "/areas", label: "Areas We Serve" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <span className="w-10 h-10 rounded-xl bg-[#FF6B1A] text-white flex items-center justify-center shadow-sm group-hover:bg-[#E55A0E] group-hover:scale-105 group-hover:-rotate-6 transition-all duration-300 ease-out">
            <GraduationCap className="w-6 h-6" />
          </span>
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-[#171B36]">
              {BRAND.name}
            </span>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#3B43DC]">
              Hyderabad Home &amp; Online
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1 text-sm font-semibold transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-[#FF6B1A] after:transition-all after:duration-250 ${
                  active
                    ? "text-[#FF6B1A] after:w-full"
                    : "text-slate-700 hover:text-[#3B43DC] after:w-0 hover:after:w-full"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          <Link
            href="/admin/login"
            title="Admin Portal"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#3B43DC] px-2.5 py-2 rounded-lg hover:bg-slate-100 transition-colors duration-200"
          >
            <ShieldCheck className="w-4 h-4" />
            Staff
          </Link>
          <a
            href={`tel:${BRAND.phone.replace(/\s+/g, "")}`}
            className="btn-smooth inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] hover:bg-[#E55A0E] text-white px-5 py-2.5 text-sm font-bold shadow-sm hover:shadow-md"
          >
            <span className="w-6 h-6 rounded-full bg-white text-[#FF6B1A] flex items-center justify-center">
              <Phone className="w-3.5 h-3.5" />
            </span>
            <span>{BRAND.phone}</span>
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="lg:hidden inline-flex items-center justify-center p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg animate-fade-up">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#FFF4E8] text-[#FF6B1A]"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <a
              href={`tel:${BRAND.phone.replace(/\s+/g, "")}`}
              className="btn-smooth inline-flex items-center justify-center gap-2 rounded-full bg-[#FF6B1A] text-white px-4 py-2.5 text-sm font-bold"
            >
              <Phone className="w-4 h-4" />
              Call {BRAND.phone}
            </a>
            <Link
              href="/admin/login"
              onClick={() => setMobileOpen(false)}
              className="text-center text-xs font-semibold text-slate-500 py-2"
            >
              Staff / Admin Login
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
