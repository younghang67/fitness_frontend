export type UserRole = "admin" | "member";

export type UserStatus = "active" | "deactivated";

export type Gender = "male" | "female" | "non_binary" | "prefer_not_to_say";

export type ActivityLevel =
  "sedentary" | "lightly_active" | "moderately_active" | "very_active" | "extra_active";

export type ExperienceLevel = "beginner" | "intermediate" | "advanced";

export type GoalType = "weight" | "personal_record";

export type GoalDirection = "increase" | "decrease";

export type GoalStatus = "active" | "achieved" | "paused" | "abandoned";

export type WeightUnit = "kg" | "lb";

export type PersonalRecordUnit =
  WeightUnit | "reps" | "seconds" | "minutes" | "meters" | "kilometers";

export type MeasurementUnit = PersonalRecordUnit;

export type BmiCategory = "underweight" | "normal" | "overweight" | "obese";

export interface ProfileMetrics {
  age: number;
  bmi: number;
  bmi_category: BmiCategory;
  bmr: number;
  tdee: number;
}

export interface UserProfile {
  id: number;
  user_id: number;
  date_of_birth: string;
  height_cm: number;
  weight_kg: number;
  body_fat_percentage: number | null;
  neck_circumference: number | null;
  waist_circumference: number | null;
  hip_circumference: number | null;
  gender: Gender | null;
  activity_level: ActivityLevel;
  experience_level: ExperienceLevel;
  metrics: ProfileMetrics;
  created_at: string;
  updated_at: string;
}

export interface UserSummary {
  id: number;
  name: string;
  email: string;
}

export interface UserAutocompleteItem {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  roles?: UserRole[];
  is_active?: boolean;
  deactivated_at?: string | null;
  email_verified_at: string | null;
  profile?: UserProfile | null;
  goals?: UserGoal[];
  goals_count?: number;
  weight_training_sets?: WeightTrainingSet[];
  weight_training_sets_count?: number;
  created_at: string;
  updated_at: string;
}

export interface WeightTrainingSetMetrics {
  volume: number;
  estimated_one_rep_max: number | null;
}

export interface WeightTrainingSet {
  id: number;
  user_id: number;
  user?: UserSummary;
  exercise_name: string;
  set_number: number;
  reps: number;
  weight: number;
  weight_unit: WeightUnit;
  rpe: number | null;
  rest_seconds: number | null;
  performed_at: string;
  notes: string | null;
  metrics: WeightTrainingSetMetrics;
  created_at: string;
  updated_at: string;
}

export interface GoalProgress {
  progress_percentage: number;
  remaining_value: number;
  is_achieved: boolean;
}

export interface UserGoal {
  id: number;
  user_id: number;
  user?: UserSummary;
  type: GoalType;
  title: string;
  exercise_name: string | null;
  direction: GoalDirection;
  start_value: number;
  current_value: number;
  target_value: number;
  unit: MeasurementUnit;
  status: GoalStatus;
  target_date: string | null;
  achieved_at: string | null;
  notes: string | null;
  progress: GoalProgress;
  created_at: string;
  updated_at: string;
}

export interface ApiResourceResponse<T> {
  data: T;
}

export interface AuthResponse {
  data: User;
  token: string;
}

export interface PaginationLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface PaginationMeta {
  current_page: number;
  from: number | null;
  last_page: number;
  path: string;
  per_page: number;
  to: number | null;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  links: PaginationLinks;
  meta: PaginationMeta;
}

export type OtpPurpose = "registration" | "user_create" | "user_delete";

export interface OtpDispatchData {
  email: string;
  purpose: OtpPurpose;
  expires_in_minutes: number;
  target_user_id?: number;
}

export interface OtpDispatchResponse {
  message: string;
  data: OtpDispatchData;
}

export type ApiValidationErrors = Record<string, string[]>;

export interface ActionState {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: ApiValidationErrors;
  timestamp?: number;
}

export interface OtpActionState extends ActionState {
  otp?: OtpDispatchData;
}

export const INITIAL_ACTION_STATE: ActionState = {
  status: "idle",
};
