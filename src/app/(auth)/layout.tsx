import type { ReactNode } from "react";
import { CheckCircle2, Flame, Target } from "lucide-react";
import { BrandLogo } from "@/components/layout/brand-logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen flex-1 bg-background lg:grid-cols-12">
      {/* Athletic Brand Showcase Panel */}
      <div className="hero-glow bg-athletic-grid relative hidden flex-col justify-between border-r border-border p-12 lg:col-span-5 lg:flex">
        <BrandLogo href="/" />

        <div className="my-auto max-w-md space-y-6 py-12">
          <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
            Precision Fitness Tracking
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground xl:text-4xl">
            Turn daily consistency into measurable performance.
          </h1>
          <p className="text-sm leading-relaxed text-muted">
            Your body metrics, calorie baseline, weight targets, and gym personal records—synced
            automatically through your personal Kinetix profile.
          </p>

          <ul className="space-y-3 pt-2">
            {[
              {
                icon: Flame,
                text: "Live BMI, BMR, and TDEE calculation via Mifflin-St Jeor",
              },
              {
                icon: Target,
                text: "Automatic weight goal syncing with kg/lb unit conversion",
              },
              {
                icon: CheckCircle2,
                text: "Track strength, reps, time, and distance personal records",
              },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-foreground">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-muted">&copy; 2026 Kinetix Fitness</p>
      </div>

      {/* Form Column */}
      <div className="flex flex-col justify-center px-4 py-12 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <BrandLogo href="/" />
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
