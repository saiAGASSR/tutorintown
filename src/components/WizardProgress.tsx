"use client";

import { useEffect, useRef } from "react";

export function WizardProgress({ step, labels }: { step: number; labels: string[] }) {
  const progress = useRef<HTMLDivElement>(null);
  const previous = useRef(step);

  useEffect(() => {
    if (step === previous.current) return;
    previous.current = step;
    // Leave initial page entry alone. On step changes, let the document's
    // scroll behavior handle the user's reduced motion preference.
    progress.current?.focus({ preventScroll: true });
    progress.current?.scrollIntoView({ block: "start" });
  }, [step]);

  const status = `Step ${step} of ${labels.length}`;
  return (
    <div
      ref={progress}
      role="group"
      aria-label={`${status}, ${labels[step - 1]}`}
      tabIndex={-1}
      className="mb-5 sm:mb-7 scroll-mt-20 lg:scroll-mt-24 rounded-md focus:outline-none"
    >
      <div aria-hidden="true" className="sm:hidden flex justify-between gap-2 mb-2 text-sm font-bold">
        <span className="text-brand-indigo">{labels[step - 1]}</span>
        <span className="text-slate-600">{status}</span>
      </div>
      <ol className="flex gap-2">
        {labels.map((label, index) => {
          const current = step === index + 1;
          const done = step > index + 1;
          return (
            <li key={label} aria-current={current ? "step" : undefined}
              className={`flex-1 text-center text-xs font-bold ${current ? "text-brand-indigo" : done ? "text-emerald-700" : "text-slate-600"}`}>
              <div className="rounded-full bg-slate-200">
                <div className={`step-meter h-1.5 rounded-full ${current ? "is-current bg-brand-indigo" : done ? "bg-emerald-500" : ""}`} />
              </div>
              <span className="max-sm:sr-only block mt-2">{index + 1}. {label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
