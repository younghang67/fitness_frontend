"use client";

import { useId, useState } from "react";
import { Beef, Clock, Dumbbell, Flame, Gauge, RotateCcw, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";
import type { BadgeTone } from "@/lib/format";
import type { GeneratedPlanResponse } from "@/types/plan";

export interface GeneratedPlanViewProps {
  result: GeneratedPlanResponse;
  onReset: () => void;
}

function toTitleCase(value: string): string {
  return value.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());
}

function getImpactMeta(impactLevel: string): { label: string; tone: BadgeTone } {
  const normalized = impactLevel.trim().toLowerCase();
  if (normalized === "low" || normalized === "low_impact") {
    return { label: "Low Impact", tone: "emerald" };
  }
  if (normalized === "medium" || normalized === "moderate" || normalized === "moderate_impact") {
    return { label: "Medium Impact", tone: "amber" };
  }
  if (normalized === "high" || normalized === "high_impact") {
    return { label: "High Impact", tone: "rose" };
  }
  return { label: toTitleCase(impactLevel) || "Standard", tone: "slate" };
}

function formatEquipmentLabel(equipment: string): string {
  const normalized = equipment.trim().toLowerCase();
  if (normalized === "none" || normalized === "bodyweight") {
    return "Bodyweight";
  }
  if (normalized === "basic_home") {
    return "Basic Home";
  }
  if (normalized === "gym") {
    return "Gym";
  }
  return toTitleCase(equipment);
}

function formatFreeTimeLabel(freeTime: string): string {
  const normalized = freeTime.trim().toLowerCase();
  if (normalized === "15_min") {
    return "15 min";
  }
  if (normalized === "30_min") {
    return "30 min";
  }
  if (normalized === "45_min") {
    return "45 min";
  }
  return toTitleCase(freeTime);
}

export function GeneratedPlanView({ result, onReset }: GeneratedPlanViewProps) {
  const { calorie_summary: summary, plan } = result;
  const tabBaseId = useId();
  const sortedDays = [...plan.days].sort((a, b) => a.day_number - b.day_number);
  const firstDayNumber = sortedDays[0]?.day_number ?? 1;

  const [selectedDayNumber, setSelectedDayNumber] = useState<number>(firstDayNumber);

  const activeDay =
    sortedDays.find((day) => day.day_number === selectedDayNumber) ?? sortedDays[0] ?? null;

  const sortedExercises = activeDay
    ? [...activeDay.exercises].sort((a, b) => a.sort_order - b.sort_order)
    : [];

  return (
    <div className="space-y-6">
      {/* Header & Action Bar */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              {plan.name || "Your Weight Loss Plan"}
            </h2>
            {summary.needs_low_impact && (
              <Badge tone="sky" className="gap-1">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Low-Impact Mode Enabled
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <Badge tone="slate">{toTitleCase(plan.experience_level)}</Badge>
            <Badge tone="slate">{formatEquipmentLabel(plan.equipment)}</Badge>
            <Badge tone="slate">{formatFreeTimeLabel(plan.free_time)} / session</Badge>
            <Badge tone="slate">{plan.days_per_week || sortedDays.length} days / week</Badge>
          </div>
        </div>

        <Button type="button" variant="outline" onClick={onReset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Edit Inputs / Regenerate
        </Button>
      </div>

      {/* Summary Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted uppercase">Target Calories</span>
              <Flame className="h-4 w-4 text-accent" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-foreground tabular-nums">
              {formatNumber(summary.target_calories, 0)}{" "}
              <span className="text-sm font-normal text-muted">kcal/day</span>
            </p>
            <p className="mt-1 text-xs text-muted">
              BMR {formatNumber(summary.bmr, 0)} · TDEE {formatNumber(summary.tdee, 0)} kcal
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted uppercase">Daily Protein</span>
              <Beef className="h-4 w-4 text-accent" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-2xl font-bold text-foreground tabular-nums">
              {formatNumber(summary.protein_grams, 0)}{" "}
              <span className="text-sm font-normal text-muted">g/day</span>
            </p>
            <p className="mt-1 text-xs text-muted">1.2 g/kg daily target for lean mass retention</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted uppercase">BMI</span>
              <Gauge className="h-4 w-4 text-accent" aria-hidden="true" />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <p className="font-mono text-2xl font-bold text-foreground tabular-nums">
                {formatNumber(summary.bmi, 2)}
              </p>
              {summary.needs_low_impact && <Badge tone="sky">Low-Impact Mode Enabled</Badge>}
            </div>
            <p className="mt-1 text-xs text-muted">
              {summary.needs_low_impact
                ? "High-impact exercises swapped for joint-friendly alternatives"
                : "Standard impact progression"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Multi-Day Workout Schedule */}
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>Workout Schedule</CardTitle>
              <CardDescription>
                Select a training day to review exercise order, muscle focus, interval timing, and
                impact level.
              </CardDescription>
            </div>
            {activeDay && (
              <span className="font-mono text-xs text-muted">
                {sortedExercises.length} {sortedExercises.length === 1 ? "exercise" : "exercises"}
              </span>
            )}
          </div>

          {sortedDays.length > 0 && (
            <div role="tablist" aria-label="Workout days" className="flex flex-wrap gap-2">
              {sortedDays.map((day) => {
                const isSelected = activeDay?.day_number === day.day_number;
                const tabId = `${tabBaseId}-tab-${day.day_number}`;
                const panelId = `${tabBaseId}-panel-${day.day_number}`;
                return (
                  <button
                    key={day.id ?? day.day_number}
                    id={tabId}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-controls={panelId}
                    onClick={() => setSelectedDayNumber(day.day_number)}
                    className={[
                      "cursor-pointer rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors",
                      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                      isSelected
                        ? "border-accent bg-accent text-accent-foreground shadow-xs"
                        : "border-border bg-surface text-muted hover:bg-surface-muted hover:text-foreground",
                    ].join(" ")}
                  >
                    {day.name || `Day ${day.day_number}`}
                  </button>
                );
              })}
            </div>
          )}
        </CardHeader>

        <CardContent className="p-0">
          {!activeDay || sortedExercises.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-muted">
              No exercises were scheduled for this day.
            </div>
          ) : (
            <div
              role="tabpanel"
              id={`${tabBaseId}-panel-${activeDay.day_number}`}
              aria-labelledby={`${tabBaseId}-tab-${activeDay.day_number}`}
              className="divide-y divide-border"
            >
              {sortedExercises.map((item, index) => {
                const impactMeta = getImpactMeta(item.exercise.impact_level);
                return (
                  <div
                    key={
                      item.id ?? `${activeDay.day_number}-${item.sort_order}-${item.exercise.name}`
                    }
                    className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3.5">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-muted font-mono text-xs font-semibold text-muted tabular-nums">
                        {index + 1}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <p className="font-semibold text-foreground">{item.exercise.name}</p>
                        {item.exercise.description && (
                          <p className="text-xs leading-relaxed text-muted">
                            {item.exercise.description}
                          </p>
                        )}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs text-muted">
                          {item.exercise.muscle_group && (
                            <span className="inline-flex items-center gap-1">
                              <Dumbbell className="h-3 w-3 text-accent" aria-hidden="true" />
                              {toTitleCase(item.exercise.muscle_group)}
                            </span>
                          )}
                          <span>Equipment: {formatEquipmentLabel(item.exercise.equipment)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2.5 pl-10 sm:pl-4">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-surface-muted px-3 py-1.5 font-mono text-xs font-semibold text-foreground tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                        {item.rounds} × {item.work_sec}s / {item.rest_sec}s rest
                      </span>
                      <Badge tone={impactMeta.tone}>{impactMeta.label}</Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
