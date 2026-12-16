"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

export function FooterGroup({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="max-md:border-t max-md:border-white/15">
      <h3 className="text-sm font-bold text-white md:mb-4 md:uppercase md:tracking-wider">
        <span className="hidden md:block">{title}</span>
        <button type="button" className="flex w-full items-center justify-between py-4 md:hidden"
          aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
          {title}
          <ChevronDown className={`size-5 transition-transform ${expanded ? "rotate-180" : ""}`} />
        </button>
      </h3>
      <div id={id} className="footer-links" data-expanded={expanded}>
        <div className="min-h-0 overflow-clip">
          <div className="max-md:pb-4">{children}</div>
        </div>
      </div>
    </div>
  );
}
