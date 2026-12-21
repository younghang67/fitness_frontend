import type {
  ActivityLevel,
  BmiCategory,
  ExperienceLevel,
  Gender,
  GoalStatus,
  GoalType,
  MeasurementUnit,
  UserRole,
  WeightTrainingSetMetrics,
  WeightUnit,
} from "../types/api";

export type BadgeTone = "emerald" | "amber" | "sky" | "rose" | "slate";

export function formatNumber(value: number, maxFractionDigits = 2): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: maxFractionDigits,
  }).format(value);
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) {
    return "—";
  }

  const normalized = dateString.includes("T") ? dateString : `${dateString}T00:00:00Z`;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    return dateString;
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

const UNIT_SUFFIXES: Record<MeasurementUnit, string> = {
  kg: "kg",
  lb: "lb",
  reps: "reps",
  seconds: "s",
  minutes: "min",
  meters: "m",
  kilometers: "km",
};

export function formatGoalValue(value: number, unit: MeasurementUnit): string {
  return `${formatNumber(value)} ${UNIT_SUFFIXES[unit]}`;
}

export function formatGoalType(type: GoalType): string {
  return type === "weight" ? "Weight" : "Personal Record";
}

export function formatGender(gender: Gender | null): string {
  switch (gender) {
    case "male":
      return "Male";
    case "female":
      return "Female";
    case "non_binary":
      return "Non-binary";
    case "prefer_not_to_say":
      return "Prefer not to say";
    default:
      return "Not specified";
  }
}

export function formatActivityLevel(level: ActivityLevel): string {
  switch (level) {
    case "sedentary":
      return "Sedentary (1.2x)";
    case "lightly_active":
      return "Lightly Active (1.375x)";
    case "moderately_active":
      return "Moderately Active (1.55x)";
    case "very_active":
      return "Very Active (1.725x)";
    case "extra_active":
      return "Extra Active (1.9x)";
  }
}

export function formatExperienceLevel(level: ExperienceLevel): string {
  switch (level) {
    case "beginner":
      return "Beginner";
    case "intermediate":
      return "Intermediate";
    case "advanced":
      return "Advanced";
  }
}

export function getUserRoleMeta(role: UserRole | undefined): { label: string; tone: BadgeTone } {
  if (role === "admin") {
    return { label: "Admin", tone: "amber" };
  }
  return { label: "Member", tone: "slate" };
}

export function getUserStatusMeta(isActive: boolean | undefined): {
  label: string;
  tone: BadgeTone;
} {
  if (isActive === false) {
    return { label: "Deactivated", tone: "rose" };
  }
  return { label: "Active", tone: "emerald" };
}

export function getBmiCategoryMeta(category: BmiCategory): { label: string; tone: BadgeTone } {
  switch (category) {
    case "underweight":
      return { label: "Underweight", tone: "sky" };
    case "normal":
      return { label: "Normal", tone: "emerald" };
    case "overweight":
      return { label: "Overweight", tone: "amber" };
    case "obese":
      return { label: "Obese", tone: "rose" };
  }
}

export function getGoalStatusMeta(status: GoalStatus): { label: string; tone: BadgeTone } {
  switch (status) {
    case "active":
      return { label: "Active", tone: "sky" };
    case "achieved":
      return { label: "Achieved", tone: "emerald" };
    case "paused":
      return { label: "Paused", tone: "amber" };
    case "abandoned":
      return { label: "Abandoned", tone: "slate" };
  }
}

export function formatDateTime(dateString: string | null | undefined): string {
  if (!dateString) {
    return "—";
  }

  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) {
    return dateString;
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "UTC",
  }).format(parsed);
}

export function toDateTimeLocalValue(dateString: string | null | undefined): string {
  if (!dateString) {
    return "";
  }

  const parsed = new Date(dateString);
  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  const year = parsed.getUTCFullYear();
  const month = String(parsed.getUTCMonth() + 1).padStart(2, "0");
  const day = String(parsed.getUTCDate()).padStart(2, "0");
  const hours = String(parsed.getUTCHours()).padStart(2, "0");
  const minutes = String(parsed.getUTCMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function formatWeightLoad(weight: number, unit: WeightUnit): string {
  if (weight === 0) {
    return "Bodyweight";
  }
  return `${formatNumber(weight)} ${unit}`;
}

export function formatRestDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) {
    return "—";
  }
  if (seconds < 60) {
    return `${seconds}s`;
  }
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return remaining === 0 ? `${minutes}m` : `${minutes}m ${remaining}s`;
}

export function getRpeMeta(rpe: number | null | undefined): {
  label: string;
  tone: BadgeTone;
} | null {
  if (rpe === null || rpe === undefined) {
    return null;
  }
  const formatted = `RPE ${formatNumber(rpe, 1)}`;
  if (rpe >= 9) {
    return { label: formatted, tone: "rose" };
  }
  if (rpe >= 7.5) {
    return { label: formatted, tone: "amber" };
  }
  if (rpe >= 5) {
    return { label: formatted, tone: "sky" };
  }
  return { label: formatted, tone: "emerald" };
}

export function computeTrainingSetPreviewMetrics(
  weight: number,
  reps: number
): WeightTrainingSetMetrics {
  const safeWeight = Number.isFinite(weight) && weight >= 0 ? weight : 0;
  const safeReps = Number.isFinite(reps) && reps >= 1 ? Math.floor(reps) : 0;

  if (safeReps <= 0) {
    return { volume: 0, estimated_one_rep_max: null };
  }

  const volume = Math.round(safeWeight * safeReps * 100) / 100;
  if (safeWeight === 0) {
    return { volume: 0, estimated_one_rep_max: null };
  }

  const rawOneRm = safeReps === 1 ? safeWeight : safeWeight * (1 + safeReps / 30);
  const estimated_one_rep_max = Math.round(rawOneRm * 100) / 100;

  return { volume, estimated_one_rep_max };
}

/**
 * Ensures post-login redirect targets stay on-origin and never redirect to open URLs.
 */
export function getSafeRedirectPath(
  nextPath: string | null | undefined,
  fallback = "/dashboard"
): string {
  if (!nextPath) {
    return fallback;
  }

  const trimmed = nextPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }

  if (trimmed === "/login" || trimmed === "/register" || trimmed.startsWith("/api/")) {
    return fallback;
  }

  return trimmed;
}
