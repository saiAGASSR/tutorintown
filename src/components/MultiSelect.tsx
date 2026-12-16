"use client";

import { ChoicePicker } from "./ChoicePicker";

export function MultiSelect({ label, options, selected, onChange, required }: {
  label: string;
  options: readonly string[];
  selected: string[];
  onChange: (next: string[]) => void;
  required?: boolean;
}) {
  return <ChoicePicker multiple {...{label, options, selected, onChange, required}} />;
}
