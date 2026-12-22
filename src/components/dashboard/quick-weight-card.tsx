"use client";

import { useActionState } from "react";
import { Scale } from "lucide-react";
import { quickWeightUpdateAction } from "@/actions/profile";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldError, FieldLabel, Input } from "@/components/ui/form-fields";
import { INITIAL_ACTION_STATE } from "@/types/api";

export function QuickWeightCard({ currentWeightKg }: { currentWeightKg: number }) {
  const [state, action, pending] = useActionState(quickWeightUpdateAction, INITIAL_ACTION_STATE);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Scale className="h-4 w-4 text-accent" aria-hidden="true" />
          <CardTitle className="text-base">Quick Weight Check-In</CardTitle>
        </div>
        <CardDescription>
          Updates your profile weight and automatically syncs active weight goals (kg &amp; lb).
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {state.status === "success" && state.message && (
          <Alert tone="success">{state.message}</Alert>
        )}
        {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}

        <form action={action} className="space-y-3">
          <div>
            <FieldLabel htmlFor="quick-weight-kg">Current weight (kg)</FieldLabel>
            <Input
              id="quick-weight-kg"
              name="weight_kg"
              type="number"
              step="0.1"
              min="20"
              max="500"
              defaultValue={currentWeightKg}
              suffix="kg"
              required
              hasError={Boolean(state.errors?.weight_kg)}
            />
            <FieldError errors={state.errors?.weight_kg} />
          </div>
          <Button type="submit" loading={pending} className="w-full">
            {pending ? "Syncing weight..." : "Log weight & sync goals"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
