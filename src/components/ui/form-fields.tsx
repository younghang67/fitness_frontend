import type { LabelHTMLAttributes, ReactNode } from "react";
export { DatePicker } from "./date-picker";
export type { DatePickerProps } from "./date-picker";
export { Dropdown } from "./dropdown";
export type { DropdownOption, DropdownProps } from "./dropdown";
export { Input, Textarea } from "./input";
export type { ControlSize, InputProps, TextareaProps } from "./input";

export function FieldLabel({ className = "", ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label className={`mb-1.5 block text-sm font-medium text-foreground ${className}`} {...props} />
  );
}

export function FieldHint({ children }: { children: ReactNode }) {
  return <p className="mt-1.5 text-xs text-muted">{children}</p>;
}

export function FieldError({ errors }: { errors?: string[] }) {
  if (!errors || errors.length === 0) {
    return null;
  }

  return (
    <ul className="mt-1.5 space-y-0.5 text-xs font-medium text-rose-600 dark:text-rose-400">
      {errors.map((err) => (
        <li key={err}>{err}</li>
      ))}
    </ul>
  );
}
