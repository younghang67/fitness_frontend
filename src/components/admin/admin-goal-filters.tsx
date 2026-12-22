"use client";

import { useRouter } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";
import { UserAutocompleteInput } from "@/components/admin/user-autocomplete-input";
import { Button } from "@/components/ui/button";
import { Dropdown, Input } from "@/components/ui/form-fields";
import { GOAL_STATUS_OPTIONS, GOAL_TYPE_OPTIONS } from "@/lib/constants";
import type { UserAutocompleteItem } from "@/types/api";

export function AdminGoalFilters({
  basePath = "/admin/goals",
  enableUserAutocomplete = false,
  userId,
  userName,
  selectedUserLabel,
  type,
  status,
  exerciseName,
}: {
  basePath?: string;
  enableUserAutocomplete?: boolean;
  userId?: number;
  userName?: string;
  selectedUserLabel?: string;
  type?: string;
  status?: string;
  exerciseName?: string;
}) {
  const router = useRouter();

  const navigateWith = (next: {
    userId?: number;
    userName?: string;
    type?: string;
    status?: string;
    exerciseName?: string;
  }) => {
    const params = new URLSearchParams();
    if (enableUserAutocomplete) {
      if (next.userId) {
        params.set("user_id", String(next.userId));
      } else if (next.userName?.trim()) {
        params.set("user_name", next.userName.trim());
      }
    }
    if (next.type) params.set("type", next.type);
    if (next.status) params.set("status", next.status);
    if (next.exerciseName?.trim()) params.set("exercise_name", next.exerciseName.trim());

    const query = params.toString();
    router.push(query ? `${basePath}?${query}` : basePath);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const rawUserId = String(formData.get("user_id") ?? "").trim();
    const parsedUserId = rawUserId ? Number.parseInt(rawUserId, 10) : NaN;
    const nextUserId = Number.isFinite(parsedUserId) && parsedUserId > 0 ? parsedUserId : undefined;
    const nextUserName = String(formData.get("user_name") ?? "").trim();
    const nextType = String(formData.get("type") ?? "").trim();
    const nextStatus = String(formData.get("status") ?? "").trim();
    const nextExercise = String(formData.get("exercise_name") ?? "").trim();

    navigateWith({
      userId: nextUserId,
      userName: nextUserId ? undefined : nextUserName,
      type: nextType,
      status: nextStatus,
      exerciseName: nextExercise,
    });
  };

  const handleSelectUser = (user: UserAutocompleteItem) => {
    navigateWith({
      userId: user.id,
      type,
      status,
      exerciseName,
    });
  };

  const handleClearUser = () => {
    navigateWith({
      userId: undefined,
      userName: undefined,
      type,
      status,
      exerciseName,
    });
  };

  const hasFilters = Boolean(
    (enableUserAutocomplete && (userId || userName)) || type || status || exerciseName
  );

  const formKey = [userId ?? "", userName ?? "", type ?? "", status ?? "", exerciseName ?? ""].join(
    "|"
  );

  return (
    <form
      key={formKey}
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-12"
    >
      {enableUserAutocomplete && (
        <div className="sm:col-span-3">
          <label htmlFor="admin-goal-user-autocomplete" className="sr-only">
            Filter by member name
          </label>
          <UserAutocompleteInput
            key={`${userId ?? ""}-${selectedUserLabel ?? userName ?? ""}`}
            id="admin-goal-user-autocomplete"
            initialUserId={userId}
            initialValue={selectedUserLabel ?? userName ?? ""}
            placeholder="Search member name..."
            onSelectUser={handleSelectUser}
            onClear={handleClearUser}
          />
        </div>
      )}

      <div className={enableUserAutocomplete ? "sm:col-span-2" : "sm:col-span-3"}>
        <label htmlFor="admin-goal-type" className="sr-only">
          Goal type
        </label>
        <Dropdown
          id="admin-goal-type"
          name="type"
          defaultValue={type ?? ""}
          placeholder="All types"
          options={[
            { value: "", label: "All types" },
            ...GOAL_TYPE_OPTIONS.map((option) => ({
              value: option.value,
              label: option.label,
            })),
          ]}
        />
      </div>

      <div className={enableUserAutocomplete ? "sm:col-span-2" : "sm:col-span-3"}>
        <label htmlFor="admin-goal-status" className="sr-only">
          Goal status
        </label>
        <Dropdown
          id="admin-goal-status"
          name="status"
          defaultValue={status ?? ""}
          placeholder="All statuses"
          options={[{ value: "", label: "All statuses" }, ...GOAL_STATUS_OPTIONS]}
        />
      </div>

      <div className={enableUserAutocomplete ? "sm:col-span-3" : "sm:col-span-4"}>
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
