"use client";

import { ChoicePicker } from "./ChoicePicker";

interface SearchableSelectProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: readonly string[];
  placeholder?: string;
  required?: boolean;
  allowCustom?: boolean;
}

export function SearchableSelect({value, onChange, ...props}: SearchableSelectProps) {
  return <ChoicePicker {...props} selected={value ? [value] : []} onChange={values=>onChange(values[0] || "")} />;
}
