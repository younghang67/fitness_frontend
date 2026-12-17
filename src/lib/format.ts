import type {
  ActivityLevel,
  BmiCategory,
  ExperienceLevel,
  Gender,
  GoalStatus,
  GoalType,
  MeasurementUnit,
  UserRole,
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
