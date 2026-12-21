"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { GeneratedPlanView } from "@/components/plans/GeneratedPlanView";
import { PlanGeneratorForm } from "@/components/plans/PlanGeneratorForm";
import { Button } from "@/components/ui/button";
import type { GeneratePlanPayload, GeneratedPlanResponse } from "@/types/plan";

export function PlanGeneratorWorkspace({
  initialValues,
}: {
  initialValues?: Partial<GeneratePlanPayload>;
}) {
  const [generatedPlan, setGeneratedPlan] = useState<GeneratedPlanResponse | null>(null);
  const [showForm, setShowForm] = useState(true);

  const handleSuccess = (result: GeneratedPlanResponse) => {
    setGeneratedPlan(result);
    setShowForm(false);
  };

  const handleReset = () => {
    setShowForm(true);
  };

  const showingResults = Boolean(generatedPlan && !showForm);

  return (
    <div className="space-y-6">
      {generatedPlan && showForm && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface px-5 py-3.5 shadow-xs">
          <p className="text-sm text-muted">
            Adjust any input below and regenerate, or jump back to your current plan.
          </p>
          <Button type="button" variant="secondary" size="sm" onClick={() => setShowForm(false)}>
            View Current Plan
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </div>
      )}

      {/* Keep form mounted so previously entered biometrics and pill selections stay preserved */}
      <div className={showingResults ? "hidden" : undefined}>
        <PlanGeneratorForm onSuccess={handleSuccess} initialValues={initialValues} />
      </div>

      {showingResults && generatedPlan && (
        <GeneratedPlanView result={generatedPlan} onReset={handleReset} />
      )}
    </div>
  );
}
