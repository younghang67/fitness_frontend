import { Suspense } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  Flame,
  Gauge,
  RefreshCw,
  Scale,
  ShieldCheck,
  Target,
  TrendingUp,
} from "lucide-react";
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
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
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
    title: "Real-Time Metabolic Engine",
    description:
      "Automatically computes your Age, BMI category, Mifflin-St Jeor BMR, and activity-adjusted TDEE whenever you update your profile.",
  },
  {
    icon: RefreshCw,
    title: "Auto-Syncing Weight Goals",
    description:
      "Log a single weigh-in in kg and every active weight goal updates automatically—including seamless kg-to-lb conversions and achievement detection.",
  },
  {
    icon: Dumbbell,
    title: "Weight Training Log & Auto-PR Sync",
    description:
      "Record individual sets with reps, load, RPE, and rest intervals—automatically computing set volume, Epley 1RM, and advancing matching active PR goals.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Sanctum Sessions",
    description:
      "Server-managed HttpOnly session tokens keep credentials off the client, with rate-limited authentication and full account ownership.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Create your account",
    description:
      "Register in seconds with secure Laravel Sanctum authentication and land directly in your personal dashboard.",
  },
  {
    step: "02",
    title: "Dial in your profile",
    description:
      "Add height, weight, body fat, activity multiplier, and experience level to unlock instant BMI, BMR, and TDEE analytics.",
  },
  {
    step: "03",
    title: "Set targets & log PRs",
    description:
      "Create weight or personal record goals, filter by exercise or status, and watch progress bars lock in automatically as you improve.",
  },
];

export default function LandingPage(props: PageProps<"/">) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-background">
      <PublicHeader />

      <Suspense fallback={null}>
        <LandingBanner searchParams={props.searchParams} />
      </Suspense>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="hero-glow bg-athletic-grid relative overflow-hidden border-b border-border">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-28">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/90 px-3.5 py-1.5 text-xs font-semibold shadow-xs">
                <span className="h-2 w-2 rounded-full bg-accent" />
                <span className="text-foreground">Built for measurable athletic progression</span>
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                Train with precision. <span className="text-accent">Measure every milestone.</span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
                Kinetix unifies your biometric profile, daily energy expenditure (BMR &amp; TDEE),
                auto-syncing body weight targets, and exercise personal records in one fast, focused
                workspace.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/register"
                  className={buttonClasses({ variant: "primary", size: "lg" })}
                >
                  Start tracking free
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/login" className={buttonClasses({ variant: "outline", size: "lg" })}>
                  Sign in to account
                </Link>
              </div>

              <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-border pt-6">
                <div>
                  <dt className="text-xs font-medium text-muted uppercase">Biometrics</dt>
                  <dd className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
                    5 Live
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted uppercase">PR Units</dt>
                  <dd className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
                    7 Types
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted uppercase">Weight Sync</dt>
                  <dd className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
                    Auto
                  </dd>
                </div>
              </dl>
            </div>

            {/* Interactive-Style Telemetry Preview Card */}
            <div className="lg:col-span-6">
              <div className="relative rounded-3xl border border-border bg-surface/95 p-6 shadow-xl backdrop-blur-sm sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
                      <Activity className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">Athlete Telemetry</p>
                      <p className="text-xs text-muted">Computed from profile &amp; active goals</p>
                    </div>
                  </div>
                  <Badge tone="emerald">Normal BMI</Badge>
                </div>

                {/* Computed Metrics Grid */}
                <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                  <div className="rounded-2xl bg-surface-muted p-4">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
                      <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
                      BMI
                    </p>
                    <p className="mt-1.5 font-mono text-2xl font-bold text-foreground tabular-nums">
                      24.69
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-accent">180 cm · 80 kg</p>
                  </div>
                  <div className="rounded-2xl bg-surface-muted p-4">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
                      <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                      BMR
                    </p>
                    <p className="mt-1.5 font-mono text-2xl font-bold text-foreground tabular-nums">
                      1,780
                    </p>
                    <p className="mt-0.5 text-xs text-muted">kcal / day</p>
                  </div>
                  <div className="col-span-2 rounded-2xl bg-surface-muted p-4 sm:col-span-1">
                    <p className="flex items-center gap-1.5 text-xs font-medium text-muted">
                      <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                      TDEE
                    </p>
                    <p className="mt-1.5 font-mono text-2xl font-bold text-foreground tabular-nums">
                      2,759
                    </p>
                    <p className="mt-0.5 text-xs text-muted">1.55x moderate</p>
                  </div>
                </div>

                {/* Goal Progress Preview */}
                <div className="mt-5 space-y-3.5">
                  <div className="rounded-2xl border border-border p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-foreground">100kg Bench Press</p>
                        <p className="text-xs text-muted">Personal Record · Bench Press</p>
                      </div>
                      <Badge tone="sky">50%</Badge>
                    </div>
                    <ProgressBar percentage={50} className="mt-3" />
                    <div className="mt-2 flex justify-between font-mono text-xs text-muted tabular-nums">
                      <span>Current: 90 kg</span>
                      <span>Target: 100 kg</span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-foreground">Summer Cut</p>
                        <p className="text-xs text-muted">Weight Goal · Auto-synced with profile</p>
                      </div>
                      <Badge tone="emerald">Achieved</Badge>
                    </div>
                    <ProgressBar percentage={100} achieved className="mt-3" />
                    <div className="mt-2 flex justify-between font-mono text-xs text-muted tabular-nums">
                      <span>Start: 80 kg</span>
                      <span>Target: 76 kg</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
              Capabilities
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Every metric connected, zero spreadsheet friction
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted">
              Designed directly around your Fitness Tracking API so profile edits, body weight
              shifts, and strength breakthroughs stay in lockstep.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-border bg-surface p-6 transition-colors hover:border-accent/40"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Metrics Engine Spotlight */}
        <section id="metrics" className="border-y border-border bg-surface/60">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
                Metrics Engine
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
                Know your exact energy baseline
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                Whether you&apos;re cutting, maintaining, or chasing a new deadlift PR, your profile
                calculates Mifflin-St Jeor BMR and multiplies it across five calibrated activity
                levels—from Sedentary (1.2x) to Extra Active (1.9x).
              </p>
              <ul className="mt-6 space-y-3">
                {[
                  "Automatic BMI classification (underweight, normal, overweight, obese)",
                  "Instant profile weight sync across both kg and lb weight goals",
                  "Automatic goal achievement detection & status reversion",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-border bg-surface p-6 shadow-xs">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Scale className="h-4 w-4 text-accent" aria-hidden="true" />
                  Activity Level TDEE Multipliers
                </span>
                <span className="font-mono text-xs text-muted">Mifflin-St Jeor</span>
              </div>
              <div className="mt-2 divide-y divide-border text-sm">
                {[
                  ["Sedentary", "1.2x BMR", "Minimal exercise"],
                  ["Lightly Active", "1.375x BMR", "1–3 days / week"],
                  ["Moderately Active", "1.55x BMR", "3–5 days / week"],
                  ["Very Active", "1.725x BMR", "6–7 days / week"],
                  ["Extra Active", "1.9x BMR", "2x daily / physical job"],
                ].map(([label, mult, note]) => (
                  <div key={label} className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium text-foreground">{label}</p>
                      <p className="text-xs text-muted">{note}</p>
                    </div>
                    <span className="rounded-lg bg-surface-muted px-2.5 py-1 font-mono text-xs font-semibold text-foreground">
                      {mult}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Public Body Fat Calculator */}
        <section id="calculator" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
              Free Tool
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              U.S. Navy Body Fat Calculator
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted">
              Estimate your body fat percentage instantly using tape measurements in centimeters—no
              account required. Create a profile anytime to save your circumferences and keep body
              fat synced automatically.
            </p>
          </div>

          <div className="mt-10">
            <BodyFatCalculator />
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-t border-border bg-surface/40">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
            <div className="text-center">
              <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
                Workflow
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                From sign-up to first PR in three steps
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {STEPS.map(({ step, title, description }) => (
                <div
                  key={step}
                  className="relative rounded-2xl border border-border bg-surface p-6"
                >
                  <span className="font-mono text-sm font-bold text-accent">{step}</span>
                  <h3 className="mt-3 text-lg font-semibold text-foreground">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
                </div>
              ))}
            </div>

            {/* CTA Banner */}
            <div className="mt-16 overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-center text-white shadow-xl sm:px-12 dark:border dark:border-slate-800">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
                <Target className="h-6 w-6" aria-hidden="true" />
              </div>
              <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                Ready to lock in your next goal?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
                Create your free Kinetix account to set up your biometric profile and start tracking
                body weight and exercise personal records today.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  href="/register"
                  className={buttonClasses({ variant: "primary", size: "lg" })}
                >
                  Create free account
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-700 px-6 text-base font-semibold text-white transition-colors hover:bg-slate-800"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-surface">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6 lg:px-8">
          <BrandLogo href="/" />
          <div className="flex flex-wrap items-center gap-6 text-sm text-muted">
            <Link href="/login" className="transition-colors hover:text-foreground">
              Sign in
            </Link>
            <Link href="/register" className="transition-colors hover:text-foreground">
              Register
            </Link>
            <Link href="/dashboard" className="transition-colors hover:text-foreground">
              Dashboard
            </Link>
          </div>
          <p className="text-xs text-muted">&copy; 2026 Kinetix Fitness. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
