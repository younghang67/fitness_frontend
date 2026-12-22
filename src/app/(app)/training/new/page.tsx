import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { TrainingSetForm } from "@/components/training/training-set-form";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { requireAuth } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Log Training Set",
  description: "Record a weight training set with reps, weight, RPE, and rest period.",
};

async function NewTrainingSetContent({
  searchParams,
}: Pick<PageProps<"/training/new">, "searchParams">) {
  const [, params] = await Promise.all([requireAuth(), searchParams]);
  const defaultExercise = typeof params.exercise === "string" ? params.exercise.trim() : undefined;

  return <TrainingSetForm defaultExerciseName={defaultExercise} />;
}

export default function NewTrainingSetPage(props: PageProps<"/training/new">) {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/training"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to training log
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Log Weight Training Set
        </h1>
        <p className="mt-1 text-sm text-muted">
          Record repetitions, load, RPE, and rest interval. Matching active PR goals update
          automatically when you hit a new best.
        </p>
      </div>

      <Suspense fallback={<PageCardsSkeleton />}>
        <NewTrainingSetContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
