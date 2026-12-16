"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";

interface SearchableSelectProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: readonly string[];
  placeholder?: string;
  required?: boolean;
  allowCustom?: boolean;
}

export function SearchableSelect({
  label,
  value,
  onChange,
  options,
  placeholder = "Select an option...",
  required = false,
  allowCustom = false,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filtered = options.filter((opt) =>
    opt.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div ref={containerRef} className="relative">
      <label className="block text-xs font-bold text-slate-700 mb-1.5">
        {label} {required && <span className="text-[#FF6B1A]">*</span>}
      </label>

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-left hover:border-[#3B43DC] focus:outline-none focus:ring-2 focus:ring-[#3B43DC]"
      >
        <span className={value ? "text-[#171B36] font-medium" : "text-slate-500"}>
          {value || placeholder}
        </span>
        <span className="flex items-center gap-1 shrink-0">
          {value && (
            <span
              role="button"
              tabIndex={0}
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.stopPropagation();
                  onChange("");
                }
              }}
              className="p-0.5 text-slate-400 hover:text-slate-700"
              aria-label={`Clear ${label}`}
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown className="w-4 h-4 text-slate-400" />
        </span>
      </button>

      {open && (
        <div className="select-menu absolute z-30 mt-1.5 w-full rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-100 bg-slate-50">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}...`}
              className="min-w-0 w-full bg-transparent text-sm focus:outline-none"
              autoFocus
            />
          </div>

          <div className="max-h-52 overflow-y-auto py-1">
            {filtered.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  onChange(opt);
                  setQuery("");
                  setOpen(false);
                }}
                className={`w-full text-left px-3.5 py-2 text-sm transition ${
                  opt === value
                    ? "bg-[#FFF4E8] text-[#FF6B1A] font-bold"
                    : "text-slate-700 hover:bg-indigo-50"
                }`}
              >
                {opt}
              </button>
            ))}

            {filtered.length === 0 && !allowCustom && (
              <p className="px-3.5 py-2.5 text-xs text-slate-500">
                No matching options found.
              </p>
            )}

            {allowCustom && query.trim().length >= 2 && (
              <button
                type="button"
                onClick={() => {
                  onChange(query.trim());
                  setQuery("");
                  setOpen(false);
                }}
                className="w-full text-left px-3.5 py-2 text-sm font-semibold text-[#3B43DC] hover:bg-indigo-50 border-t border-slate-100"
              >
                Use &ldquo;{query.trim()}&rdquo;
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
