import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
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
import { requireAuth } from "@/lib/dal";
import {
  formatDate,
  formatGoalType,
  formatGoalValue,
  formatNumber,
  getGoalStatusMeta,
  getUserRoleMeta,
} from "@/lib/format";

export const metadata: Metadata = {
  title: "Admin Overview",
  description: "Administrator overview of all user accounts, fitness profiles, and member goals.",
};

async function AdminOverviewContent() {
  const { token, user } = await requireAuth();

  if (user.role !== "admin") {
    return <AdminForbiddenCard userEmail={user.email} resourceLabel="the administrator overview" />;
  }

  let recentUsersRes;
  let membersCountRes;
  let adminsCountRes;
  let recentGoalsRes;
  let activeGoalsRes;
  let achievedGoalsRes;

  try {
    [
      recentUsersRes,
      membersCountRes,
      adminsCountRes,
      recentGoalsRes,
      activeGoalsRes,
      achievedGoalsRes,
    ] = await Promise.all([
      listUsers(token, { per_page: 8 }),
      listUsers(token, { role: "member", per_page: 1 }),
      listUsers(token, { role: "admin", per_page: 1 }),
      listGoals(token, { per_page: 6 }),
      listGoals(token, { status: "active", per_page: 1 }),
      listGoals(token, { status: "achieved", per_page: 1 }),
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
  const totalGoals = recentGoalsRes.meta.total;
  const activeGoalsCount = activeGoalsRes.meta.total;
  const achievedGoalsCount = achievedGoalsRes.meta.total;
  const recentUsers = recentUsersRes.data;
  const recentGoals = recentGoalsRes.data;

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
                Filter accounts by role or search query, view individual biometric profiles &amp;
                metrics, and manage any member&apos;s goals.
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
