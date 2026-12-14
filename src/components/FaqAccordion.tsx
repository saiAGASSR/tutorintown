"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { trackEvent } from "@/lib/analytics-client";

export interface FaqDisplayItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export function FaqAccordion({ items }: { items: FaqDisplayItem[] }) {
  const id = useId();
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const panel = id + item.id;
        const isOpen = openId === item.id;
        return (
          <div
            key={item.id}
            className={`card-interactive-sm rounded-2xl border bg-white focus-within:ring-2 focus-within:ring-brand-indigo ${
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
              aria-controls={panel}
              className="w-full cursor-pointer rounded-2xl px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors duration-200"
            >
              <span className="grid justify-items-start gap-1.5">
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#3B43DC] bg-indigo-50 px-2 py-0.5 rounded-full mr-2">
                  {item.category}
                </span>
                <span className="font-bold text-[#171B36] text-sm sm:text-base">
                  {item.question}
                </span>
              </span>
              <ChevronDown
                className={`size-7 p-1 rounded-full shrink-0 transition-[rotate,background-color] duration-300 ease-out ${
                  isOpen ? "rotate-180 bg-brand-indigo text-white" : "bg-indigo-50 text-brand-indigo"
                }`}
              />
            </button>
            <div
              id={panel}
              aria-hidden={!isOpen}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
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
