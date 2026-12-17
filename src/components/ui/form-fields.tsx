import type {
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

const BASE_CONTROL_CLASSES =
  "border-border bg-surface text-foreground placeholder:text-muted/70 focus:border-accent focus:ring-accent/20 block w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus:ring-3 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60";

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

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export function Input({ hasError = false, className = "", ...props }: InputProps) {
  return (
    <input
      aria-invalid={hasError || undefined}
      className={`${BASE_CONTROL_CLASSES} ${
        hasError ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20" : ""
      } ${className}`}
      {...props}
    />
  );
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

export function Select({ hasError = false, className = "", ...props }: SelectProps) {
  return (
    <select
      aria-invalid={hasError || undefined}
      className={`${BASE_CONTROL_CLASSES} ${
        hasError ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20" : ""
      } ${className}`}
      {...props}
    />
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
}

export function Textarea({ hasError = false, className = "", ...props }: TextareaProps) {
  return (
    <textarea
      aria-invalid={hasError || undefined}
      className={`${BASE_CONTROL_CLASSES} min-h-24 resize-y ${
        hasError ? "border-rose-500 focus:border-rose-500 focus:ring-rose-500/20" : ""
      } ${className}`}
      {...props}
    />
  );
}
