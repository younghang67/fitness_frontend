import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import type { GeneratePlanPayload, GeneratedPlanResponse } from "../../types/plan";
import { ApiError, generateWeightLossPlan } from "./plans.ts";

const SAMPLE_PAYLOAD: GeneratePlanPayload = {
  gender: "male",
  age: 30,
  height_cm: 180,
  weight_kg: 80,
  experience_level: "beginner",
  equipment: "none",
  free_time: "30_min",
  days_per_week: 3,
  activity_level: "light",
};

const SAMPLE_RESPONSE: GeneratedPlanResponse = {
  calorie_summary: {
    bmi: 24.69,
    needs_low_impact: false,
    bmr: 1780,
    tdee: 2448,
    target_calories: 1948,
    protein_grams: 96,
  },
  plan: {
    id: 1,
    user_id: 1,
    plan_template_id: 1,
    name: "Beginner Bodyweight 3-Day Weight Loss",
    experience_level: "beginner",
    equipment: "none",
    free_time: "30_min",
    days_per_week: 3,
    bmi: 24.69,
    needs_low_impact: false,
    bmr: 1780,
    tdee: 2448,
    target_calories: 1948,
    protein_grams: 96,
    created_at: "2026-12-21T12:00:00.000000Z",
    updated_at: "2026-12-21T12:00:00.000000Z",
    days: [
      {
        id: 1,
        fitness_plan_id: 1,
        day_number: 1,
        name: "Day 1",
        created_at: "2026-12-21T12:00:00.000000Z",
        updated_at: "2026-12-21T12:00:00.000000Z",
        exercises: [
          {
            id: 1,
            plan_day_id: 1,
            exercise_id: 14,
            sort_order: 1,
            rounds: 3,
            work_sec: 40,
            rest_sec: 20,
            created_at: "2026-12-21T12:00:00.000000Z",
            updated_at: "2026-12-21T12:00:00.000000Z",
            exercise: {
              id: 14,
              name: "Jumping Jacks",
              description:
                "Full-body plyometric cardio jump spreading legs and raising arms overhead.",
              muscle_group: "cardio",
              equipment: "none",
              impact_level: "high",
              safe_alternative_id: 1,
              created_at: "2026-12-21T12:00:00.000000Z",
              updated_at: "2026-12-21T12:00:00.000000Z",
            },
          },
        ],
      },
    ],
  },
};

const originalFetch = globalThis.fetch;
const originalPublicApiUrl = process.env.NEXT_PUBLIC_API_URL;
const originalApiBaseUrl = process.env.API_BASE_URL;

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalPublicApiUrl === undefined) {
    delete process.env.NEXT_PUBLIC_API_URL;
  } else {
    process.env.NEXT_PUBLIC_API_URL = originalPublicApiUrl;
  }
  if (originalApiBaseUrl === undefined) {
    delete process.env.API_BASE_URL;
  } else {
    process.env.API_BASE_URL = originalApiBaseUrl;
  }
});

describe("generateWeightLossPlan", () => {
  it("posts payload with JSON headers and Bearer token to NEXT_PUBLIC_API_URL", async () => {
    process.env.NEXT_PUBLIC_API_URL = "http://127.0.0.1:8000/";

    let capturedUrl = "";
    let capturedHeaders: Record<string, string> = {};
    let capturedBody = "";

    globalThis.fetch = async (input, init) => {
      capturedUrl = String(input);
      capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
      capturedBody = String(init?.body ?? "");
      return new Response(JSON.stringify(SAMPLE_RESPONSE), {
        status: 201,
        headers: { "content-type": "application/json" },
      });
    };

    const result = await generateWeightLossPlan(SAMPLE_PAYLOAD, "secret-token");

    assert.deepEqual(result, SAMPLE_RESPONSE);
    assert.equal(capturedUrl, "http://127.0.0.1:8000/api/plans/generate");
    assert.equal(capturedHeaders["Content-Type"], "application/json");
    assert.equal(capturedHeaders.Accept, "application/json");
    assert.equal(capturedHeaders.Authorization, "Bearer secret-token");
    assert.deepEqual(JSON.parse(capturedBody), SAMPLE_PAYLOAD);
  });

  it("uses API_BASE_URL /plans/generate on the server when NEXT_PUBLIC_API_URL is unset", async () => {
    delete process.env.NEXT_PUBLIC_API_URL;
    process.env.API_BASE_URL = "http://127.0.0.1:8000/api/v1";

    let capturedUrl = "";
    globalThis.fetch = async (input) => {
      capturedUrl = String(input);
      return new Response(JSON.stringify(SAMPLE_RESPONSE), {
        status: 201,
        headers: { "content-type": "application/json" },
      });
    };

    const result = await generateWeightLossPlan(SAMPLE_PAYLOAD, "server-token");

    assert.equal(capturedUrl, "http://127.0.0.1:8000/api/v1/plans/generate");
    assert.equal(result.calorie_summary.target_calories, 1948);
  });

  it("throws ApiError with 422 field validation errors", async () => {
    process.env.NEXT_PUBLIC_API_URL = "http://127.0.0.1:8000";

    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          message: "The age field must be between 16 and 85.",
          errors: { age: ["The age field must be between 16 and 85."] },
        }),
        { status: 422, headers: { "content-type": "application/json" } }
      );

    await assert.rejects(
      () => generateWeightLossPlan(SAMPLE_PAYLOAD, "secret-token"),
      (error: unknown) => {
        assert.ok(error instanceof ApiError);
        assert.equal(error.status, 422);
        assert.equal(error.message, "The age field must be between 16 and 85.");
        assert.deepEqual(error.errors, { age: ["The age field must be between 16 and 85."] });
        return true;
      }
    );
  });
});
