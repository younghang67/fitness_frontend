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
      className={`h-1.5 w-full overflow-hidden rounded-full bg-surface-muted ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-700 ease-out ${
          achieved ? "bg-accent" : "bg-foreground"
        }`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
