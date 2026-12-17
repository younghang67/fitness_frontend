"use client";

import { useRouter } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-fields";
import { GOAL_STATUS_OPTIONS, GOAL_TYPE_OPTIONS } from "@/lib/constants";

export function GoalFilters({
  type,
  status,
  exerciseName,
}: {
  type?: string;
  status?: string;
  exerciseName?: string;
}) {
  const router = useRouter();

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams();

    const nextType = String(formData.get("type") ?? "").trim();
    const nextStatus = String(formData.get("status") ?? "").trim();
    const nextExercise = String(formData.get("exercise_name") ?? "").trim();

    if (nextType) params.set("type", nextType);
    if (nextStatus) params.set("status", nextStatus);
    if (nextExercise) params.set("exercise_name", nextExercise);

    const query = params.toString();
    router.push(query ? `/goals?${query}` : "/goals");
  };

  const hasFilters = Boolean(type || status || exerciseName);

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-3 rounded-2xl border border-border bg-surface p-4 sm:grid-cols-12"
    >
      <div className="sm:col-span-3">
        <label htmlFor="filter-type" className="sr-only">
          Goal type
        </label>
        <Select id="filter-type" name="type" defaultValue={type ?? ""}>
          <option value="">All goal types</option>
          {GOAL_TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      <div className="sm:col-span-3">
        <label htmlFor="filter-status" className="sr-only">
          Goal status
        </label>
        <Select id="filter-status" name="status" defaultValue={status ?? ""}>
          <option value="">All statuses</option>
          {GOAL_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      <div className="sm:col-span-4">
        <label htmlFor="filter-exercise" className="sr-only">
          Search by exercise name
        </label>
        <Input
          id="filter-exercise"
          name="exercise_name"
          type="search"
          defaultValue={exerciseName ?? ""}
          placeholder="Search exercise (e.g. Bench Press)..."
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
            aria-label="Reset filters"
            onClick={() => router.push("/goals")}
            className="px-3"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </form>
  );
}
