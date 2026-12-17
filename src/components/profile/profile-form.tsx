"use client";

import { useActionState, useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { createProfileAction, deleteProfileAction, updateProfileAction } from "@/actions/profile";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FieldError, FieldHint, FieldLabel, Input, Select } from "@/components/ui/form-fields";
import { ACTIVITY_LEVEL_OPTIONS, EXPERIENCE_LEVEL_OPTIONS, GENDER_OPTIONS } from "@/lib/constants";
import { INITIAL_ACTION_STATE } from "@/types/api";
import type { ActionState, UserProfile } from "@/types/api";

export function ProfileForm({ profile }: { profile: UserProfile | null }) {
  const isEditing = Boolean(profile);
  const [state, action, pending] = useActionState(
    isEditing ? updateProfileAction : createProfileAction,
    INITIAL_ACTION_STATE
  );
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteResult, setDeleteResult] = useState<ActionState | null>(null);
  const [deletePending, startDeleteTransition] = useTransition();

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
                <Input
                  id="profile-dob"
                  name="date_of_birth"
                  type="date"
                  min="1900-01-02"
                  defaultValue={profile?.date_of_birth ?? ""}
                  required
                  hasError={Boolean(state.errors?.date_of_birth)}
                />
                <FieldError errors={state.errors?.date_of_birth} />
              </div>

              <div>
                <FieldLabel htmlFor="profile-gender">Gender (optional)</FieldLabel>
                <Select
                  id="profile-gender"
                  name="gender"
                  defaultValue={profile?.gender ?? ""}
                  hasError={Boolean(state.errors?.gender)}
                >
                  <option value="">Not specified</option>
                  {GENDER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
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
                  min="50"
                  max="300"
                  defaultValue={profile?.height_cm ?? ""}
                  placeholder="180"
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
                  required
                  hasError={Boolean(state.errors?.weight_kg)}
                />
                <FieldHint>20 – 500 kg</FieldHint>
                <FieldError errors={state.errors?.weight_kg} />
              </div>

              <div>
                <FieldLabel htmlFor="profile-bodyfat">Body fat % (optional)</FieldLabel>
                <Input
                  id="profile-bodyfat"
                  name="body_fat_percentage"
                  type="number"
                  step="0.1"
                  min="1"
                  max="75"
                  defaultValue={profile?.body_fat_percentage ?? ""}
                  placeholder="16.5"
                  hasError={Boolean(state.errors?.body_fat_percentage)}
                />
                <FieldHint>1 – 75%</FieldHint>
                <FieldError errors={state.errors?.body_fat_percentage} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="profile-activity">Activity level</FieldLabel>
                <Select
                  id="profile-activity"
                  name="activity_level"
                  defaultValue={profile?.activity_level ?? "moderately_active"}
                  required
                  hasError={Boolean(state.errors?.activity_level)}
                >
                  {ACTIVITY_LEVEL_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label} ({option.multiplier}) — {option.description}
                    </option>
                  ))}
                </Select>
                <FieldError errors={state.errors?.activity_level} />
              </div>

              <div>
                <FieldLabel htmlFor="profile-experience">Training experience</FieldLabel>
                <Select
                  id="profile-experience"
                  name="experience_level"
                  defaultValue={profile?.experience_level ?? "intermediate"}
                  required
                  hasError={Boolean(state.errors?.experience_level)}
                >
                  {EXPERIENCE_LEVEL_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label} — {option.description}
                    </option>
                  ))}
                </Select>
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
