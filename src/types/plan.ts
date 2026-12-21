export type PlanGender = "male" | "female";

export type PlanExperienceLevel = "beginner" | "intermediate";

export type PlanEquipment = "none" | "basic_home" | "gym";

export type PlanFreeTime = "15_min" | "30_min" | "45_min";

export type PlanDaysPerWeek = 3 | 4 | 5;

export type PlanActivityLevel = "sedentary" | "light" | "moderate";

export type PlanImpactLevel = "low" | "medium" | "high";

export interface GeneratePlanPayload {
  gender: PlanGender;
  age: number;
  height_cm: number;
  weight_kg: number;
  experience_level: PlanExperienceLevel;
  equipment: PlanEquipment;
  free_time: PlanFreeTime;
  days_per_week: PlanDaysPerWeek;
  activity_level?: PlanActivityLevel;
}

export interface GeneratedPlanSummary {
  bmi: number;
  needs_low_impact: boolean;
  bmr: number;
  tdee: number;
  target_calories: number;
  protein_grams: number;
}

export interface GeneratedPlanExerciseDetails {
  id: number;
  name: string;
  description: string | null;
  muscle_group: string;
  equipment: PlanEquipment | string;
  impact_level: PlanImpactLevel | string;
  safe_alternative_id: number | null;
  created_at?: string;
  updated_at?: string;
}

export interface GeneratedPlanDayExercise {
  id: number;
  plan_day_id: number;
  exercise_id: number;
  sort_order: number;
  rounds: number;
  work_sec: number;
  rest_sec: number;
  created_at?: string;
  updated_at?: string;
  exercise: GeneratedPlanExerciseDetails;
}

export interface GeneratedPlanDay {
  id: number;
  fitness_plan_id: number;
  day_number: number;
  name: string;
  created_at?: string;
  updated_at?: string;
  exercises: GeneratedPlanDayExercise[];
}

export interface GeneratedPlan {
  id: number;
  user_id: number;
  plan_template_id: number;
  name: string;
  experience_level: PlanExperienceLevel | string;
  equipment: PlanEquipment | string;
  free_time: PlanFreeTime | string;
  days_per_week: PlanDaysPerWeek | number;
  bmi: number;
  needs_low_impact: boolean;
  bmr: number;
  tdee: number;
  target_calories: number;
  protein_grams: number;
  created_at?: string;
  updated_at?: string;
  days: GeneratedPlanDay[];
}

export interface GeneratedPlanResponse {
  calorie_summary: GeneratedPlanSummary;
  plan: GeneratedPlan;
}
