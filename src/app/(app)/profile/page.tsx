import { Suspense } from "react";
import type { Metadata } from "next";
import { Calendar, Flame, Gauge, Scale, TrendingUp } from "lucide-react";
import { ProfileForm } from "@/components/profile/profile-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { getProfile } from "@/lib/api/profile";
import { requireAuth } from "@/lib/dal";
import {
  formatActivityLevel,
  formatDate,
  formatExperienceLevel,
  formatGender,
  formatNumber,
  getBmiCategoryMeta,
} from "@/lib/format";

export const metadata: Metadata = {
  title: "Fitness Profile",
  description: "Manage your biometric profile and view computed BMI, BMR, and TDEE metrics.",
};

async function ProfileContent() {
  const { token } = await requireAuth();
  const profile = await getProfile(token);
  const bmiMeta = profile ? getBmiCategoryMeta(profile.metrics.bmi_category) : null;

  return (
    <div className="space-y-8">
      <div>
        <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
          Biometrics &amp; Energy
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Fitness Profile
        </h1>
        <p className="mt-1 text-sm text-muted">
          Maintain your physical stats to compute live BMI, BMR, and TDEE and keep weight goals
          automatically synchronized.
        </p>
      </div>

      {profile && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted uppercase">Age</span>
                  <Calendar className="h-4 w-4 text-accent" aria-hidden="true" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold text-foreground tabular-nums">
                  {profile.metrics.age} <span className="text-sm font-normal text-muted">yrs</span>
                </p>
                <p className="mt-1 text-xs text-muted">Born {formatDate(profile.date_of_birth)}</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted uppercase">BMI</span>
                  <Gauge className="h-4 w-4 text-accent" aria-hidden="true" />
                </div>
                <div className="mt-2 flex items-baseline gap-2.5">
                  <p className="font-mono text-2xl font-bold text-foreground tabular-nums">
                    {formatNumber(profile.metrics.bmi, 2)}
                  </p>
                  {bmiMeta && <Badge tone={bmiMeta.tone}>{bmiMeta.label}</Badge>}
                </div>
                <p className="mt-1 text-xs text-muted">
                  {formatNumber(profile.weight_kg, 1)} kg · {formatNumber(profile.height_cm, 1)} cm
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted uppercase">BMR</span>
                  <Flame className="h-4 w-4 text-accent" aria-hidden="true" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold text-foreground tabular-nums">
                  {formatNumber(profile.metrics.bmr, 0)}{" "}
                  <span className="text-sm font-normal text-muted">kcal/day</span>
                </p>
                <p className="mt-1 text-xs text-muted">Basal Metabolic Rate</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-muted uppercase">TDEE</span>
                  <TrendingUp className="h-4 w-4 text-accent" aria-hidden="true" />
                </div>
                <p className="mt-2 font-mono text-2xl font-bold text-foreground tabular-nums">
                  {formatNumber(profile.metrics.tdee, 0)}{" "}
                  <span className="text-sm font-normal text-muted">kcal/day</span>
                </p>
                <p className="mt-1 text-xs text-muted">Total Daily Energy Expenditure</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardContent className="flex flex-wrap items-center gap-x-8 gap-y-3 px-6 py-4 text-sm">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-accent" aria-hidden="true" />
                <span className="text-muted">Gender:</span>
                <span className="font-medium text-foreground">{formatGender(profile.gender)}</span>
              </div>
              <div>
                <span className="text-muted">Activity:</span>{" "}
                <span className="font-medium text-foreground">
                  {formatActivityLevel(profile.activity_level)}
                </span>
              </div>
              <div>
                <span className="text-muted">Experience:</span>{" "}
                <span className="font-medium text-foreground">
                  {formatExperienceLevel(profile.experience_level)}
                </span>
              </div>
              <div>
                <span className="text-muted">Body Fat:</span>{" "}
                <span className="font-medium text-foreground">
                  {profile.body_fat_percentage !== null
                    ? `${formatNumber(profile.body_fat_percentage, 1)}%`
                    : "Not set"}
                </span>
              </div>
              {profile.neck_circumference !== null && (
                <div>
                  <span className="text-muted">Neck:</span>{" "}
                  <span className="font-mono font-medium text-foreground tabular-nums">
                    {formatNumber(profile.neck_circumference, 1)} cm
                  </span>
                </div>
              )}
              {profile.waist_circumference !== null && (
                <div>
                  <span className="text-muted">Waist:</span>{" "}
                  <span className="font-mono font-medium text-foreground tabular-nums">
                    {formatNumber(profile.waist_circumference, 1)} cm
                  </span>
                </div>
              )}
              {profile.gender === "female" && profile.hip_circumference !== null && (
                <div>
                  <span className="text-muted">Hip:</span>{" "}
                  <span className="font-mono font-medium text-foreground tabular-nums">
                    {formatNumber(profile.hip_circumference, 1)} cm
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <ProfileForm profile={profile} />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageCardsSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}
