import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-ink text-ink-foreground hover:bg-ink-hover focus-visible:outline-ink",
  secondary:
    "bg-surface-muted text-foreground hover:bg-zinc-200/80 dark:hover:bg-zinc-800 focus-visible:outline-zinc-400",
  outline:
    "border border-border bg-surface text-foreground hover:border-border-strong hover:bg-surface-muted focus-visible:outline-zinc-400",
  ghost: "text-muted hover:bg-surface-muted hover:text-foreground focus-visible:outline-zinc-400",
  danger:
    "bg-rose-600 text-white hover:bg-rose-700 dark:hover:bg-rose-500 focus-visible:outline-rose-500",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm gap-1.5",
  md: "h-10 px-5 text-sm gap-2",
  lg: "h-12 px-6 text-[15px] gap-2",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return [
    "inline-flex cursor-pointer items-center justify-center rounded-full font-medium whitespace-nowrap transition-all duration-200 active:scale-[0.98]",
    "focus-visible:outline-2 focus-visible:outline-offset-2",
    "disabled:pointer-events-none disabled:opacity-55",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={buttonClasses({ variant, size, className })}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
