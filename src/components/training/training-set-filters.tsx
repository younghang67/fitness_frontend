"use client";

import { useRouter } from "next/navigation";
import { RotateCcw, Search } from "lucide-react";
import { UserAutocompleteInput } from "@/components/admin/user-autocomplete-input";
import { Button } from "@/components/ui/button";
import { DatePicker, Dropdown, Input } from "@/components/ui/form-fields";
import { WEIGHT_UNIT_OPTIONS } from "@/lib/constants";
import type { UserAutocompleteItem } from "@/types/api";

export function TrainingSetFilters({
  basePath = "/training",
  paramPrefix = "",
  hash = "",
  enableUserAutocomplete = false,
  userId,
  userName,
  selectedUserLabel,
  exerciseName,
  weightUnit,
  minReps,
  performedFrom,
  performedTo,
  preserveParams,
}: {
  basePath?: string;
  paramPrefix?: string;
  hash?: string;
  enableUserAutocomplete?: boolean;
  userId?: number;
  userName?: string;
  selectedUserLabel?: string;
  exerciseName?: string;
  weightUnit?: string;
  minReps?: number;
  performedFrom?: string;
  performedTo?: string;
  preserveParams?: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const keyOf = (name: string) => `${paramPrefix}${name}`;

  const navigateWith = (next: {
    userId?: number;
    userName?: string;
    exerciseName?: string;
    weightUnit?: string;
    minReps?: string | number;
    performedFrom?: string;
    performedTo?: string;
  }) => {
    const params = new URLSearchParams();

    if (preserveParams) {
      for (const [k, v] of Object.entries(preserveParams)) {
        if (v) params.set(k, v);
      }
    }

    if (enableUserAutocomplete) {
      if (next.userId) {
        params.set(keyOf("user_id"), String(next.userId));
      } else if (next.userName?.trim()) {
        params.set(keyOf("user_name"), next.userName.trim());
      }
    }
    if (next.exerciseName?.trim()) params.set(keyOf("exercise_name"), next.exerciseName.trim());
    if (next.weightUnit) params.set(keyOf("weight_unit"), next.weightUnit);
    if (next.minReps !== undefined && String(next.minReps).trim() !== "") {
      params.set(keyOf("min_reps"), String(next.minReps).trim());
    }
    if (next.performedFrom) params.set(keyOf("performed_from"), next.performedFrom);
    if (next.performedTo) params.set(keyOf("performed_to"), next.performedTo);

    const query = params.toString();
    router.push(`${query ? `${basePath}?${query}` : basePath}${hash}`);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const rawUserId = String(formData.get("user_id") ?? "").trim();
    const parsedUserId = rawUserId ? Number.parseInt(rawUserId, 10) : NaN;
    const nextUserId = Number.isFinite(parsedUserId) && parsedUserId > 0 ? parsedUserId : undefined;
    const nextUserName = String(formData.get("user_name") ?? "").trim();

    navigateWith({
      userId: nextUserId,
      userName: nextUserId ? undefined : nextUserName,
      exerciseName: String(formData.get("exercise_name") ?? "").trim(),
      weightUnit: String(formData.get("weight_unit") ?? "").trim(),
      minReps: String(formData.get("min_reps") ?? "").trim(),
      performedFrom: String(formData.get("performed_from") ?? "").trim(),
      performedTo: String(formData.get("performed_to") ?? "").trim(),
    });
  };

  const handleSelectUser = (user: UserAutocompleteItem) => {
    navigateWith({
      userId: user.id,
      exerciseName,
      weightUnit,
      minReps,
      performedFrom,
      performedTo,
    });
  };

  const handleClearUser = () => {
    navigateWith({
      userId: undefined,
      userName: undefined,
      exerciseName,
      weightUnit,
      minReps,
      performedFrom,
      performedTo,
    });
  };

  const handleReset = () => {
    const params = new URLSearchParams();
    if (preserveParams) {
      for (const [k, v] of Object.entries(preserveParams)) {
        if (v) params.set(k, v);
      }
    }
    const query = params.toString();
    router.push(`${query ? `${basePath}?${query}` : basePath}${hash}`);
  };

  const hasFilters = Boolean(
    (enableUserAutocomplete && (userId || userName)) ||
    exerciseName ||
    weightUnit ||
    minReps ||
    performedFrom ||
    performedTo
  );

  const formKey = [
    userId ?? "",
    userName ?? "",
    exerciseName ?? "",
    weightUnit ?? "",
    minReps ?? "",
    performedFrom ?? "",
    performedTo ?? "",
  ].join("|");

  return (
    <form
      key={formKey}
      onSubmit={handleSubmit}
      className="space-y-3 rounded-2xl border border-border bg-surface p-4"
    >
      <div className="grid gap-3 sm:grid-cols-12">
        {enableUserAutocomplete && (
          <div className="sm:col-span-3">
            <label htmlFor={`${paramPrefix}filter-user-autocomplete`} className="sr-only">
              Filter by member name
            </label>
            <UserAutocompleteInput
              key={`${userId ?? ""}-${selectedUserLabel ?? userName ?? ""}`}
              id={`${paramPrefix}filter-user-autocomplete`}
              initialUserId={userId}
              initialValue={selectedUserLabel ?? userName ?? ""}
              placeholder="Search member name..."
              onSelectUser={handleSelectUser}
              onClear={handleClearUser}
            />
          </div>
        )}

        <div className={enableUserAutocomplete ? "sm:col-span-4" : "sm:col-span-5"}>
          <label htmlFor={`${paramPrefix}filter-exercise`} className="sr-only">
            Search by exercise name
          </label>
          <Input
            id={`${paramPrefix}filter-exercise`}
            name="exercise_name"
            type="search"
            defaultValue={exerciseName ?? ""}
            placeholder="Search exercise (e.g. Bench Press)..."
          />
        </div>

        <div className={enableUserAutocomplete ? "sm:col-span-3" : "sm:col-span-4"}>
          <label htmlFor={`${paramPrefix}filter-unit`} className="sr-only">
            Weight unit
          </label>
          <Dropdown
            id={`${paramPrefix}filter-unit`}
            name="weight_unit"
            defaultValue={weightUnit ?? ""}
            placeholder="All weight units"
            options={[{ value: "", label: "All weight units" }, ...WEIGHT_UNIT_OPTIONS]}
          />
        </div>

        <div className={enableUserAutocomplete ? "sm:col-span-2" : "sm:col-span-3"}>
          <label htmlFor={`${paramPrefix}filter-min-reps`} className="sr-only">
            Minimum reps
          </label>
          <Input
            id={`${paramPrefix}filter-min-reps`}
            name="min_reps"
            type="number"
            min="1"
            max="1000"
            step="1"
            defaultValue={minReps ?? ""}
            placeholder="Min reps"
            suffix="reps"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-12">
        <div className="sm:col-span-5">
          <label
            htmlFor={`${paramPrefix}filter-from`}
            className="mb-1 block text-[11px] font-medium text-muted"
          >
            Performed from
          </label>
          <DatePicker
            id={`${paramPrefix}filter-from`}
            name="performed_from"
            defaultValue={performedFrom ?? ""}
            placeholder="Start date"
          />
        </div>

        <div className="sm:col-span-5">
          <label
            htmlFor={`${paramPrefix}filter-to`}
            className="mb-1 block text-[11px] font-medium text-muted"
          >
            Performed to
          </label>
          <DatePicker
            id={`${paramPrefix}filter-to`}
            name="performed_to"
            defaultValue={performedTo ?? ""}
            placeholder="End date"
          />
        </div>

        <div className="flex items-end gap-2 sm:col-span-2">
          <Button type="submit" className="flex-1">
            <Search className="h-4 w-4" aria-hidden="true" />
            Filter
          </Button>
          {hasFilters && (
            <Button
              type="button"
              variant="outline"
              aria-label="Reset training set filters"
              onClick={handleReset}
              className="px-3"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
