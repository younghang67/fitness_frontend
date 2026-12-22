"use client";

import { useActionState, useState, useTransition } from "react";
import { Calculator, Ruler, Trash2 } from "lucide-react";
import { createProfileAction, deleteProfileAction, updateProfileAction } from "@/actions/profile";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DatePicker,
  Dropdown,
  FieldError,
  FieldHint,
  FieldLabel,
  Input,
} from "@/components/ui/form-fields";
import {
  CIRCUMFERENCE_LIMITS,
  calculateUsNavyBodyFat,
  evaluateUsNavyBodyFat,
} from "@/lib/body-fat";
import { ACTIVITY_LEVEL_OPTIONS, EXPERIENCE_LEVEL_OPTIONS, GENDER_OPTIONS } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { INITIAL_ACTION_STATE } from "@/types/api";
import type { ActionState, UserProfile } from "@/types/api";

function toNumericString(value: number | null | undefined): string {
  return value === null || value === undefined ? "" : String(value);
}

function parseInputNumber(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "") return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export function ProfileForm({ profile }: { profile: UserProfile | null }) {
  const isEditing = Boolean(profile);
  const [state, action, pending] = useActionState(
    isEditing ? updateProfileAction : createProfileAction,
    INITIAL_ACTION_STATE
  );
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteResult, setDeleteResult] = useState<ActionState | null>(null);
  const [deletePending, startDeleteTransition] = useTransition();

  const [gender, setGender] = useState<string>(
    profile?.gender === "male" || profile?.gender === "female" ? profile.gender : ""
  );
  const [heightCm, setHeightCm] = useState<string>(toNumericString(profile?.height_cm));
  const [neckCm, setNeckCm] = useState<string>(toNumericString(profile?.neck_circumference));
  const [waistCm, setWaistCm] = useState<string>(toNumericString(profile?.waist_circumference));
  const [hipCm, setHipCm] = useState<string>(toNumericString(profile?.hip_circumference));
  const [bodyFatPercentage, setBodyFatPercentage] = useState<string>(
    toNumericString(profile?.body_fat_percentage)
  );

  const isFemale = gender === "female";

  const applyNavyBodyFatCalculation = (next: {
    gender: string;
    heightCm: string;
    neckCm: string;
    waistCm: string;
    hipCm: string;
  }) => {
    const calculated = calculateUsNavyBodyFat({
      gender: next.gender,
      heightCm: parseInputNumber(next.heightCm),
      neckCm: parseInputNumber(next.neckCm),
      waistCm: parseInputNumber(next.waistCm),
      hipCm: next.gender === "female" ? parseInputNumber(next.hipCm) : null,
    });

    if (calculated !== null) {
      setBodyFatPercentage(String(calculated));
    }
  };

  const handleGenderChange = (nextGender: string) => {
    setGender(nextGender);
    applyNavyBodyFatCalculation({
      gender: nextGender,
      heightCm,
      neckCm,
      waistCm,
      hipCm,
    });
  };

  const handleHeightChange = (nextHeight: string) => {
    setHeightCm(nextHeight);
    applyNavyBodyFatCalculation({
      gender,
      heightCm: nextHeight,
      neckCm,
      waistCm,
      hipCm,
    });
  };

  const handleNeckChange = (nextNeck: string) => {
    setNeckCm(nextNeck);
    applyNavyBodyFatCalculation({
      gender,
      heightCm,
      neckCm: nextNeck,
      waistCm,
      hipCm,
    });
  };

  const handleWaistChange = (nextWaist: string) => {
    setWaistCm(nextWaist);
    applyNavyBodyFatCalculation({
      gender,
      heightCm,
      neckCm,
      waistCm: nextWaist,
      hipCm,
    });
  };

  const handleHipChange = (nextHip: string) => {
    setHipCm(nextHip);
    applyNavyBodyFatCalculation({
      gender,
      heightCm,
      neckCm,
      waistCm,
      hipCm: nextHip,
    });
  };

  const parsedHeight = parseInputNumber(heightCm);
  const parsedNeck = parseInputNumber(neckCm);
  const parsedWaist = parseInputNumber(waistCm);
  const parsedHip = parseInputNumber(hipCm);
  const parsedBodyFat = parseInputNumber(bodyFatPercentage);

  const hasAllNavyInputs =
    (gender === "male" || gender === "female") &&
    parsedHeight !== null &&
    parsedNeck !== null &&
    parsedWaist !== null &&
    (!isFemale || parsedHip !== null);

  const navyEvaluation =
    hasAllNavyInputs && (gender === "male" || gender === "female")
      ? evaluateUsNavyBodyFat({
          gender,
          heightCm: parsedHeight,
          neckCm: parsedNeck,
          waistCm: parsedWaist,
          hipCm: isFemale ? parsedHip : null,
        })
      : null;

  const isSyncedWithNavy =
    navyEvaluation?.ok === true && parsedBodyFat === navyEvaluation.bodyFatPercentage;

  const handleDelete = () => {
    startDeleteTransition(async () => {
      const result = await deleteProfileAction();
      setDeleteResult(result);
      setDeleteOpen(false);
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>{isEditing ? "Update Fitness Profile" : "Create Fitness Profile"}</CardTitle>
          <CardDescription>
            {isEditing
              ? "Updating weight automatically syncs your active weight goals (including lb conversions) and recalculates BMI, BMR, and TDEE."
              : "Provide your biometrics and training level to unlock computed BMI, BMR, and TDEE analytics."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {state.status === "success" && state.message && (
            <Alert tone="success">{state.message}</Alert>
          )}
          {state.status === "error" && state.message && (
            <Alert tone="error" title="Could not save profile">
              {state.message}
            </Alert>
          )}
          {deleteResult?.status === "error" && deleteResult.message && (
            <Alert tone="error">{deleteResult.message}</Alert>
          )}

          <form action={action} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="profile-dob">Date of birth</FieldLabel>
                <DatePicker
                  id="profile-dob"
                  name="date_of_birth"
                  min="1900-01-02"
                  defaultValue={profile?.date_of_birth ?? ""}
                  placeholder="Select date of birth"
                  required
                  hasError={Boolean(state.errors?.date_of_birth)}
                />
                <FieldError errors={state.errors?.date_of_birth} />
              </div>

              <div>
                <FieldLabel htmlFor="profile-gender">Gender</FieldLabel>
                <Dropdown
                  id="profile-gender"
                  name="gender"
                  value={gender}
                  onChange={handleGenderChange}
                  placeholder="Select gender"
                  required
                  options={GENDER_OPTIONS}
                  hasError={Boolean(state.errors?.gender)}
                />
                <FieldError errors={state.errors?.gender} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <FieldLabel htmlFor="profile-height">Height (cm)</FieldLabel>
                <Input
                  id="profile-height"
                  name="height_cm"
                  type="number"
                  step="0.1"
                  min={CIRCUMFERENCE_LIMITS.height.min}
                  max={CIRCUMFERENCE_LIMITS.height.max}
                  value={heightCm}
                  onChange={(event) => handleHeightChange(event.target.value)}
                  placeholder="180"
                  suffix="cm"
                  required
                  hasError={Boolean(state.errors?.height_cm)}
                />
                <FieldHint>50 – 300 cm</FieldHint>
                <FieldError errors={state.errors?.height_cm} />
              </div>

              <div>
                <FieldLabel htmlFor="profile-weight">Weight (kg)</FieldLabel>
                <Input
                  id="profile-weight"
                  name="weight_kg"
                  type="number"
                  step="0.1"
                  min="20"
                  max="500"
                  defaultValue={profile?.weight_kg ?? ""}
                  placeholder="80"
                  suffix="kg"
                  required
                  hasError={Boolean(state.errors?.weight_kg)}
                />
                <FieldHint>20 – 500 kg</FieldHint>
                <FieldError errors={state.errors?.weight_kg} />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <FieldLabel htmlFor="profile-bodyfat" className="mb-0">
                    Body fat % (optional)
                  </FieldLabel>
                  {isSyncedWithNavy && (
                    <Badge tone="emerald" className="px-2 py-0 text-[10px]">
                      U.S. Navy auto
                    </Badge>
                  )}
                </div>
                <Input
                  id="profile-bodyfat"
                  name="body_fat_percentage"
                  type="number"
                  step="0.1"
                  min={CIRCUMFERENCE_LIMITS.bodyFat.min}
                  max={CIRCUMFERENCE_LIMITS.bodyFat.max}
                  value={bodyFatPercentage}
                  onChange={(event) => setBodyFatPercentage(event.target.value)}
                  placeholder="16.5"
                  suffix="%"
                  hasError={Boolean(state.errors?.body_fat_percentage)}
                />
                {navyEvaluation?.ok && !isSyncedWithNavy ? (
                  <p className="mt-1.5 flex items-center justify-between gap-2 text-xs text-muted">
                    <span>
                      U.S. Navy estimate:{" "}
                      <strong className="font-mono text-foreground">
                        {formatNumber(navyEvaluation.bodyFatPercentage, 1)}%
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setBodyFatPercentage(String(navyEvaluation.bodyFatPercentage))}
                      className="cursor-pointer font-medium text-accent hover:underline"
                    >
                      Apply
                    </button>
                  </p>
                ) : (
                  <FieldHint>
                    {isSyncedWithNavy && navyEvaluation?.ok
                      ? `Calculated automatically (${navyEvaluation.category.label})`
                      : "1 – 75% · auto-filled from circumferences"}
                  </FieldHint>
                )}
                <FieldError errors={state.errors?.body_fat_percentage} />
              </div>
            </div>

            {/* Body Circumference Measurements (cm) for U.S. Navy Body Fat Formula */}
            <div className="rounded-2xl border border-border bg-surface-muted/45 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                    <Ruler className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">
                      Body Circumferences (Optional)
                    </h3>
                    <p className="mt-0.5 text-xs text-muted">
                      Saved in cm and converted to inches (cm &divide; 2.54) to auto-calculate body
                      fat % using the U.S. Navy formula.
                    </p>
                  </div>
                </div>
                {navyEvaluation?.ok && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-1.5 text-xs">
                    <Calculator className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    <span className="text-muted">Estimate:</span>
                    <span className="font-mono font-bold text-foreground tabular-nums">
                      {formatNumber(navyEvaluation.bodyFatPercentage, 1)}%
                    </span>
                    <Badge tone={navyEvaluation.category.tone}>
                      {navyEvaluation.category.label}
                    </Badge>
                  </div>
                )}
              </div>

              <div className={`mt-4 grid gap-4 ${isFemale ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
                <div>
                  <FieldLabel htmlFor="profile-neck">Neck circumference (cm)</FieldLabel>
                  <Input
                    id="profile-neck"
                    name="neck_circumference"
                    type="number"
                    step="0.1"
                    min={CIRCUMFERENCE_LIMITS.neck.min}
                    max={CIRCUMFERENCE_LIMITS.neck.max}
                    value={neckCm}
                    onChange={(event) => handleNeckChange(event.target.value)}
                    placeholder={isFemale ? "34.5" : "38.5"}
                    suffix="cm"
                    hasError={Boolean(state.errors?.neck_circumference)}
                  />
                  <FieldHint>15 – 100 cm · below larynx</FieldHint>
                  <FieldError errors={state.errors?.neck_circumference} />
                </div>

                <div>
                  <FieldLabel htmlFor="profile-waist">Waist circumference (cm)</FieldLabel>
                  <Input
                    id="profile-waist"
                    name="waist_circumference"
                    type="number"
                    step="0.1"
                    min={CIRCUMFERENCE_LIMITS.waist.min}
                    max={CIRCUMFERENCE_LIMITS.waist.max}
                    value={waistCm}
                    onChange={(event) => handleWaistChange(event.target.value)}
                    placeholder={isFemale ? "72.0" : "82.0"}
                    suffix="cm"
                    hasError={Boolean(state.errors?.waist_circumference)}
                  />
                  <FieldHint>
                    30 – 300 cm · {isFemale ? "narrowest point" : "at navel level"}
                  </FieldHint>
                  <FieldError errors={state.errors?.waist_circumference} />
                </div>

                {isFemale && (
                  <div>
                    <FieldLabel htmlFor="profile-hip">Hip circumference (cm)</FieldLabel>
                    <Input
                      id="profile-hip"
                      name="hip_circumference"
                      type="number"
                      step="0.1"
                      min={CIRCUMFERENCE_LIMITS.hip.min}
                      max={CIRCUMFERENCE_LIMITS.hip.max}
                      value={hipCm}
                      onChange={(event) => handleHipChange(event.target.value)}
                      placeholder="96.5"
                      suffix="cm"
                      hasError={Boolean(state.errors?.hip_circumference)}
                    />
                    <FieldHint>30 – 300 cm · widest point</FieldHint>
                    <FieldError errors={state.errors?.hip_circumference} />
                  </div>
                )}
              </div>

              {navyEvaluation && !navyEvaluation.ok && (
                <p className="mt-3 text-xs font-medium text-amber-700 dark:text-amber-300">
                  {navyEvaluation.reason}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="profile-activity">Activity level</FieldLabel>
                <Dropdown
                  id="profile-activity"
                  name="activity_level"
                  defaultValue={profile?.activity_level ?? "moderately_active"}
                  required
                  options={ACTIVITY_LEVEL_OPTIONS.map((option) => ({
                    value: option.value,
                    label: option.label,
                    badge: option.multiplier,
                    description: option.description,
                  }))}
                  hasError={Boolean(state.errors?.activity_level)}
                />
                <FieldError errors={state.errors?.activity_level} />
              </div>

              <div>
                <FieldLabel htmlFor="profile-experience">Training experience</FieldLabel>
                <Dropdown
                  id="profile-experience"
                  name="experience_level"
                  defaultValue={profile?.experience_level ?? "intermediate"}
                  required
                  options={EXPERIENCE_LEVEL_OPTIONS.map((option) => ({
                    value: option.value,
                    label: option.label,
                    description: option.description,
                  }))}
                  hasError={Boolean(state.errors?.experience_level)}
                />
                <FieldError errors={state.errors?.experience_level} />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button type="submit" loading={pending}>
                {pending
                  ? "Saving profile..."
                  : isEditing
                    ? "Save profile changes"
                    : "Create fitness profile"}
              </Button>

              {isEditing && (
                <Button
                  type="button"
                  variant="ghost"
                  className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  onClick={() => setDeleteOpen(true)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete profile
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete fitness profile?"
        description="This removes your biometric profile and stops automatic BMI, BMR, TDEE, and weight-goal syncing until you create a new profile. Your account and existing goals remain intact."
        confirmLabel="Delete profile"
        pending={deletePending}
        onConfirm={handleDelete}
        onClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}
