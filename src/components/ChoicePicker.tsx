"use client";

import { useEffect, useId, useRef, useState } from "react";
import { BookOpen, Check, ChevronDown, Clock3, GraduationCap, Landmark, MapPin, Search, X } from "lucide-react";

type Props = {
  label: string;
  required?: boolean;
  options: readonly string[];
  selected: string[];
  onChange: (items: string[]) => void;
  multiple?: boolean;
  allowCustom?: boolean;
  placeholder?: string;
};

export function ChoicePicker({label, required, options, selected, onChange, multiple, allowCustom, placeholder}: Props) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const slots = /time slots/i.test(label);
  const subject = /subject/i.test(label);
  const Icon = slots ? Clock3 : subject ? BookOpen : /board/i.test(label) ? Landmark : /class|grade/i.test(label) ? GraduationCap : MapPin;
  const search = options.length > 8 || allowCustom;
  const term = query.trim().toLowerCase();
  const items = [...new Set([...options, ...selected])].filter(v=>v.toLowerCase().includes(term));
  const custom = allowCustom && term.length >= 2 && !items.some(v=>v.toLowerCase() === term);

  function close(restore = false) {
    setOpen(false);
    setQuery("");
    if (restore) trigger.current?.focus({preventScroll:true});
  }
  useEffect(() => {
    if (!open) return;
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) close();
    }
    document.addEventListener("pointerdown", outside);
    const panel = root.current?.querySelector<HTMLElement>(".select-menu");
    if (panel && panel.getBoundingClientRect().bottom > window.innerHeight - 12) {
      panel.scrollIntoView({block:"nearest"});
    }
    if (window.matchMedia("(pointer:fine)").matches) panel?.querySelector("input")?.focus({preventScroll:true});
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  useEffect(() => {
    if (!open || !multiple || window.matchMedia("(min-width:640px)").matches) return;
    const panel = root.current?.querySelector<HTMLElement>(".select-menu");
    if (panel && panel.getBoundingClientRect().bottom > window.innerHeight - 12 && !query) {
      panel.scrollIntoView({ block: "nearest" });
    }
  }, [open, multiple, selected.length, query]);

  function pick(item: string) {
    if (!multiple) {
      onChange([item]);
      close(true);
    } else {
      onChange(selected.includes(item) ? selected.filter(v=>v !== item) : [...selected, item]);
    }
  }
  return (
    <div ref={root} className="relative min-w-0" onKeyDown={e=>{
      if (e.key === "Escape" && open) { e.preventDefault(); close(true); }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!open) { setOpen(true); return; }
        const choices = Array.from(root.current?.querySelectorAll<HTMLButtonElement>("[data-choice]") || []);
        const i = choices.indexOf(document.activeElement as HTMLButtonElement);
        choices[e.key === "ArrowDown" ? (i+1)%choices.length : i <= 0 ? choices.length-1 : i-1]?.focus();
      }
    }} onBlur={e=>{if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close();}}>
      <div className="flex justify-between items-center mb-2">
        <label id={id+"-label"} htmlFor={id} className="font-bold text-[13px] text-slate-700">
          {label} {required && <span className="text-orange-600">*</span>}
        </label>
        {multiple && <span className="text-xs text-slate-500">{selected.length ? selected.length+" selected" : "Select multiple"}</span>}
      </div>
      <div className={`relative flex min-h-12 items-center gap-2 rounded-xl border bg-white pl-3.5 pr-3 transition-shadow ${open ? "border-brand-indigo ring-4 ring-indigo-50" : "border-slate-300 hover:border-indigo-400"}`}>
        <Icon aria-hidden className={`size-[18px] shrink-0 ${open || selected.length ? "text-brand-indigo" : "text-slate-400"}`} />
        <button ref={trigger} type="button" id={id} aria-expanded={open} aria-controls={open ? id+"-panel" : undefined}
          aria-label={label + (selected.length ? ", " + selected.join(", ") : "")} onClick={()=>open ? close() : setOpen(true)}
          className="absolute inset-0 w-full rounded-xl flex items-center justify-end pr-3">
          <ChevronDown aria-hidden className={`size-4 text-slate-500 transition-transform ${open?"rotate-180":""}`}/>
        </button>
        <div className="flex flex-1 min-w-0 flex-wrap items-center gap-1.5 py-2 pr-6 text-sm pointer-events-none">
          {!selected.length && <span className="text-slate-500">{placeholder || (slots ? "Choose time slots" : subject ? "Choose subjects" : "Choose one or more")}</span>}
          {selected.map(v=>multiple ?
            <span key={v} className="flex max-w-full items-center rounded-lg bg-indigo-50 pl-2.5 text-xs font-bold text-indigo-800">
              <span className="min-w-0 break-words">{v}</span>
              <button type="button" aria-label={"Remove "+v} className="relative pointer-events-auto p-2 rounded-lg hover:bg-indigo-100"
                onClick={()=>{trigger.current?.focus({preventScroll:true});pick(v);}}><X className="size-3.5"/></button>
            </span> : <span key={v} className="break-words font-semibold">{v}</span>)}
        </div>
      </div>
      {open && <div id={id+"-panel"} role="group" aria-labelledby={id+"-label"}
        className="select-menu mt-2 scroll-mb-5 w-full rounded-2xl border border-indigo-100 bg-white p-2 shadow-[0_12px_35px_-9px_#20286f38] sm:absolute sm:z-40">
        {search && <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-100 rounded-xl px-3 mb-2">
          <Search aria-hidden className="size-4 shrink-0 text-slate-500"/>
          <input type="search" value={query} aria-label={"Search "+label} placeholder={subject?"Search subjects":"Search "+label.toLowerCase()}
            className="py-2.5 min-w-0 w-full bg-transparent text-sm outline-none" onChange={e=>setQuery(e.target.value)}
            onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();if(items.length===1)pick(items[0]);else if(!items.length && custom)pick(query.trim());}}}/>
        </div>}
        <div className={`grid gap-1.5 overflow-y-auto overscroll-contain max-h-[min(16rem,36dvh)] [scrollbar-width:thin] ${multiple ? "sm:grid-cols-2" : ""}`}>
          {items.map(v=>{
            const checked=selected.includes(v);
            const [name,time]=slots ? v.split(" (") : [v];
            return <button key={v} data-choice type="button" role={multiple?"checkbox":undefined}
              aria-checked={multiple?checked:undefined} aria-pressed={multiple?undefined:checked}
              onClick={()=>pick(v)} className={`flex items-center gap-3 rounded-xl min-h-11 px-3 py-2 text-left text-sm transition-colors ${checked?"bg-indigo-50 text-indigo-800 font-bold":"hover:bg-slate-50 text-slate-700"}`}>
              {multiple && <span className={`grid place-items-center size-[18px] rounded-md border shrink-0 ${checked?"bg-brand-indigo border-brand-indigo":"bg-white border-slate-300"}`}>{checked && <Check className="size-3.5 text-white" strokeWidth={3}/>}</span>}
              <span className="min-w-0 break-words">{name}{time && <span className="block text-xs font-medium text-slate-500">{time.replace(")","")}</span>}</span>
              {!multiple && checked && <Check className="ml-auto size-4 shrink-0"/>}
            </button>;
          })}
          {custom && <button data-choice type="button" className="rounded-xl px-3 py-3 text-left text-sm font-bold text-brand-indigo hover:bg-indigo-50 break-all" onClick={()=>pick(query.trim())}>Use “{query.trim()}”</button>}
          {!items.length && !custom && <p className="col-span-full text-center text-sm text-slate-500 p-4">No matches. Try a shorter search.</p>}
        </div>
        {multiple && <div className="flex gap-2 justify-between items-center pt-2 mt-2 border-t border-slate-100">
          <button type="button" onClick={()=>onChange([])} disabled={!selected.length} className="px-3 text-sm font-semibold text-slate-600 disabled:opacity-40 hover:text-brand-indigo">Clear all</button>
          <button type="button" onClick={()=>close(true)} className="rounded-xl bg-brand-indigo hover:bg-brand-indigo-dark py-2.5 px-6 text-sm font-bold text-white">Done</button>
        </div>}
      </div>}
    </div>
  );
}
