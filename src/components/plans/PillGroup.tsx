"use client";

import { useId } from "react";
import { FieldError } from "@/components/ui/form-fields";

export interface PillOption<T extends string | number> {
  label: string;
  value: T;
  description?: string;
}

export interface PillGroupProps<T extends string | number> {
  label: string;
  options: ReadonlyArray<PillOption<T>>;
  value: T;
  onChange: (val: T) => void;
  disabled?: boolean;
  error?: string[];
  className?: string;
}

export function PillGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  error,
  className = "",
}: PillGroupProps<T>) {
  const labelId = useId();
  const hasError = Boolean(error && error.length > 0);

  return (
    <div className={className}>
      <span id={labelId} className="mb-2 block text-sm font-medium text-foreground">
        {label}
      </span>
      <div role="group" aria-labelledby={labelId} className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = option.value === value;
          return (
            <button
              key={String(option.value)}
              type="button"
              aria-pressed={isSelected}
              disabled={disabled}
              onClick={() => onChange(option.value)}
              className={[
                "inline-flex cursor-pointer flex-col items-start rounded-full border px-4 py-2 text-sm font-medium transition-all",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                "disabled:pointer-events-none disabled:opacity-55",
                isSelected
                  ? "border-accent bg-accent text-accent-foreground shadow-xs"
                  : hasError
                    ? "border-rose-400/70 bg-surface text-foreground hover:border-rose-500 hover:bg-surface-muted"
                    : "border-border bg-surface text-foreground hover:border-accent/50 hover:bg-surface-muted",
              ].join(" ")}
            >
              <span>{option.label}</span>
              {option.description && (
                <span
                  className={`text-[11px] font-normal ${
                    isSelected ? "text-accent-foreground/85" : "text-muted"
                  }`}
                >
                  {option.description}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <FieldError errors={error} />
    </div>
  );
}
