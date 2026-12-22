import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Check, Dumbbell, Flame, RefreshCw, ShieldCheck } from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { BrandLogo } from "@/components/layout/brand-logo";
import { BodyFatCalculator } from "@/components/home/body-fat-calculator";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";

async function LandingBanner({ searchParams }: Pick<PageProps<"/">, "searchParams">) {
  const params = await searchParams;
  if (params.accountDeleted !== "1") {
    return null;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
      <Alert tone="info" title="Account deleted">
        Your account, fitness profile, goals, weight training sets, and active tokens have been
        permanently removed.
      </Alert>
    </div>
  );
}

const FEATURES = [
  {
    icon: Flame,
    title: "Know your numbers",
    description:
      "BMI, BMR and TDEE are calculated for you the moment you update your profile. No spreadsheets.",
  },
  {
    icon: RefreshCw,
    title: "Goals that update themselves",
    description:
      "Log a weigh-in once and every weight goal syncs automatically, in kg or lb, with achievements detected.",
  },
  {
    icon: Dumbbell,
    title: "A training log that counts",
    description:
      "Record reps, load, RPE and rest. Volume and estimated 1RM are computed, and matching PR goals advance.",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    description:
      "Secure, server-managed sessions keep your credentials off the client. Your data stays yours.",
  },
];

const STEPS = [
  {
    title: "Create an account",
    description: "Sign up in seconds and land straight in your dashboard.",
  },
  {
    title: "Add your profile",
    description: "Height, weight and activity level unlock your daily energy baseline.",
  },
  {
    title: "Set goals, log sets",
    description: "Track weight targets and personal records as you get stronger.",
  },
];

const PREVIEW_METRICS = [
  { label: "BMI", value: "24.7", note: "Normal" },
  { label: "BMR", value: "1,780", note: "kcal / day" },
  { label: "TDEE", value: "2,759", note: "kcal / day" },
];

function ProductPreview() {
  return (
    <div className="relative mx-auto max-w-3xl">
      <div
        aria-hidden="true"
        className="absolute inset-x-12 -top-6 bottom-0 -z-10 rounded-[2.5rem] bg-accent/10 blur-3xl"
      />
      <div className="rounded-3xl border border-border bg-surface p-2 shadow-lift">
        <div className="rounded-[1.25rem] border border-border bg-background p-5 sm:p-7">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted">Good morning</p>
              <p className="text-lg font-semibold tracking-tight text-foreground">Alex Morgan</p>
            </div>
            <Badge tone="emerald">On track</Badge>
          </div>

          <dl className="mt-6 grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-surface">
            {PREVIEW_METRICS.map((metric) => (
              <div key={metric.label} className="px-4 py-4 sm:px-5">
                <dt className="text-xs text-muted">{metric.label}</dt>
                <dd className="mt-1 text-xl font-semibold tracking-tight text-foreground tabular-nums sm:text-2xl">
                  {metric.value}
                </dd>
                <dd className="text-xs text-muted">{metric.note}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface p-4">
              <div className="flex items-baseline justify-between">
                <p className="text-sm font-medium text-foreground">Bench Press 100 kg</p>
                <span className="text-xs text-muted tabular-nums">90%</span>
              </div>
              <ProgressBar percentage={90} className="mt-3" />
              <p className="mt-2 text-xs text-muted tabular-nums">90 of 100 kg</p>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-4">
              <div className="flex items-baseline justify-between">
                <p className="text-sm font-medium text-foreground">Summer cut</p>
                <span className="text-xs font-medium text-accent">Achieved</span>
              </div>
              <ProgressBar percentage={100} achieved className="mt-3" />
              <p className="mt-2 text-xs text-muted tabular-nums">80 → 76 kg</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage(props: PageProps<"/">) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-background">
      <PublicHeader />

      <Suspense fallback={null}>
        <LandingBanner searchParams={props.searchParams} />
      </Suspense>

      <main className="flex-1">
        {/* Hero */}
        <section className="overflow-hidden px-4 pt-20 pb-24 sm:px-6 sm:pt-28">
          <div className="mx-auto max-w-3xl animate-fade-up text-center">
            <h1 className="text-5xl leading-[1.05] font-semibold tracking-[-0.04em] text-foreground sm:text-6xl lg:text-7xl">
              Fitness tracking,
              <br />
              <span className="text-muted">without the noise.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Your body metrics, weight goals and personal records in one calm, focused place.
            </p>
            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link href="/register" className={buttonClasses({ variant: "primary", size: "lg" })}>
                Get started free
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/login" className={buttonClasses({ variant: "ghost", size: "lg" })}>
                Sign in
              </Link>
            </div>
          </div>

          <div className="mt-16 animate-fade-up [animation-delay:150ms] sm:mt-20">
            <ProductPreview />
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-t border-border px-4 py-24 sm:px-6">
          <div className="mx-auto max-w-5xl">
            <div className="max-w-xl">
              <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Everything connected.
              </h2>
              <p className="mt-3 text-lg text-muted">
                Update one thing and the rest follows, so you can focus on training.
              </p>
            </div>

            <div className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div key={title} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-foreground shadow-soft">
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-semibold text-foreground">{title}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="border-t border-border px-4 py-24 sm:px-6">
          <div className="mx-auto max-w-5xl">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              Up and running in minutes.
            </h2>

            <ol className="mt-14 grid gap-10 md:grid-cols-3">
              {STEPS.map(({ title, description }, index) => (
                <li key={title} className="border-t border-foreground pt-5">
                  <span className="text-sm text-muted tabular-nums">0{index + 1}</span>
                  <h3 className="mt-2 font-semibold text-foreground">{title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 pb-24 sm:px-6">
          <div className="mx-auto max-w-5xl rounded-3xl bg-ink px-6 py-16 text-center text-ink-foreground sm:px-12">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Ready for your next goal?
            </h2>
            <ul className="mx-auto mt-6 flex max-w-lg flex-wrap justify-center gap-x-6 gap-y-2 text-sm opacity-70">
              {["Free to use", "No credit card", "Delete anytime"].map((item) => (
                <li key={item} className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <Link
              href="/register"
              className="mt-9 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-ink-foreground px-6 text-[15px] font-medium text-ink transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98]"
            >
              Create free account
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <BrandLogo href="/" />
          <nav aria-label="Footer" className="flex items-center gap-6 text-sm text-muted">
            <Link href="/login" className="transition-colors hover:text-foreground">
              Sign in
            </Link>
            <Link href="/register" className="transition-colors hover:text-foreground">
              Register
            </Link>
            <Link href="/dashboard" className="transition-colors hover:text-foreground">
              Dashboard
            </Link>
          </nav>
          <p className="text-xs text-muted">&copy; 2026 Kinetix Fitness</p>
        </div>
      </footer>
    </div>
  );
}
