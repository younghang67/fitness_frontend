import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GoalForm } from "@/components/goals/goal-form";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { requireAuth } from "@/lib/dal";

export const metadata: Metadata = {
  title: "New Goal",
  description: "Create a new body weight or exercise personal record goal.",
};

async function NewGoalContent() {
  const { user } = await requireAuth();
  return <GoalForm profileWeightKg={user.profile?.weight_kg ?? null} />;
}

export default function NewGoalPage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/goals"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to goals
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Create New Goal
        </h1>
        <p className="mt-1 text-sm text-muted">
          Track a body weight cut/bulk target or a strength, rep, duration, or distance PR.
        </p>
      </div>

      <Suspense fallback={<PageCardsSkeleton />}>
        <NewGoalContent />
      </Suspense>
    </div>
  );
}
