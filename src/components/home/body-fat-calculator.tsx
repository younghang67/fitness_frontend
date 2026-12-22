"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Info, RotateCcw, Ruler } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { FieldHint, FieldLabel, Dropdown, Input } from "@/components/ui/form-fields";
import {
  CIRCUMFERENCE_LIMITS,
  FEMALE_BODY_FAT_CATEGORIES,
  MALE_BODY_FAT_CATEGORIES,
  evaluateUsNavyBodyFat,
} from "@/lib/body-fat";
import type { BodyFatGender } from "@/lib/body-fat";
import { GENDER_OPTIONS } from "@/lib/constants";
import { formatNumber } from "@/lib/format";

const DEFAULT_MALE = {
  heightCm: "180",
  neckCm: "38.5",
  waistCm: "82",
  hipCm: "96.5",
};

const DEFAULT_FEMALE = {
  heightCm: "165",
  neckCm: "33",
  waistCm: "72",
  hipCm: "96",
};

function parseNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

export function BodyFatCalculator() {
  const [gender, setGender] = useState<BodyFatGender>("male");
  const [heightCm, setHeightCm] = useState(DEFAULT_MALE.heightCm);
  const [neckCm, setNeckCm] = useState(DEFAULT_MALE.neckCm);
  const [waistCm, setWaistCm] = useState(DEFAULT_MALE.waistCm);
  const [hipCm, setHipCm] = useState(DEFAULT_MALE.hipCm);

  const isFemale = gender === "female";

  const handleGenderChange = (next: string) => {
    if (next !== "male" && next !== "female") return;
    setGender(next);
  };

  const handleResetSample = () => {
    const sample = isFemale ? DEFAULT_FEMALE : DEFAULT_MALE;
    setHeightCm(sample.heightCm);
    setNeckCm(sample.neckCm);
    setWaistCm(sample.waistCm);
    setHipCm(sample.hipCm);
  };

  const handleClear = () => {
    setHeightCm("");
    setNeckCm("");
    setWaistCm("");
    setHipCm("");
  };

  const parsedHeight = parseNumber(heightCm);
  const parsedNeck = parseNumber(neckCm);
  const parsedWaist = parseNumber(waistCm);
  const parsedHip = parseNumber(hipCm);

  const hasAllFields =
    parsedHeight !== null &&
    parsedNeck !== null &&
    parsedWaist !== null &&
    (!isFemale || parsedHip !== null);

  const evaluation = hasAllFields
    ? evaluateUsNavyBodyFat({
        gender,
        heightCm: parsedHeight,
        neckCm: parsedNeck,
        waistCm: parsedWaist,
        hipCm: isFemale ? parsedHip : null,
      })
    : null;

  const categories = isFemale ? FEMALE_BODY_FAT_CATEGORIES : MALE_BODY_FAT_CATEGORIES;

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Input Card */}
      <div className="rounded-3xl border border-border bg-surface p-6 shadow-xs sm:p-7 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Ruler className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-semibold text-foreground">Measurements (cm)</h3>
              <p className="text-xs text-muted">Converted internally via inch = cm &divide; 2.54</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button type="button" variant="ghost" size="sm" onClick={handleResetSample}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Sample
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={handleClear}>
              Clear
            </Button>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="public-bf-gender">Gender</FieldLabel>
              <Dropdown
                id="public-bf-gender"
                value={gender}
                onChange={handleGenderChange}
                options={GENDER_OPTIONS}
              />
            </div>

            <div>
              <FieldLabel htmlFor="public-bf-height">Height (cm)</FieldLabel>
              <Input
                id="public-bf-height"
                type="number"
                step="0.1"
                min={CIRCUMFERENCE_LIMITS.height.min}
                max={CIRCUMFERENCE_LIMITS.height.max}
                value={heightCm}
                onChange={(event) => setHeightCm(event.target.value)}
                placeholder={isFemale ? "165" : "180"}
                suffix="cm"
              />
              <FieldHint>50 – 300 cm</FieldHint>
            </div>
          </div>

          <div className={`grid gap-4 ${isFemale ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            <div>
              <FieldLabel htmlFor="public-bf-neck">Neck (cm)</FieldLabel>
              <Input
                id="public-bf-neck"
                type="number"
                step="0.1"
                min={CIRCUMFERENCE_LIMITS.neck.min}
                max={CIRCUMFERENCE_LIMITS.neck.max}
                value={neckCm}
                onChange={(event) => setNeckCm(event.target.value)}
                placeholder={isFemale ? "33" : "38.5"}
                suffix="cm"
              />
              <FieldHint>Below larynx</FieldHint>
            </div>

            <div>
              <FieldLabel htmlFor="public-bf-waist">Waist (cm)</FieldLabel>
              <Input
                id="public-bf-waist"
                type="number"
                step="0.1"
                min={CIRCUMFERENCE_LIMITS.waist.min}
                max={CIRCUMFERENCE_LIMITS.waist.max}
                value={waistCm}
                onChange={(event) => setWaistCm(event.target.value)}
                placeholder={isFemale ? "72" : "82"}
                suffix="cm"
              />
              <FieldHint>{isFemale ? "Narrowest point" : "At navel level"}</FieldHint>
            </div>

            {isFemale && (
              <div>
                <FieldLabel htmlFor="public-bf-hip">Hip (cm)</FieldLabel>
                <Input
                  id="public-bf-hip"
                  type="number"
                  step="0.1"
                  min={CIRCUMFERENCE_LIMITS.hip.min}
                  max={CIRCUMFERENCE_LIMITS.hip.max}
                  value={hipCm}
                  onChange={(event) => setHipCm(event.target.value)}
                  placeholder="96"
                  suffix="cm"
                />
                <FieldHint>Widest point</FieldHint>
              </div>
            )}
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl bg-surface-muted/70 p-3.5 text-xs leading-relaxed text-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <p>
              Keep the measuring tape level and snug without compressing the skin. Measure waist
              relaxed after a normal exhale.
              {isFemale
                ? " For women, hip circumference is measured at the widest point around the hips."
                : ""}
            </p>
          </div>
        </div>
      </div>

      {/* Live Result Card */}
      <div className="flex flex-col justify-between rounded-3xl border border-border bg-surface p-6 shadow-xs sm:p-7 lg:col-span-5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-semibold tracking-wider text-muted uppercase">
              <Calculator className="h-4 w-4 text-accent" aria-hidden="true" />
              U.S. Navy Estimate
            </span>
            {evaluation?.ok && (
              <Badge tone={evaluation.category.tone}>{evaluation.category.label}</Badge>
            )}
          </div>

          {evaluation?.ok ? (
            <>
              <div className="mt-4 flex items-baseline gap-2">
                <p className="font-mono text-5xl font-extrabold tracking-tight text-foreground tabular-nums">
                  {formatNumber(evaluation.bodyFatPercentage, 1)}
                  <span className="text-2xl font-bold text-accent">%</span>
                </p>
                <span className="text-xs text-muted">estimated body fat</span>
              </div>

              {/* Inch conversion readout */}
              <div className="mt-5 rounded-2xl bg-surface-muted/70 p-3.5">
                <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">
                  Formula Inputs (cm &rarr; in)
                </p>
                <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 font-mono text-xs tabular-nums">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Height</dt>
                    <dd className="font-semibold text-foreground">
                      {formatNumber(evaluation.inches.heightIn, 1)} in
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Neck</dt>
                    <dd className="font-semibold text-foreground">
                      {formatNumber(evaluation.inches.neckIn, 1)} in
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Waist</dt>
                    <dd className="font-semibold text-foreground">
                      {formatNumber(evaluation.inches.waistIn, 1)} in
                    </dd>
                  </div>
                  {evaluation.inches.hipIn !== null && (
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted">Hip</dt>
                      <dd className="font-semibold text-foreground">
                        {formatNumber(evaluation.inches.hipIn, 1)} in
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-border bg-surface-muted/40 p-5 text-center">
              <p className="font-mono text-3xl font-bold text-muted/70 tabular-nums">— %</p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                {evaluation && !evaluation.ok
                  ? evaluation.reason
                  : isFemale
                    ? "Enter height, neck, waist, and hip measurements in cm to calculate body fat %."
                    : "Enter height, neck, and waist measurements in cm to calculate body fat %."}
              </p>
            </div>
          )}

          {/* ACE Reference Ranges */}
          <div className="mt-5">
            <p className="text-[11px] font-semibold tracking-wider text-muted uppercase">
              ACE Reference Ranges ({isFemale ? "Women" : "Men"})
            </p>
            <div className="mt-2 space-y-1.5">
              {categories.map((cat) => {
                const isActive = evaluation?.ok && evaluation.category.key === cat.key;
                return (
                  <div
                    key={cat.key}
                    className={`flex items-center justify-between rounded-xl px-3 py-1.5 text-xs transition-colors ${
                      isActive
                        ? "bg-accent-soft font-semibold text-foreground ring-1 ring-accent/30"
                        : "text-muted"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          isActive ? "bg-accent" : "bg-border"
                        }`}
                      />
                      {cat.label}
                    </span>
                    <span className="font-mono tabular-nums">{cat.rangeLabel}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-4">
          <Link
            href="/register"
            className={buttonClasses({ variant: "outline", size: "sm", className: "w-full" })}
          >
            Save to your Kinetix profile
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
