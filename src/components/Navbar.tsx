"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, Menu, Phone, ShieldCheck, X } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { VoiceSwitch } from "./CharacterDialogue";
import { FloatingWhatsApp } from "./FloatingWhatsApp";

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

const phoneHref = `tel:${BRAND.phone.replace(/\s+/g, "")}`;

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const desktop = window.matchMedia("(min-width: 64rem)");
    function closeMenu() { setMobileOpen(false); }
    desktop.addEventListener("change", closeMenu);
    function closeOutside(event: Event) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) {
        setMobileOpen(false);
      }
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        toggle.current?.focus();
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      desktop.removeEventListener("change", closeMenu);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileOpen]);

  const links = NAV_LINKS.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      transitionTypes={href === "/" ? ["return"] : undefined}
      aria-current={pathname === href || pathname.startsWith(href + "/") ? "page" : undefined}
      onClick={() => setMobileOpen(false)}
      className="nav-item relative block py-3 px-3 lg:px-0 rounded-xl text-sm lg:max-xl:text-[13px] font-semibold text-slate-700 hover:text-brand-indigo aria-[current]:text-brand-indigo max-lg:aria-[current]:bg-indigo-50 transition-colors"
    >
      {label}
    </Link>
  ));

  return (
    <header ref={header} className="site-header sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-[0_1px_0_#171b3612]">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 h-16 lg:h-[4.75rem] flex items-center justify-between gap-2 whitespace-nowrap">
        <Link href="/" transitionTypes={["return"]} onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 shrink-0 group">
          <span className="size-10 rounded-[14px] bg-brand-orange text-white grid place-items-center shadow-sm group-hover:bg-brand-orange-hover motion-safe:group-hover:-rotate-12 transition-transform duration-300">
            <GraduationCap className="size-6" />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-brand-ink">{BRAND.name}</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-3 xl:gap-4" aria-label="Main navigation">
          {links}
        </nav>

        <div className="flex items-center gap-2 xl:gap-4 ml-auto lg:ml-0 shrink-0">
          {pathname === "/" && <VoiceSwitch />}
          <FloatingWhatsApp inHeader />
          <a href="/parent" title="Parent login"
            className="hidden md:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-brand-indigo px-2 py-3 rounded-lg hover:bg-slate-100 transition-colors">
            <ShieldCheck className="size-4" />
            Parent login
          </a>
          <a href={phoneHref} aria-label={`Call ${BRAND.phone}`}
            className="header-call btn-smooth inline-flex items-center justify-center gap-2 rounded-full bg-indigo-50 text-brand-indigo size-11 md:w-auto md:px-4 md:bg-brand-indigo md:hover:bg-brand-indigo-dark md:text-white text-sm font-bold lg:max-xl:w-11 lg:max-xl:px-0">
            <Phone className="size-[18px]" />
            <span className="hidden md:inline lg:max-xl:hidden">{BRAND.phone}</span>
          </a>
        </div>

        <button
          ref={toggle}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls={mobileOpen ? "mobile-navigation" : undefined}
          aria-label="Toggle navigation menu"
          className="lg:hidden grid place-items-center size-11 rounded-full text-slate-700 hover:bg-slate-100 transition-colors"
        >
          {mobileOpen ? <X /> : <Menu />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Main navigation"
          className="mobile-drawer lg:hidden absolute top-full right-0 w-full sm:max-w-sm overflow-y-auto overscroll-contain border-t border-slate-100 bg-white p-4 space-y-1 shadow-xl rounded-b-3xl"
        >
          <a href="/parent" onClick={() => setMobileOpen(false)} className="block p-3 font-bold text-brand-indigo">Parent login</a>
          {links}
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            <a href={phoneHref} className="btn-smooth inline-flex items-center justify-center gap-2 rounded-full bg-brand-indigo text-white px-4 py-3 text-sm font-bold">
              <Phone className="size-4" />
              Call {BRAND.phone}
            </a>
            <Link href="/admin/login" onClick={() => setMobileOpen(false)} className="text-center text-xs font-semibold text-slate-600 py-3">
              Staff / Admin Login
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
