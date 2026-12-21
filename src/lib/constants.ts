import type {
  ActivityLevel,
  ExperienceLevel,
  Gender,
  GoalDirection,
  GoalStatus,
  GoalType,
  MeasurementUnit,
  UserRole,
  UserStatus,
  WeightUnit,
} from "@/types/api";

export const USER_ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: "member", label: "Member" },
  { value: "admin", label: "Admin" },
];

export const USER_STATUS_OPTIONS: { value: UserStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "deactivated", label: "Deactivated" },
];

export const GENDER_OPTIONS: { value: Gender; label: string }[] = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "non_binary", label: "Non-binary" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

export const ACTIVITY_LEVEL_OPTIONS: {
  value: ActivityLevel;
  label: string;
  multiplier: string;
  description: string;
}[] = [
  {
    value: "sedentary",
    label: "Sedentary",
    multiplier: "1.2x",
    description: "Desk job with little or no formal exercise",
  },
  {
    value: "lightly_active",
    label: "Lightly Active",
    multiplier: "1.375x",
    description: "Light exercise or sports 1-3 days per week",
  },
  {
    value: "moderately_active",
    label: "Moderately Active",
    multiplier: "1.55x",
    description: "Moderate exercise 3-5 days per week",
  },
  {
    value: "very_active",
    label: "Very Active",
    multiplier: "1.725x",
    description: "Hard training or sports 6-7 days per week",
  },
  {
    value: "extra_active",
    label: "Extra Active",
    multiplier: "1.9x",
    description: "Intense daily training or physically demanding work",
  },
];

export const EXPERIENCE_LEVEL_OPTIONS: {
  value: ExperienceLevel;
  label: string;
  description: string;
}[] = [
  { value: "beginner", label: "Beginner", description: "Building foundational habits & form" },
  { value: "intermediate", label: "Intermediate", description: "Consistent structured training" },
  { value: "advanced", label: "Advanced", description: "Periodized performance programming" },
];

export const GOAL_TYPE_OPTIONS: { value: GoalType; label: string; description: string }[] = [
  {
    value: "weight",
    label: "Weight Goal",
    description: "Body weight target that auto-syncs when your profile weight changes",
  },
  {
    value: "personal_record",
    label: "Personal Record (PR)",
    description: "Track strength, reps, endurance, or distance milestones per exercise",
  },
];

export const GOAL_DIRECTION_OPTIONS: { value: GoalDirection; label: string }[] = [
  { value: "increase", label: "Increase (reach or exceed target)" },
  { value: "decrease", label: "Decrease (reach or go below target)" },
];

export const GOAL_STATUS_OPTIONS: { value: GoalStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "achieved", label: "Achieved" },
  { value: "paused", label: "Paused" },
  { value: "abandoned", label: "Abandoned" },
];

export const WEIGHT_UNIT_OPTIONS: { value: WeightUnit; label: string }[] = [
  { value: "kg", label: "Kilograms (kg)" },
  { value: "lb", label: "Pounds (lb)" },
];

export const ALL_UNIT_OPTIONS: { value: MeasurementUnit; label: string }[] = [
  { value: "kg", label: "Kilograms (kg)" },
  { value: "lb", label: "Pounds (lb)" },
  { value: "reps", label: "Repetitions (reps)" },
  { value: "seconds", label: "Seconds (sec)" },
  { value: "minutes", label: "Minutes (min)" },
  { value: "meters", label: "Meters (m)" },
  { value: "kilometers", label: "Kilometers (km)" },
];

export function getUnitOptionsForGoalType(
  type: GoalType
): { value: MeasurementUnit; label: string }[] {
  return type === "weight" ? WEIGHT_UNIT_OPTIONS : ALL_UNIT_OPTIONS;
}
