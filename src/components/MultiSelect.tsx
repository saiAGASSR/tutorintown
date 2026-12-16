"use client";

import { useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

export function MultiSelect({ label, options, selected, onChange, required }: {
  label: string;
  options: readonly string[];
  selected: string[];
  onChange: (next: string[]) => void;
  required?: boolean;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const items = Array.from(new Set([...options, ...selected]))
    .filter(item => item.toLowerCase().includes(query.trim().toLowerCase()));

  function close() {
    setOpen(false);
    setQuery("");
  }
  function done() {
    close();
    trigger.current?.focus({ preventScroll: true });
  }
  return (
    <div onBlur={event => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
    }} onKeyDown={event => {
      if (open && event.key === "Escape") done();
    }}>
      <label htmlFor={id} className="block text-xs font-bold text-slate-700 mb-1.5">
        {label} {required && <span className="text-orange-700">*</span>}
      </label>
      <button type="button" id={id} ref={trigger} aria-expanded={open} aria-controls={id + "-choices"}
        onClick={() => open ? close() : setOpen(true)}
        className="w-full min-h-11 flex items-center justify-between gap-2 text-left rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm hover:border-brand-indigo">
        <span className={"min-w-0 break-words " + (selected.length ? "text-brand-ink" : "text-slate-500")}>
          {selected.length ? selected.join(", ") : "Choose one or more"}
        </span>
        <ChevronDown className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <div hidden={!open} id={id + "-choices"} className="select-menu rounded-xl border border-indigo-200 mt-1.5 overflow-hidden shadow-sm">
        {options.length > 8 && (
          <input type="search" aria-label={`Search ${label}`} placeholder={`Search ${label.toLowerCase()}`} value={query}
            onChange={event => setQuery(event.target.value)}
            onKeyDown={event => { if (event.key === "Enter") event.preventDefault(); }}
            className="w-full min-w-0 px-3.5 py-3 bg-slate-50 text-sm border-b border-slate-200" />
        )}
        <div className="max-h-56 overflow-y-auto overscroll-contain">
          {items.map(item => (
            <label key={item} className="flex cursor-pointer gap-3 items-center px-3.5 min-h-11 py-2 text-sm hover:bg-slate-50 has-checked:bg-indigo-50 has-checked:text-brand-indigo">
              <input type="checkbox" className="size-4 shrink-0 accent-brand-indigo" checked={selected.includes(item)}
                onChange={event => onChange(event.target.checked ? [...selected, item] : selected.filter(s => s !== item))} />
              {item}
            </label>
          ))}
          {!items.length && <p className="text-sm px-3 py-3">No matches.</p>}
        </div>
        <div className="flex items-center justify-between border-t border-indigo-100 pl-3 text-sm">
          <span role="status">{selected.length} selected</span>
          <button type="button" onClick={done} className="min-h-11 px-5 font-bold text-brand-indigo">Done</button>
        </div>
      </div>
    </div>
  );
}
