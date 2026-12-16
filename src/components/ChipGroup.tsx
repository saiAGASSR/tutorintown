"use client";

interface ChipGroupProps {
  label: string;
  options: readonly string[];
  selected: string[];
  onChange: (next: string[]) => void;
  required?: boolean;
  helperText?: string;
}

export function ChipGroup({
  label,
  options,
  selected,
  onChange,
  required = false,
  helperText,
}: ChipGroupProps) {
  function toggle(item: string) {
    if (selected.includes(item)) {
      onChange(selected.filter((x) => x !== item));
    } else {
      onChange([...selected, item]);
    }
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 mb-2">
        <label className="text-xs font-bold text-slate-700">
          {label} {required && <span className="text-[#FF6B1A]">*</span>}
        </label>
        {helperText && (
          <span className="text-[11px] text-slate-500">{helperText}</span>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((item) => {
          const active = selected.includes(item);
          return (
            <button
              key={item}
              type="button"
              onClick={() => toggle(item)}
              aria-pressed={active}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition duration-200 ease-out motion-safe:hover:scale-[1.04] motion-safe:active:scale-[0.97] ${
                active
                  ? "bg-[#3B43DC] text-white border-[#3B43DC] shadow-sm"
                  : "bg-white text-slate-700 border-slate-300 hover:border-[#3B43DC]"
              }`}
            >
              {item}
            </button>
          );
        })}
      </div>
    </div>
  );
}
