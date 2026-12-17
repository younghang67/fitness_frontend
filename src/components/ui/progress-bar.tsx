export function ProgressBar({
  percentage,
  achieved = false,
  className = "",
}: {
  percentage: number;
  achieved?: boolean;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(percentage) ? percentage : 0));

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`h-2.5 w-full overflow-hidden rounded-full bg-surface-muted ${className}`}
    >
      <div
        className={`h-full rounded-full transition-all duration-500 ${
          achieved
            ? "bg-gradient-to-r from-emerald-500 to-lime-400"
            : "bg-gradient-to-r from-emerald-600 to-emerald-400"
        }`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
