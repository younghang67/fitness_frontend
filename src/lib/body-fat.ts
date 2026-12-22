import type { BadgeTone } from "./format";

export const CM_PER_INCH = 2.54;

export type BodyFatGender = "male" | "female";

export type BodyFatCategoryKey = "essential" | "athletes" | "fitness" | "average" | "obese";

export interface BodyFatCategoryMeta {
  key: BodyFatCategoryKey;
  label: string;
  rangeLabel: string;
  tone: BadgeTone;
}

export interface UsNavyBodyFatInput {
  gender: BodyFatGender;
  heightCm: number;
  neckCm: number;
  waistCm: number;
  hipCm?: number | null;
}

export interface UsNavyInchesBreakdown {
  heightIn: number;
  neckIn: number;
  waistIn: number;
  hipIn: number | null;
}

export type UsNavyBodyFatResult =
  | {
      ok: true;
      bodyFatPercentage: number;
      rawBodyFatPercentage: number;
      category: BodyFatCategoryMeta;
      inches: UsNavyInchesBreakdown;
    }
  | {
      ok: false;
      reason: string;
    };

export const CIRCUMFERENCE_LIMITS = {
  height: { min: 50, max: 300 },
  neck: { min: 15, max: 100 },
  waist: { min: 30, max: 300 },
  hip: { min: 30, max: 300 },
  bodyFat: { min: 1, max: 75 },
} as const;

export const MALE_BODY_FAT_CATEGORIES: readonly BodyFatCategoryMeta[] = [
  { key: "essential", label: "Essential Fat", rangeLabel: "2–5%", tone: "sky" },
  { key: "athletes", label: "Athletes", rangeLabel: "6–13%", tone: "emerald" },
  { key: "fitness", label: "Fitness", rangeLabel: "14–17%", tone: "emerald" },
  { key: "average", label: "Average", rangeLabel: "18–24%", tone: "amber" },
  { key: "obese", label: "Obese", rangeLabel: "25%+", tone: "rose" },
];

export const FEMALE_BODY_FAT_CATEGORIES: readonly BodyFatCategoryMeta[] = [
  { key: "essential", label: "Essential Fat", rangeLabel: "10–13%", tone: "sky" },
  { key: "athletes", label: "Athletes", rangeLabel: "14–20%", tone: "emerald" },
  { key: "fitness", label: "Fitness", rangeLabel: "21–24%", tone: "emerald" },
  { key: "average", label: "Average", rangeLabel: "25–31%", tone: "amber" },
  { key: "obese", label: "Obese", rangeLabel: "32%+", tone: "rose" },
];

/**
 * Converts centimeters to inches using inch = cm / 2.54.
 */
export function cmToInches(cm: number): number {
  return cm / CM_PER_INCH;
}

/**
 * Returns the ACE body fat category metadata for a given gender and body fat percentage.
 */
export function getBodyFatCategoryMeta(
  gender: BodyFatGender,
  bodyFatPercentage: number
): BodyFatCategoryMeta {
  if (gender === "female") {
    if (bodyFatPercentage < 14) return FEMALE_BODY_FAT_CATEGORIES[0];
    if (bodyFatPercentage < 21) return FEMALE_BODY_FAT_CATEGORIES[1];
    if (bodyFatPercentage < 25) return FEMALE_BODY_FAT_CATEGORIES[2];
    if (bodyFatPercentage < 32) return FEMALE_BODY_FAT_CATEGORIES[3];
    return FEMALE_BODY_FAT_CATEGORIES[4];
  }

  if (bodyFatPercentage < 6) return MALE_BODY_FAT_CATEGORIES[0];
  if (bodyFatPercentage < 14) return MALE_BODY_FAT_CATEGORIES[1];
  if (bodyFatPercentage < 18) return MALE_BODY_FAT_CATEGORIES[2];
  if (bodyFatPercentage < 25) return MALE_BODY_FAT_CATEGORIES[3];
  return MALE_BODY_FAT_CATEGORIES[4];
}

/**
 * Evaluates the U.S. Navy Body Fat Formula using measurements in centimeters,
 * converting each value to inches via `cm / 2.54`:
 *
 * - Men:   86.010 * log10(waist - neck) - 70.041 * log10(height) + 36.76
 * - Women: 163.205 * log10(waist + hip - neck) - 97.684 * log10(height) - 78.387
 */
export function evaluateUsNavyBodyFat(input: UsNavyBodyFatInput): UsNavyBodyFatResult {
  const { gender, heightCm, neckCm, waistCm, hipCm } = input;

  if (!Number.isFinite(heightCm) || heightCm <= 0) {
    return { ok: false, reason: "Enter a valid height in cm." };
  }
  if (!Number.isFinite(neckCm) || neckCm <= 0) {
    return { ok: false, reason: "Enter a valid neck circumference in cm." };
  }
  if (!Number.isFinite(waistCm) || waistCm <= 0) {
    return { ok: false, reason: "Enter a valid waist circumference in cm." };
  }

  const heightIn = cmToInches(heightCm);
  const neckIn = cmToInches(neckCm);
  const waistIn = cmToInches(waistCm);

  let rawBodyFatPercentage: number;
  let hipIn: number | null = null;

  if (gender === "female") {
    if (hipCm === null || hipCm === undefined || !Number.isFinite(hipCm) || hipCm <= 0) {
      return { ok: false, reason: "Enter a valid hip circumference in cm." };
    }
    hipIn = cmToInches(hipCm);
    const abdominalSum = waistIn + hipIn - neckIn;
    if (abdominalSum <= 0) {
      return {
        ok: false,
        reason: "Waist plus hip circumference must be greater than neck circumference.",
      };
    }
    rawBodyFatPercentage =
      163.205 * Math.log10(abdominalSum) - 97.684 * Math.log10(heightIn) - 78.387;
  } else {
    const waistNeckDiff = waistIn - neckIn;
    if (waistNeckDiff <= 0) {
      return {
        ok: false,
        reason: "Waist circumference must be greater than neck circumference.",
      };
    }
    rawBodyFatPercentage =
      86.01 * Math.log10(waistNeckDiff) - 70.041 * Math.log10(heightIn) + 36.76;
  }

  if (!Number.isFinite(rawBodyFatPercentage)) {
    return { ok: false, reason: "Measurements could not produce a valid body fat estimate." };
  }

  const bodyFatPercentage = Math.round(rawBodyFatPercentage * 10) / 10;

  if (
    bodyFatPercentage < CIRCUMFERENCE_LIMITS.bodyFat.min ||
    bodyFatPercentage > CIRCUMFERENCE_LIMITS.bodyFat.max
  ) {
    return {
      ok: false,
      reason: `Calculated body fat (${bodyFatPercentage}%) is outside the supported ${CIRCUMFERENCE_LIMITS.bodyFat.min}%–${CIRCUMFERENCE_LIMITS.bodyFat.max}% range. Please double-check your measurements.`,
    };
  }

  return {
    ok: true,
    bodyFatPercentage,
    rawBodyFatPercentage,
    category: getBodyFatCategoryMeta(gender, bodyFatPercentage),
    inches: {
      heightIn,
      neckIn,
      waistIn,
      hipIn,
    },
  };
}

/**
 * Convenience helper returning the rounded U.S. Navy body fat percentage (1 decimal place)
 * or `null` when inputs are incomplete or invalid.
 */
export function calculateUsNavyBodyFat(input: {
  gender: string | null | undefined;
  heightCm: number | null | undefined;
  neckCm: number | null | undefined;
  waistCm: number | null | undefined;
  hipCm?: number | null | undefined;
}): number | null {
  if (input.gender !== "male" && input.gender !== "female") {
    return null;
  }
  if (
    input.heightCm === null ||
    input.heightCm === undefined ||
    input.neckCm === null ||
    input.neckCm === undefined ||
    input.waistCm === null ||
    input.waistCm === undefined
  ) {
    return null;
  }

  const result = evaluateUsNavyBodyFat({
    gender: input.gender,
    heightCm: input.heightCm,
    neckCm: input.neckCm,
    waistCm: input.waistCm,
    hipCm: input.hipCm,
  });

  return result.ok ? result.bodyFatPercentage : null;
}
