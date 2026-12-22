"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Sparkles } from "lucide-react";
import { PillGroup } from "@/components/plans/PillGroup";
import type { PillOption } from "@/components/plans/PillGroup";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError, FieldHint, FieldLabel, Input } from "@/components/ui/form-fields";
import { ApiError, generateWeightLossPlan } from "@/lib/api/plans";
import type { ApiValidationErrors } from "@/types/api";
import type {
  GeneratePlanPayload,
  GeneratedPlanResponse,
  PlanActivityLevel,
  PlanDaysPerWeek,
  PlanEquipment,
  PlanExperienceLevel,
  PlanFreeTime,
  PlanGender,
} from "@/types/plan";

const GENDER_OPTIONS: ReadonlyArray<PillOption<PlanGender>> = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const EXPERIENCE_OPTIONS: ReadonlyArray<PillOption<PlanExperienceLevel>> = [
  { label: "Beginner", value: "beginner" },
  { label: "Intermediate", value: "intermediate" },
];

const EQUIPMENT_OPTIONS: ReadonlyArray<PillOption<PlanEquipment>> = [
  { label: "None", value: "none" },
  { label: "Basic Home", value: "basic_home" },
  { label: "Gym", value: "gym" },
];

const FREE_TIME_OPTIONS: ReadonlyArray<PillOption<PlanFreeTime>> = [
  { label: "15 min", value: "15_min", description: "2× 30s / 20s" },
  { label: "30 min", value: "30_min", description: "3× 40s / 20s" },
  { label: "45 min", value: "45_min", description: "4× 45s / 15s" },
];

const DAYS_PER_WEEK_OPTIONS: ReadonlyArray<PillOption<PlanDaysPerWeek>> = [
  { label: "3 days", value: 3 },
  { label: "4 days", value: 4 },
  { label: "5 days", value: 5 },
];

const ACTIVITY_LEVEL_OPTIONS: ReadonlyArray<PillOption<PlanActivityLevel>> = [
  { label: "Sedentary", value: "sedentary", description: "1.2× TDEE" },
  { label: "Light", value: "light", description: "1.375× TDEE" },
  { label: "Moderate", value: "moderate", description: "1.55× TDEE" },
];

const FIELD_LABELS: Record<string, string> = {
  gender: "Gender",
  age: "Age",
  height_cm: "Height",
  weight_kg: "Weight",
  experience_level: "Experience level",
  equipment: "Equipment",
  free_time: "Session duration",
  days_per_week: "Days per week",
  activity_level: "Activity level",
};

export interface PlanGeneratorFormProps {
  onSuccess: (result: GeneratedPlanResponse) => void;
  initialValues?: Partial<GeneratePlanPayload>;
  token?: string;
}

export function PlanGeneratorForm({ onSuccess, initialValues, token }: PlanGeneratorFormProps) {
  const [gender, setGender] = useState<PlanGender>(initialValues?.gender ?? "male");
  const [age, setAge] = useState<string>(
    initialValues?.age !== undefined ? String(initialValues.age) : "30"
  );
  const [heightCm, setHeightCm] = useState<string>(
    initialValues?.height_cm !== undefined ? String(initialValues.height_cm) : "175"
  );
  const [weightKg, setWeightKg] = useState<string>(
    initialValues?.weight_kg !== undefined ? String(initialValues.weight_kg) : "80"
  );
  const [experienceLevel, setExperienceLevel] = useState<PlanExperienceLevel>(
    initialValues?.experience_level ?? "beginner"
  );
  const [equipment, setEquipment] = useState<PlanEquipment>(initialValues?.equipment ?? "none");
  const [freeTime, setFreeTime] = useState<PlanFreeTime>(initialValues?.free_time ?? "30_min");
  const [daysPerWeek, setDaysPerWeek] = useState<PlanDaysPerWeek>(
    initialValues?.days_per_week ?? 3
  );
  const [activityLevel, setActivityLevel] = useState<PlanActivityLevel>(
    initialValues?.activity_level ?? "light"
  );

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<ApiValidationErrors | null>(null);

  const validateNumericInputs = (): {
    parsed?: { age: number; height_cm: number; weight_kg: number };
    errors?: ApiValidationErrors;
  } => {
    const errors: ApiValidationErrors = {};
    const parsedAge = Number(age);
    const parsedHeight = Number(heightCm);
    const parsedWeight = Number(weightKg);

    if (age.trim() === "" || !Number.isFinite(parsedAge) || parsedAge < 16 || parsedAge > 85) {
      errors.age = ["Age must be between 16 and 85 years."];
    }
    if (
      heightCm.trim() === "" ||
      !Number.isFinite(parsedHeight) ||
      parsedHeight < 120 ||
      parsedHeight > 230
    ) {
      errors.height_cm = ["Height must be between 120 and 230 cm."];
    }
    if (
      weightKg.trim() === "" ||
      !Number.isFinite(parsedWeight) ||
      parsedWeight < 35 ||
      parsedWeight > 250
    ) {
      errors.weight_kg = ["Weight must be between 35 and 250 kg."];
    }

    if (Object.keys(errors).length > 0) {
      return { errors };
    }

    return {
      parsed: {
        age: Math.round(parsedAge),
        height_cm: parsedHeight,
        weight_kg: parsedWeight,
      },
    };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setFieldErrors(null);

    const validation = validateNumericInputs();
    if (validation.errors || !validation.parsed) {
      setFieldErrors(validation.errors ?? null);
      setErrorMessage("Please review the highlighted fields before generating your plan.");
      return;
    }

    const payload: GeneratePlanPayload = {
      gender,
      age: validation.parsed.age,
      height_cm: validation.parsed.height_cm,
      weight_kg: validation.parsed.weight_kg,
      experience_level: experienceLevel,
      equipment,
      free_time: freeTime,
      days_per_week: daysPerWeek,
      activity_level: activityLevel,
    };

    setIsLoading(true);
    try {
      const result = await generateWeightLossPlan(payload, token);
      onSuccess(result);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
        setFieldErrors(error.errors ?? null);
      } else {
        setErrorMessage("Something went wrong while generating your plan. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const flattenedFieldErrors = fieldErrors
    ? Object.entries(fieldErrors).flatMap(([field, messages]) =>
        messages.map((message) => ({
          key: `${field}-${message}`,
          label: FIELD_LABELS[field] ?? field,
          message,
        }))
      )
    : [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Configure Your Weight Loss Plan</CardTitle>
        <CardDescription>
          Enter your biometrics and pick your training preferences to generate Mifflin-St Jeor
          calorie targets and a structured multi-day workout schedule.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          {errorMessage && (
            <Alert tone="error" title="Could not generate plan">
              <p>{errorMessage}</p>
              {flattenedFieldErrors.length > 0 && (
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs">
                  {flattenedFieldErrors.map((item) => (
                    <li key={item.key}>
                      <span className="font-semibold">{item.label}:</span> {item.message}
                    </li>
                  ))}
                </ul>
              )}
            </Alert>
          )}

          {/* Biometrics */}
          <div className="space-y-5">
            <PillGroup
              label="Gender"
              options={GENDER_OPTIONS}
              value={gender}
              onChange={setGender}
              disabled={isLoading}
              error={fieldErrors?.gender}
            />

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <FieldLabel htmlFor="plan-age">Age (years)</FieldLabel>
                <Input
                  id="plan-age"
                  name="age"
                  type="number"
                  inputMode="numeric"
                  min={16}
                  max={85}
                  step={1}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  disabled={isLoading}
                  suffix="yrs"
                  required
                  hasError={Boolean(fieldErrors?.age)}
                  placeholder="30"
                />
                <FieldHint>16 – 85 years</FieldHint>
                <FieldError errors={fieldErrors?.age} />
              </div>

              <div>
                <FieldLabel htmlFor="plan-height">Height (cm)</FieldLabel>
                <Input
                  id="plan-height"
                  name="height_cm"
                  type="number"
                  inputMode="decimal"
                  min={120}
                  max={230}
                  step={0.5}
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  disabled={isLoading}
                  suffix="cm"
                  required
                  hasError={Boolean(fieldErrors?.height_cm)}
                  placeholder="175"
                />
                <FieldHint>120 – 230 cm</FieldHint>
                <FieldError errors={fieldErrors?.height_cm} />
              </div>

              <div>
                <FieldLabel htmlFor="plan-weight">Weight (kg)</FieldLabel>
                <Input
                  id="plan-weight"
                  name="weight_kg"
                  type="number"
                  inputMode="decimal"
                  min={35}
                  max={250}
                  step={0.1}
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  disabled={isLoading}
                  suffix="kg"
                  required
                  hasError={Boolean(fieldErrors?.weight_kg)}
                  placeholder="80"
                />
                <FieldHint>35 – 250 kg</FieldHint>
                <FieldError errors={fieldErrors?.weight_kg} />
              </div>
            </div>
          </div>

          <div className="border-t border-border pt-6">
            <div className="grid gap-6 md:grid-cols-2">
              <PillGroup
                label="Experience Level"
                options={EXPERIENCE_OPTIONS}
                value={experienceLevel}
                onChange={setExperienceLevel}
                disabled={isLoading}
                error={fieldErrors?.experience_level}
              />

              <PillGroup
                label="Daily Activity Level"
                options={ACTIVITY_LEVEL_OPTIONS}
                value={activityLevel}
                onChange={setActivityLevel}
                disabled={isLoading}
                error={fieldErrors?.activity_level}
              />

              <PillGroup
                label="Available Equipment"
                options={EQUIPMENT_OPTIONS}
                value={equipment}
                onChange={setEquipment}
                disabled={isLoading}
                error={fieldErrors?.equipment}
              />

              <PillGroup
                label="Time Per Session"
                options={FREE_TIME_OPTIONS}
                value={freeTime}
                onChange={setFreeTime}
                disabled={isLoading}
                error={fieldErrors?.free_time}
              />

              <PillGroup
                label="Training Days Per Week"
                options={DAYS_PER_WEEK_OPTIONS}
                value={daysPerWeek}
                onChange={setDaysPerWeek}
                disabled={isLoading}
                error={fieldErrors?.days_per_week}
                className="md:col-span-2"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <p className="text-xs text-muted">
              BMI &ge; 30 automatically enables low-impact safety swaps for high-impact exercises.
            </p>
            <Button type="submit" size="lg" loading={isLoading}>
              {!isLoading && <Sparkles className="h-4 w-4" aria-hidden="true" />}
              {isLoading ? "Generating Plan..." : "Generate Weight Loss Plan"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
