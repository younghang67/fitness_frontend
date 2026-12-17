"use client";

import { useRouter } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-fields";
import { GOAL_STATUS_OPTIONS, GOAL_TYPE_OPTIONS } from "@/lib/constants";
import type { UserSummary } from "@/types/api";

export function AdminGoalFilters({
  basePath = "/admin/goals",
  users,
  userId,
  type,
  status,
  exerciseName,
}: {
  basePath?: string;
  users?: UserSummary[];
  userId?: number;
  type?: string;
  status?: string;
  exerciseName?: string;
}) {
  const router = useRouter();
  const showUserSelect = Array.isArray(users);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams();

    const nextUserId = String(formData.get("user_id") ?? "").trim();
    const nextType = String(formData.get("type") ?? "").trim();
    const nextStatus = String(formData.get("status") ?? "").trim();
    const nextExercise = String(formData.get("exercise_name") ?? "").trim();

    if (showUserSelect && nextUserId) params.set("user_id", nextUserId);
    if (nextType) params.set("type", nextType);
    if (nextStatus) params.set("status", nextStatus);
    if (nextExercise) params.set("exercise_name", nextExercise);

    const query = params.toString();
    router.push(query ? `${basePath}?${query}` : basePath);
  };

  const hasFilters = Boolean((showUserSelect && userId) || type || status || exerciseName);

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-12"
    >
      {showUserSelect && (
        <div className="sm:col-span-3">
          <label htmlFor="admin-goal-user" className="sr-only">
            Filter by member
          </label>
          <Select id="admin-goal-user" name="user_id" defaultValue={userId ? String(userId) : ""}>
            <option value="">All users</option>
            {users.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name} (#{member.id})
              </option>
            ))}
          </Select>
        </div>
      )}

      <div className={showUserSelect ? "sm:col-span-2" : "sm:col-span-3"}>
        <label htmlFor="admin-goal-type" className="sr-only">
          Goal type
        </label>
        <Select id="admin-goal-type" name="type" defaultValue={type ?? ""}>
          <option value="">All types</option>
          {GOAL_TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      <div className={showUserSelect ? "sm:col-span-2" : "sm:col-span-3"}>
        <label htmlFor="admin-goal-status" className="sr-only">
          Goal status
        </label>
        <Select id="admin-goal-status" name="status" defaultValue={status ?? ""}>
          <option value="">All statuses</option>
          {GOAL_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      <div className={showUserSelect ? "sm:col-span-3" : "sm:col-span-4"}>
        <label htmlFor="admin-goal-exercise" className="sr-only">
          Search by exercise name
        </label>
        <Input
          id="admin-goal-exercise"
          name="exercise_name"
          type="search"
          defaultValue={exerciseName ?? ""}
          placeholder="Search exercise..."
        />
      </div>

      <div className="flex items-center gap-2 sm:col-span-2">
        <Button type="submit" className="flex-1">
          <Search className="h-4 w-4" aria-hidden="true" />
          Filter
        </Button>
        {hasFilters && (
          <Button
            type="button"
            variant="outline"
            aria-label="Reset goal filters"
            onClick={() => router.push(basePath)}
            className="px-3"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </form>
  );
}
