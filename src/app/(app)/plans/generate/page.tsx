import { Suspense } from "react";
import type { Metadata } from "next";
import { PlanGeneratorWorkspace } from "@/components/plans/PlanGeneratorWorkspace";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { requireAuth } from "@/lib/dal";
import type { UserProfile } from "@/types/api";
import type { GeneratePlanPayload, PlanActivityLevel } from "@/types/plan";

export const metadata: Metadata = {
  title: "Weight Loss Plan Generator",
  description:
    "Generate a personalized calorie target, daily protein goal, and multi-day workout schedule tailored to your biometrics and equipment.",
};

function mapProfileActivityLevel(level: UserProfile["activity_level"]): PlanActivityLevel {
  if (level === "sedentary") {
    return "sedentary";
  }
  if (level === "lightly_active") {
    return "light";
  }
  return "moderate";
}

function buildInitialValues(profile: UserProfile | null | undefined): Partial<GeneratePlanPayload> {
  if (!profile) {
    return {};
  }

  const initial: Partial<GeneratePlanPayload> = {
    experience_level: profile.experience_level === "beginner" ? "beginner" : "intermediate",
    activity_level: mapProfileActivityLevel(profile.activity_level),
  };

  if (profile.gender === "male" || profile.gender === "female") {
    initial.gender = profile.gender;
  }

  const age = Math.round(profile.metrics.age);
  if (age >= 16 && age <= 85) {
    initial.age = age;
  }

  if (profile.height_cm >= 120 && profile.height_cm <= 230) {
    initial.height_cm = profile.height_cm;
  }

  if (profile.weight_kg >= 35 && profile.weight_kg <= 250) {
    initial.weight_kg = profile.weight_kg;
  }

  return initial;
}

async function PlanGeneratorContent() {
  const { user } = await requireAuth();
  const initialValues = buildInitialValues(user.profile);

  return <PlanGeneratorWorkspace initialValues={initialValues} />;
}

export default function GeneratePlanPage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
          Nutrition &amp; Conditioning
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Weight Loss Plan Generator
        </h1>
        <p className="mt-1 text-sm text-muted">
          Choose your physical stats, available equipment, and weekly schedule to receive a
          calibrated calorie plan and day-by-day workout routine.
        </p>
      </div>

      <Suspense fallback={<PageCardsSkeleton />}>
        <PlanGeneratorContent />
      </Suspense>
    </div>
  );
}
