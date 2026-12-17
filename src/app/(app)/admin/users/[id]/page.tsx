import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Flame,
  Gauge,
  Mail,
  Scale,
  Target,
  TrendingUp,
} from "lucide-react";
import { AdminForbiddenCard } from "@/components/admin/admin-forbidden-card";
import { AdminGoalFilters } from "@/components/admin/admin-goal-filters";
import { GoalCard } from "@/components/goals/goal-card";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { getUser, getUserProfile, listUserGoals } from "@/lib/api/users";
import { requireAuth } from "@/lib/dal";
import {
  formatActivityLevel,
  formatDate,
  formatExperienceLevel,
  formatGender,
  formatNumber,
  getBmiCategoryMeta,
  getUserRoleMeta,
} from "@/lib/format";
import type { GoalStatus, GoalType } from "@/types/api";

export const metadata: Metadata = {
  title: "Member Details — Admin",
  description: "Inspect a member's account details, fitness profile, computed metrics, and goals.",
};

const VALID_TYPES: GoalType[] = ["weight", "personal_record"];
const VALID_STATUSES: GoalStatus[] = ["active", "achieved", "paused", "abandoned"];

function buildGoalsPageUrl(
  userId: number,
  page: number,
  filters: { type?: string; status?: string; exercise_name?: string }
): string {
  const params = new URLSearchParams();
  if (filters.type) params.set("type", filters.type);
  if (filters.status) params.set("status", filters.status);
  if (filters.exercise_name) params.set("exercise_name", filters.exercise_name);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin/users/${userId}?${query}#goals` : `/admin/users/${userId}#goals`;
}

async function AdminUserDetailContent({
  params,
  searchParams,
}: Pick<PageProps<"/admin/users/[id]">, "params" | "searchParams">) {
  const [{ token, user: currentUser }, resolvedParams, resolvedSearch] = await Promise.all([
    requireAuth(),
    params,
    searchParams,
  ]);

  if (currentUser.role !== "admin") {
    return (
      <AdminForbiddenCard userEmail={currentUser.email} resourceLabel="member details and data" />
    );
  }

  const targetUserId = Number.parseInt(resolvedParams.id, 10);
  if (!Number.isFinite(targetUserId) || targetUserId <= 0) {
    notFound();
  }

  const rawType = typeof resolvedSearch.type === "string" ? resolvedSearch.type : undefined;
  const rawStatus = typeof resolvedSearch.status === "string" ? resolvedSearch.status : undefined;
  const exerciseName =
    typeof resolvedSearch.exercise_name === "string"
      ? resolvedSearch.exercise_name.trim()
      : undefined;
  const rawPage =
    typeof resolvedSearch.page === "string" ? Number.parseInt(resolvedSearch.page, 10) : 1;
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const type = VALID_TYPES.includes(rawType as GoalType) ? (rawType as GoalType) : undefined;
  const status = VALID_STATUSES.includes(rawStatus as GoalStatus)
    ? (rawStatus as GoalStatus)
    : undefined;

  let targetUser;
  let profile;
  let goalsResponse;

  try {
    [targetUser, profile, goalsResponse] = await Promise.all([
      getUser(token, targetUserId),
      getUserProfile(token, targetUserId),
      listUserGoals(token, targetUserId, {
        type,
        status,
        exercise_name: exerciseName || undefined,
        page,
        per_page: 10,
      }),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }
    if (error instanceof ApiError && error.status === 403) {
      return (
        <AdminForbiddenCard userEmail={currentUser.email} resourceLabel="member details and data" />
      );
    }
    throw error;
  }

  const roleMeta = getUserRoleMeta(targetUser.role);
  const bmiMeta = profile ? getBmiCategoryMeta(profile.metrics.bmi_category) : null;
  const goals = goalsResponse.data;
  const { current_page, last_page, total } = goalsResponse.meta;
  const totalGoalsCount = targetUser.goals_count ?? total;
  const initials = targetUser.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="space-y-8">
      {/* Member Identity Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-base font-bold text-accent">
                {initials || "U"}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold tracking-tight text-foreground">
                    {targetUser.name}
                  </h1>
                  <Badge tone={roleMeta.tone}>{roleMeta.label}</Badge>
                  {targetUser.id === currentUser.id && <Badge tone="emerald">You</Badge>}
                </div>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted">
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{targetUser.email}</span>
                </p>
              </div>
            </div>

            <Link
              href={`/admin/goals?user_id=${targetUser.id}`}
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              Open in All Goals
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <dl className="mt-6 grid gap-3 border-t border-border pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-surface-muted px-4 py-3">
              <dt className="text-xs text-muted">Account ID</dt>
              <dd className="mt-1 font-mono font-semibold text-foreground">#{targetUser.id}</dd>
            </div>
            <div className="rounded-xl bg-surface-muted px-4 py-3">
              <dt className="text-xs text-muted">Total Goals</dt>
              <dd className="mt-1 font-mono font-semibold text-foreground tabular-nums">
                {totalGoalsCount}
              </dd>
            </div>
            <div className="rounded-xl bg-surface-muted px-4 py-3">
              <dt className="text-xs text-muted">Email Status</dt>
              <dd className="mt-1 font-medium text-foreground">
                {targetUser.email_verified_at ? "Verified" : "Unverified"}
              </dd>
            </div>
            <div className="rounded-xl bg-surface-muted px-4 py-3">
              <dt className="text-xs text-muted">Member Since</dt>
              <dd className="mt-1 font-medium text-foreground">
                {formatDate(targetUser.created_at)}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      {/* Fitness Profile & Computed Metrics */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground">
            Fitness Profile &amp; Metrics
          </h2>
          <p className="text-xs text-muted">
            Read-only biometric snapshot from{" "}
            <code className="font-mono">/api/v1/users/{targetUser.id}/profile</code>.
          </p>
        </div>

        {profile ? (
          <div className="space-y-4">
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

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Biometric Profile Details</CardTitle>
                <CardDescription>
                  Last updated {formatDate(profile.updated_at)} · Created{" "}
                  {formatDate(profile.created_at)}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="text-xs text-muted">Date of Birth</dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {formatDate(profile.date_of_birth)} ({profile.metrics.age} yrs)
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Gender</dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {formatGender(profile.gender)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Activity Level</dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {formatActivityLevel(profile.activity_level)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted">Experience Level</dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {formatExperienceLevel(profile.experience_level)}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card>
            <CardContent className="py-10 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-muted text-muted">
                <Activity className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-semibold text-foreground">No fitness profile yet</p>
              <p className="mt-1 text-xs text-muted">
                {targetUser.name} has not created a biometric profile yet.
              </p>
            </CardContent>
          </Card>
        )}
      </section>

      {/* Member Goals Section */}
      <section id="goals" className="scroll-mt-6 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-foreground">Member Goals</h2>
            <p className="text-xs text-muted">
              Showing <strong className="text-foreground">{goals.length}</strong> of{" "}
              <strong className="text-foreground">{total}</strong> matching goal
              {total === 1 ? "" : "s"} from{" "}
              <code className="font-mono">/api/v1/users/{targetUser.id}/goals</code>.
            </p>
          </div>
          {last_page > 1 && (
            <span className="text-xs text-muted">
              Page {current_page} of {last_page}
            </span>
          )}
        </div>

        <AdminGoalFilters
          basePath={`/admin/users/${targetUser.id}`}
          type={type}
          status={status}
          exerciseName={exerciseName}
        />

        {goals.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-muted text-muted">
                <Target className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-semibold text-foreground">No matching goals</p>
              <p className="mt-1 text-xs text-muted">
                {type || status || exerciseName
                  ? "Try clearing your filters to see all of this member's goals."
                  : `${targetUser.name} has not created any goals yet.`}
              </p>
              {(type || status || exerciseName) && (
                <div className="mt-4 flex justify-center">
                  <Link
                    href={`/admin/users/${targetUser.id}#goals`}
                    className={buttonClasses({ variant: "outline", size: "sm" })}
                  >
                    Clear filters
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {goals.map((goal) => (
              <GoalCard key={goal.id} goal={goal} />
            ))}
          </div>
        )}

        {last_page > 1 && (
          <div className="flex items-center justify-between pt-2">
            {current_page > 1 ? (
              <Link
                href={buildGoalsPageUrl(targetUser.id, current_page - 1, {
                  type,
                  status,
                  exercise_name: exerciseName,
                })}
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </Link>
            ) : (
              <span />
            )}

            <span className="text-xs font-medium text-muted">
              Page {current_page} / {last_page}
            </span>

            {current_page < last_page ? (
              <Link
                href={buildGoalsPageUrl(targetUser.id, current_page + 1, {
                  type,
                  status,
                  exercise_name: exerciseName,
                })}
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <span />
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default function AdminUserDetailPage(props: PageProps<"/admin/users/[id]">) {
  return (
    <div className="space-y-6">
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Users &amp; Profiles
      </Link>

      <Suspense fallback={<PageCardsSkeleton />}>
        <AdminUserDetailContent params={props.params} searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
