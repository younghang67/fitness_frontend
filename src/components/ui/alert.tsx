import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from "lucide-react";

export type AlertTone = "info" | "success" | "warning" | "error";

const TONE_STYLES: Record<AlertTone, { container: string; icon: typeof Info; iconClass: string }> =
  {
    info: {
      container:
        "border-sky-200 bg-sky-50/90 text-sky-900 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-100",
      icon: Info,
      iconClass: "text-sky-600 dark:text-sky-400",
    },
    success: {
      container:
        "border-emerald-200 bg-emerald-50/90 text-emerald-950 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-100",
      icon: CheckCircle2,
      iconClass: "text-emerald-600 dark:text-emerald-400",
    },
    warning: {
      container:
        "border-amber-200 bg-amber-50/90 text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100",
      icon: TriangleAlert,
      iconClass: "text-amber-600 dark:text-amber-400",
    },
    error: {
      container:
        "border-rose-200 bg-rose-50/90 text-rose-950 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-100",
      icon: AlertCircle,
      iconClass: "text-rose-600 dark:text-rose-400",
    },
  };

export function Alert({
  tone = "info",
  title,
  children,
  className = "",
}: {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  const style = TONE_STYLES[tone];
  const Icon = style.icon;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${style.container} ${className}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${style.iconClass}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? "mt-0.5 opacity-95" : ""}>{children}</div>
      </div>
    </div>
  );
}
