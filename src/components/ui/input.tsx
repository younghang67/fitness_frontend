"use client";

import { useRef, useState } from "react";
import type { InputHTMLAttributes, ReactNode, Ref, TextareaHTMLAttributes } from "react";
import { Eye, EyeOff, Search, X } from "lucide-react";

export type ControlSize = "sm" | "md" | "lg";

const INPUT_SIZE_CLASSES: Record<ControlSize, { wrapper: string; input: string }> = {
  sm: { wrapper: "h-9 rounded-lg text-xs", input: "px-3 text-xs" },
  md: { wrapper: "h-10.5 rounded-xl text-sm", input: "px-3.5 text-sm" },
  lg: { wrapper: "h-12 rounded-xl text-base", input: "px-4 text-base" },
};

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
  inputSize?: ControlSize;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  prefix?: string;
  suffix?: string;
  clearable?: boolean;
  showPasswordToggle?: boolean;
  onClear?: () => void;
  wrapperClassName?: string;
  ref?: Ref<HTMLInputElement>;
}

function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (!ref) return;
  if (typeof ref === "function") {
    ref(value);
  } else {
    (ref as { current: T | null }).current = value;
  }
}

export function Input({
  hasError = false,
  inputSize = "md",
  leadingIcon,
  trailingIcon,
  prefix,
  suffix,
  clearable,
  showPasswordToggle,
  onClear,
  wrapperClassName = "",
  className = "",
  type = "text",
  value,
  defaultValue,
  onChange,
  disabled,
  readOnly,
  ref,
  ...props
}: InputProps) {
  const internalRef = useRef<HTMLInputElement>(null);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [uncontrolledHasValue, setUncontrolledHasValue] = useState(() =>
    defaultValue !== undefined && defaultValue !== null ? String(defaultValue).length > 0 : false
  );

  const isControlled = value !== undefined;
  const hasValue = isControlled ? value !== null && String(value).length > 0 : uncontrolledHasValue;

  const isPassword = type === "password";
  const isSearch = type === "search";
  const enablePasswordToggle = showPasswordToggle ?? isPassword;
  const enableClear = (clearable ?? isSearch) && !disabled && !readOnly && hasValue;

  const resolvedType = isPassword && passwordVisible ? "text" : type;
  const resolvedLeadingIcon =
    leadingIcon ??
    (isSearch ? <Search className="h-4 w-4 text-muted/80" aria-hidden="true" /> : null);

  const sizeTokens = INPUT_SIZE_CLASSES[inputSize];

  const handleChange: React.ChangeEventHandler<HTMLInputElement> = (event) => {
    if (!isControlled) {
      setUncontrolledHasValue(event.target.value.length > 0);
    }
    onChange?.(event);
  };

  const handleClear = () => {
    const el = internalRef.current;
    if (el) {
      const valueSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      valueSetter?.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.focus();
    }
    if (!isControlled) {
      setUncontrolledHasValue(false);
    }
    onClear?.();
  };

  const hasLeading = Boolean(resolvedLeadingIcon || prefix);
  const hasTrailing = Boolean(
    trailingIcon || suffix || enableClear || (isPassword && enablePasswordToggle)
  );

  return (
    <div
      className={[
        "group relative flex w-full items-center border bg-surface text-foreground shadow-2xs transition-all duration-150",
        sizeTokens.wrapper,
        disabled
          ? "cursor-not-allowed opacity-60"
          : hasError
            ? "border-rose-500 focus-within:border-rose-500 focus-within:ring-4 focus-within:ring-rose-500/15"
            : "border-border focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/15 hover:border-slate-300 dark:hover:border-slate-700",
        wrapperClassName,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {hasLeading && (
        <div className="pointer-events-none flex shrink-0 items-center gap-1.5 pl-3 text-muted">
          {resolvedLeadingIcon && (
            <span className="flex items-center justify-center transition-colors group-focus-within:text-accent">
              {resolvedLeadingIcon}
            </span>
          )}
          {prefix && (
            <span className="text-xs font-semibold tracking-wide text-muted select-none">
              {prefix}
            </span>
          )}
        </div>
      )}

      <input
        ref={(node) => {
          internalRef.current = node;
          assignRef(ref, node);
        }}
        type={resolvedType}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={hasError || undefined}
        className={[
          "h-full min-w-0 flex-1 bg-transparent text-foreground placeholder:text-muted/65 focus:outline-none disabled:cursor-not-allowed",
          type === "number" ? "font-mono tabular-nums" : "",
          sizeTokens.input,
          hasLeading ? "pl-2" : "",
          hasTrailing ? "pr-2" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        {...props}
      />

      {hasTrailing && (
        <div className="flex shrink-0 items-center gap-1 pr-2.5">
          {enableClear && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear input"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          {isPassword && enablePasswordToggle && !disabled && (
            <button
              type="button"
              onClick={() => setPasswordVisible((prev) => !prev)}
              aria-label={passwordVisible ? "Hide password" : "Show password"}
              aria-pressed={passwordVisible}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
            >
              {passwordVisible ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          )}

          {suffix && (
            <span className="pointer-events-none rounded-md bg-surface-muted px-1.5 py-0.5 font-mono text-[11px] font-semibold text-muted select-none">
              {suffix}
            </span>
          )}

          {trailingIcon && (
            <span className="pointer-events-none flex items-center justify-center text-muted">
              {trailingIcon}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean;
  ref?: Ref<HTMLTextAreaElement>;
}

export function Textarea({ hasError = false, className = "", ref, ...props }: TextareaProps) {
  return (
    <textarea
      ref={ref}
      aria-invalid={hasError || undefined}
      className={[
        "block min-h-24 w-full resize-y rounded-xl border bg-surface px-3.5 py-2.5 text-sm text-foreground shadow-2xs transition-all duration-150",
        "placeholder:text-muted/65 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60",
        hasError
          ? "border-rose-500 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/15"
          : "border-border hover:border-slate-300 focus:border-accent focus:ring-4 focus:ring-accent/15 dark:hover:border-slate-700",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}
