"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { trackEvent } from "@/lib/analytics-client";

export interface FaqDisplayItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FaqDisplayItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className={`card-interactive-sm rounded-2xl border bg-white overflow-hidden ${
              isOpen
                ? "border-indigo-200 shadow-sm"
                : "border-slate-200 hover:border-indigo-200"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                const opening = !isOpen;
                setOpenId(opening ? item.id : null);
                if (opening) {
                  trackEvent({
                    eventType: "FAQ_TOGGLE",
                    elementId: `faq_${item.id}`,
                    elementText: item.question,
                    metadata: { category: item.category },
                  });
                }
              }}
              aria-expanded={isOpen}
              className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors duration-200"
            >
              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#3B43DC] bg-indigo-50 px-2 py-0.5 rounded-full mr-2">
                  {item.category}
                </span>
                <span className="font-bold text-[#171B36] text-sm sm:text-base">
                  {item.question}
                </span>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-300 ease-out ${
                  isOpen ? "rotate-180 text-[#FF6B1A]" : ""
                }`}
              />
            </button>
            <div
              className={`grid transition-all duration-300 ease-out ${
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {item.answer}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
