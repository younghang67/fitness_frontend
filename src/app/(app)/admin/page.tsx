import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
  Dumbbell,
  Shield,
  Target,
  User as UserIcon,
  Users,
} from "lucide-react";
import { AdminForbiddenCard } from "@/components/admin/admin-forbidden-card";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { listGoals } from "@/lib/api/goals";
import { listUsers } from "@/lib/api/users";
import { listWeightTrainingSets } from "@/lib/api/weight-training-sets";
import { requireAuth } from "@/lib/dal";
import {
  formatDate,
  formatDateTime,
  formatGoalType,
  formatGoalValue,
  formatNumber,
  formatWeightLoad,
  getGoalStatusMeta,
  getRpeMeta,
  getUserRoleMeta,
  getUserStatusMeta,
} from "@/lib/format";

export const metadata: Metadata = {
  title: "Admin Overview",
  description:
    "Administrator overview of all user accounts, fitness profiles, member goals, and training sets.",
};

async function AdminOverviewContent() {
  const { token, user } = await requireAuth();

  if (user.role !== "admin") {
    return <AdminForbiddenCard userEmail={user.email} resourceLabel="the administrator overview" />;
  }

  let recentUsersRes;
  let membersCountRes;
  let adminsCountRes;
  let deactivatedUsersCountRes;
  let recentGoalsRes;
  let activeGoalsRes;
  let achievedGoalsRes;
  let recentSetsRes;

  try {
    [
      recentUsersRes,
      membersCountRes,
      adminsCountRes,
      deactivatedUsersCountRes,
      recentGoalsRes,
      activeGoalsRes,
      achievedGoalsRes,
      recentSetsRes,
    ] = await Promise.all([
      listUsers(token, { per_page: 8 }),
      listUsers(token, { role: "member", per_page: 1 }),
      listUsers(token, { role: "admin", per_page: 1 }),
      listUsers(token, { status: "deactivated", per_page: 1 }),
      listGoals(token, { per_page: 6 }),
      listGoals(token, { status: "active", per_page: 1 }),
      listGoals(token, { status: "achieved", per_page: 1 }),
      listWeightTrainingSets(token, { per_page: 6 }),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) {
      return (
        <AdminForbiddenCard userEmail={user.email} resourceLabel="the administrator overview" />
      );
    }
    throw error;
  }

  const totalUsers = recentUsersRes.meta.total;
  const totalMembers = membersCountRes.meta.total;
  const totalAdmins = adminsCountRes.meta.total;
  const totalDeactivated = deactivatedUsersCountRes.meta.total;
  const totalGoals = recentGoalsRes.meta.total;
  const activeGoalsCount = activeGoalsRes.meta.total;
  const achievedGoalsCount = achievedGoalsRes.meta.total;
  const totalSets = recentSetsRes.meta.total;
  const recentUsers = recentUsersRes.data;
  const recentGoals = recentGoalsRes.data;
  const recentSets = recentSetsRes.data;

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted uppercase">Total Accounts</span>
              <Users className="h-4 w-4 text-accent" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-foreground tabular-nums">
              {formatNumber(totalUsers, 0)}
            </p>
            <p className="mt-1 text-xs text-muted">
              {formatNumber(totalMembers, 0)} members · {formatNumber(totalAdmins, 0)} admins
              {totalDeactivated > 0 ? ` · ${formatNumber(totalDeactivated, 0)} deactivated` : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted uppercase">All Goals</span>
              <Target className="h-4 w-4 text-accent" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-foreground tabular-nums">
              {formatNumber(totalGoals, 0)}
            </p>
            <p className="mt-1 text-xs text-muted">Tracked across all users</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted uppercase">Active Goals</span>
              <Activity className="h-4 w-4 text-sky-500" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-foreground tabular-nums">
              {formatNumber(activeGoalsCount, 0)}
            </p>
            <p className="mt-1 text-xs text-muted">Currently in progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted uppercase">Achieved Goals</span>
              <Award className="h-4 w-4 text-accent" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-accent tabular-nums">
              {formatNumber(achievedGoalsCount, 0)}
            </p>
            <p className="mt-1 text-xs text-muted">
              {totalGoals > 0
                ? `${formatNumber((achievedGoalsCount / totalGoals) * 100, 1)}% completion rate`
                : "No goals logged yet"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted uppercase">Training Sets</span>
              <Dumbbell className="h-4 w-4 text-accent" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-foreground tabular-nums">
              {formatNumber(totalSets, 0)}
            </p>
            <p className="mt-1 text-xs text-muted">Logged across all members</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recent Users & Profiles */}
        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Recent Accounts</CardTitle>
              <CardDescription>
                Latest registered users with role, profile status, and goal count.
              </CardDescription>
            </div>
            <Link href="/admin/users" className={buttonClasses({ variant: "outline", size: "sm" })}>
              Manage all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {recentUsers.length === 0 ? (
              <p className="p-6 text-center text-sm text-muted">No user accounts found.</p>
            ) : (
              <div className="divide-y divide-border">
                {recentUsers.map((account) => {
                  const roleMeta = getUserRoleMeta(account.role);
                  const statusMeta = getUserStatusMeta(account.is_active);
                  const goalCount = account.goals_count ?? account.goals?.length ?? 0;

                  return (
                    <div
                      key={account.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-surface-muted/40"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/admin/users/${account.id}`}
                            className="truncate text-sm font-semibold text-foreground transition-colors hover:text-accent"
                          >
                            {account.name}
                          </Link>
                          <Badge tone={roleMeta.tone}>{roleMeta.label}</Badge>
                          {account.is_active === false && (
                            <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                          )}
                          {account.id === user.id && <Badge tone="emerald">You</Badge>}
                        </div>
                        <p className="truncate text-xs text-muted">
                          #{account.id} · {account.email} · Joined {formatDate(account.created_at)}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="text-right text-xs">
                          {account.profile ? (
                            <p className="font-mono font-medium text-foreground tabular-nums">
                              {formatNumber(account.profile.weight_kg, 1)} kg · BMI{" "}
                              {formatNumber(account.profile.metrics.bmi, 1)}
                            </p>
                          ) : (
                            <p className="text-muted">No profile</p>
                          )}
                          <p className="text-muted">
                            {goalCount} goal{goalCount === 1 ? "" : "s"}
                          </p>
                        </div>
                        <Link
                          href={`/admin/users/${account.id}`}
                          className={buttonClasses({ variant: "outline", size: "sm" })}
                        >
                          Inspect
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Goals Across All Users */}
        <Card className="lg:col-span-5">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Latest Member Goals</CardTitle>
              <CardDescription>Most recently created targets across all members.</CardDescription>
            </div>
            <Link href="/admin/goals" className={buttonClasses({ variant: "outline", size: "sm" })}>
              View all
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            {recentGoals.length === 0 ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-muted text-muted">
                  <Target className="h-5 w-5" aria-hidden="true" />
                </div>
                <p className="mt-3 text-sm font-medium text-foreground">No member goals yet</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recentGoals.map((goal) => {
                  const statusMeta = getGoalStatusMeta(goal.status);
                  return (
                    <div key={goal.id} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/goals/${goal.id}`}
                            className="block truncate text-sm font-semibold text-foreground transition-colors hover:text-accent"
                          >
                            {goal.title}
                          </Link>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
                            <Link
                              href={`/admin/users/${goal.user_id}`}
                              className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                            >
                              <UserIcon className="h-3 w-3" aria-hidden="true" />
                              {goal.user?.name ?? `User #${goal.user_id}`}
                            </Link>
                            <span>·</span>
                            <span>
                              {formatGoalType(goal.type)}
                              {goal.exercise_name ? ` (${goal.exercise_name})` : ""}
                            </span>
                          </div>
                        </div>
                        <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                      </div>

                      <ProgressBar
                        percentage={goal.progress.progress_percentage}
                        achieved={goal.progress.is_achieved}
                        className="mt-2"
                      />

                      <div className="mt-1.5 flex items-center justify-between font-mono text-[11px] text-muted tabular-nums">
                        <span>
                          {formatGoalValue(goal.current_value, goal.unit)} /{" "}
                          {formatGoalValue(goal.target_value, goal.unit)}
                        </span>
                        <span className="font-semibold text-foreground">
                          {formatNumber(goal.progress.progress_percentage, 0)}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Latest Weight Training Sets Across All Users */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Latest Member Training Sets</CardTitle>
            <CardDescription>
              Most recently recorded weight training sets across all members.
            </CardDescription>
          </div>
          <Link
            href="/admin/training"
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            View all sets
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </CardHeader>
        <CardContent>
          {recentSets.length === 0 ? (
            <div className="py-8 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-muted text-muted">
                <Dumbbell className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-medium text-foreground">
                No training sets logged yet
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {recentSets.map((set) => {
                const rpeMeta = getRpeMeta(set.rpe);
                return (
                  <div
                    key={set.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href={`/training/${set.id}`}
                          className="text-sm font-semibold text-foreground transition-colors hover:text-accent"
                        >
                          {set.exercise_name}
                        </Link>
                        <Badge tone="slate">Set #{set.set_number}</Badge>
                        {rpeMeta && <Badge tone={rpeMeta.tone}>{rpeMeta.label}</Badge>}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
                        <Link
                          href={`/admin/users/${set.user_id}`}
                          className="inline-flex items-center gap-1 font-medium text-accent hover:underline"
                        >
                          <UserIcon className="h-3 w-3" aria-hidden="true" />
                          {set.user?.name ?? `User #${set.user_id}`}
                        </Link>
                        <span>·</span>
                        <span>{formatDateTime(set.performed_at)} UTC</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-right font-mono text-xs tabular-nums">
                      <div>
                        <p className="font-semibold text-foreground">
                          {formatWeightLoad(set.weight, set.weight_unit)} &times; {set.reps}
                        </p>
                        <p className="text-muted">
                          Vol {formatNumber(set.metrics.volume)} {set.weight_unit}
                          {set.metrics.estimated_one_rep_max !== null
                            ? ` · 1RM ${formatNumber(set.metrics.estimated_one_rep_max)} ${set.weight_unit}`
                            : ""}
                        </p>
                      </div>
                      <Link
                        href={`/training/${set.id}`}
                        className={buttonClasses({ variant: "outline", size: "sm" })}
                      >
                        Inspect
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Admin Capabilities Strip */}
      <Card className="bg-surface-muted/40">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">Full Member Inspection</p>
              <p className="text-xs text-muted">
                Filter accounts by role, status, or search query, deactivate or reactivate member
                access, and inspect individual biometric profiles, goals, and training sets
                read-only.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/users?role=member"
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              <Users className="h-3.5 w-3.5" aria-hidden="true" />
              Browse Members
            </Link>
            <Link
              href="/admin/training"
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              <Dumbbell className="h-3.5 w-3.5" aria-hidden="true" />
              All Training Sets
            </Link>
            <Link
              href="/admin/goals?status=active"
              className={buttonClasses({ variant: "primary", size: "sm" })}
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Active Goals
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Admin Overview
        </h1>
        <p className="mt-1 text-sm text-muted">
          High-level telemetry across all registered users, biometric profiles, and fitness goals.
        </p>
      </div>

      <Suspense fallback={<PageCardsSkeleton />}>
        <AdminOverviewContent />
      </Suspense>
    </div>
  );
}
