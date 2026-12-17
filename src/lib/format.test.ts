import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatDate,
  formatGoalValue,
  getBmiCategoryMeta,
  getGoalStatusMeta,
  getSafeRedirectPath,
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

  it("maps BMI categories and goal statuses to badge metadata", () => {
    assert.deepEqual(getBmiCategoryMeta("normal"), { label: "Normal", tone: "emerald" });
    assert.deepEqual(getBmiCategoryMeta("obese"), { label: "Obese", tone: "rose" });
    assert.deepEqual(getGoalStatusMeta("achieved"), { label: "Achieved", tone: "emerald" });
    assert.deepEqual(getGoalStatusMeta("paused"), { label: "Paused", tone: "amber" });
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
