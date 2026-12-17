import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Award,
  Flame,
  Gauge,
  Plus,
  Scale,
  Target,
  TrendingUp,
} from "lucide-react";
import { QuickWeightCard } from "@/components/dashboard/quick-weight-card";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { listGoals } from "@/lib/api/goals";
import { requireAuth } from "@/lib/dal";
import {
  formatDate,
  formatGoalType,
  formatGoalValue,
  formatNumber,
  getBmiCategoryMeta,
  getGoalStatusMeta,
} from "@/lib/format";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Overview of your fitness metrics, active weight targets, and personal records.",
};

async function DashboardContent() {
  const { token, user } = await requireAuth();
  const goalsResponse = await listGoals(token, {
    user_id: user.role === "admin" ? user.id : undefined,
    per_page: 50,
  });
  const goals = goalsResponse.data;

  const activeGoals = goals.filter((goal) => goal.status === "active");
  const achievedGoals = goals.filter((goal) => goal.status === "achieved");
  const featuredGoals = goals.slice(0, 5);
  const profile = user.profile ?? null;
  const bmiMeta = profile ? getBmiCategoryMeta(profile.metrics.bmi_category) : null;

  return (
    <div className="space-y-8">
      {/* Greeting Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
            Performance Overview
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back, {user.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Track your computed body metrics and stay on top of active weight &amp; PR targets.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link href="/goals/new" className={buttonClasses({ variant: "primary", size: "sm" })}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            New goal
          </Link>
          <Link href="/profile" className={buttonClasses({ variant: "outline", size: "sm" })}>
            {profile ? "Edit profile" : "Set up profile"}
          </Link>
        </div>
      </div>

      {/* Metrics Summary or Onboarding Banner */}
      {profile ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted uppercase">Body Weight</span>
                <Scale className="h-4 w-4 text-accent" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold text-foreground tabular-nums">
                {formatNumber(profile.weight_kg, 1)}{" "}
                <span className="text-sm font-normal text-muted">kg</span>
              </p>
              <p className="mt-1 text-xs text-muted">
                Height {formatNumber(profile.height_cm, 1)} cm · Age {profile.metrics.age}
              </p>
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
                {profile.body_fat_percentage !== null
                  ? `Body fat ${formatNumber(profile.body_fat_percentage, 1)}%`
                  : "Body fat not recorded"}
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
                <span className="text-sm font-normal text-muted">kcal</span>
              </p>
              <p className="mt-1 text-xs text-muted">Mifflin-St Jeor resting burn</p>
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
                <span className="text-sm font-normal text-muted">kcal</span>
              </p>
              <p className="mt-1 text-xs text-muted">Daily maintenance expenditure</p>
            </CardContent>
          </Card>
        </div>
      ) : (
        <Card className="border-accent/30 bg-accent-soft/40">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Activity className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Complete your fitness profile
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Add your date of birth, height, weight, and activity level to calculate BMI, BMR,
                  and TDEE—and enable automatic weight goal syncing.
                </p>
              </div>
            </div>
            <Link
              href="/profile"
              className={buttonClasses({ variant: "primary", className: "shrink-0" })}
            >
              Create profile
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Goals */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Your Goals</CardTitle>
              <CardDescription>
                {goalsResponse.meta.total} total · {activeGoals.length} active ·{" "}
                {achievedGoals.length} achieved
              </CardDescription>
            </div>
            <Link href="/goals" className={buttonClasses({ variant: "outline", size: "sm" })}>
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {featuredGoals.length === 0 ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-muted">
                  <Target className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-semibold text-foreground">No goals yet</p>
                <p className="mt-1 text-sm text-muted">
                  Create a body weight target or exercise personal record to start tracking.
                </p>
                <Link
                  href="/goals/new"
                  className={buttonClasses({ variant: "primary", size: "sm", className: "mt-4" })}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Create first goal
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {featuredGoals.map((goal) => {
                  const statusMeta = getGoalStatusMeta(goal.status);
                  return (
                    <div key={goal.id} className="py-4 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/goals/${goal.id}`}
                            className="text-sm font-semibold text-foreground transition-colors hover:text-accent"
                          >
                            {goal.title}
                          </Link>
                          <p className="mt-0.5 text-xs text-muted">
                            {formatGoalType(goal.type)}
                            {goal.exercise_name ? ` · ${goal.exercise_name}` : ""}
                            {goal.target_date ? ` · Due ${formatDate(goal.target_date)}` : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
                            {formatNumber(goal.progress.progress_percentage, 0)}%
                          </span>
                          <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                        </div>
                      </div>
                      <ProgressBar
                        percentage={goal.progress.progress_percentage}
                        achieved={goal.progress.is_achieved}
                        className="mt-2.5"
                      />
                      <div className="mt-2 flex flex-wrap justify-between gap-2 font-mono text-xs text-muted tabular-nums">
                        <span>Current: {formatGoalValue(goal.current_value, goal.unit)}</span>
                        <span>Target: {formatGoalValue(goal.target_value, goal.unit)}</span>
                        <span>
                          Remaining: {formatGoalValue(goal.progress.remaining_value, goal.unit)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Column: Quick Weight + Goal Summary */}
        <div className="space-y-6">
          {profile && <QuickWeightCard currentWeightKg={profile.weight_kg} />}

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-accent" aria-hidden="true" />
                <CardTitle className="text-base">Milestones Summary</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-xl bg-surface-muted px-4 py-3">
                <span className="text-muted">Active goals</span>
                <span className="font-mono font-bold text-foreground tabular-nums">
                  {activeGoals.length}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-surface-muted px-4 py-3">
                <span className="text-muted">Achieved goals</span>
                <span className="font-mono font-bold text-accent tabular-nums">
                  {achievedGoals.length}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-surface-muted px-4 py-3">
                <span className="text-muted">Total tracked</span>
                <span className="font-mono font-bold text-foreground tabular-nums">
                  {goalsResponse.meta.total}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageCardsSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
