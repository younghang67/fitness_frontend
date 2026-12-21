import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computeTrainingSetPreviewMetrics,
  formatDate,
  formatDateTime,
  formatGoalValue,
  formatRestDuration,
  formatWeightLoad,
  getBmiCategoryMeta,
  getGoalStatusMeta,
  getRpeMeta,
  getSafeRedirectPath,
  getUserStatusMeta,
  toDateTimeLocalValue,
} from "./format.ts";

describe("format utilities", () => {
  it("formats goal values with unit suffixes", () => {
    assert.equal(formatGoalValue(100, "kg"), "100 kg");
    assert.equal(formatGoalValue(165.5, "lb"), "165.5 lb");
    assert.equal(formatGoalValue(12, "reps"), "12 reps");
    assert.equal(formatGoalValue(45, "seconds"), "45 s");
    assert.equal(formatGoalValue(5, "kilometers"), "5 km");
  });

  it("formats ISO dates deterministically in UTC", () => {
    assert.equal(formatDate("2026-12-17"), "Dec 17, 2026");
    assert.equal(formatDate("2026-12-17T10:30:00.000000Z"), "Dec 17, 2026");
    assert.equal(formatDate(null), "—");
  });

  it("formats datetimes and datetime-local values deterministically in UTC", () => {
    assert.equal(formatDateTime("2026-12-20T17:30:00.000000Z"), "Dec 20, 2026, 17:30");
    assert.equal(formatDateTime(null), "—");
    assert.equal(toDateTimeLocalValue("2026-12-20T17:30:00.000000Z"), "2026-12-20T17:30");
    assert.equal(toDateTimeLocalValue(null), "");
  });

  it("formats weight training set loads, rest durations, RPE, and Epley metrics", () => {
    assert.equal(formatWeightLoad(0, "kg"), "Bodyweight");
    assert.equal(formatWeightLoad(80, "kg"), "80 kg");
    assert.equal(formatWeightLoad(185.5, "lb"), "185.5 lb");

    assert.equal(formatRestDuration(null), "—");
    assert.equal(formatRestDuration(0), "0s");
    assert.equal(formatRestDuration(45), "45s");
    assert.equal(formatRestDuration(60), "1m");
    assert.equal(formatRestDuration(90), "1m 30s");

    assert.equal(getRpeMeta(null), null);
    assert.deepEqual(getRpeMeta(9.5), { label: "RPE 9.5", tone: "rose" });
    assert.deepEqual(getRpeMeta(8.5), { label: "RPE 8.5", tone: "amber" });
    assert.deepEqual(getRpeMeta(6), { label: "RPE 6", tone: "sky" });
    assert.deepEqual(getRpeMeta(4), { label: "RPE 4", tone: "emerald" });

    assert.deepEqual(computeTrainingSetPreviewMetrics(80, 10), {
      volume: 800,
      estimated_one_rep_max: 106.67,
    });
    assert.deepEqual(computeTrainingSetPreviewMetrics(100, 1), {
      volume: 100,
      estimated_one_rep_max: 100,
    });
    assert.deepEqual(computeTrainingSetPreviewMetrics(0, 15), {
      volume: 0,
      estimated_one_rep_max: null,
    });
  });

  it("maps BMI categories and goal statuses to badge metadata", () => {
    assert.deepEqual(getBmiCategoryMeta("normal"), { label: "Normal", tone: "emerald" });
    assert.deepEqual(getBmiCategoryMeta("obese"), { label: "Obese", tone: "rose" });
    assert.deepEqual(getGoalStatusMeta("achieved"), { label: "Achieved", tone: "emerald" });
    assert.deepEqual(getGoalStatusMeta("paused"), { label: "Paused", tone: "amber" });
    assert.deepEqual(getUserStatusMeta(true), { label: "Active", tone: "emerald" });
    assert.deepEqual(getUserStatusMeta(undefined), { label: "Active", tone: "emerald" });
    assert.deepEqual(getUserStatusMeta(false), { label: "Deactivated", tone: "rose" });
  });

  it("sanitizes post-login redirect paths against open redirects", () => {
    assert.equal(getSafeRedirectPath("/goals?type=weight"), "/goals?type=weight");
    assert.equal(getSafeRedirectPath("https://evil.example"), "/dashboard");
    assert.equal(getSafeRedirectPath("//evil.example"), "/dashboard");
    assert.equal(getSafeRedirectPath("/login"), "/dashboard");
    assert.equal(getSafeRedirectPath("/api/auth/session-expired"), "/dashboard");
    assert.equal(getSafeRedirectPath(undefined), "/dashboard");
  });
});
