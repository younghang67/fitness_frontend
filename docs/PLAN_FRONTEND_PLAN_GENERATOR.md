# Feature Spec: Weight Loss Plan Generator UI (Next.js)

## Objective

Build a responsive Next.js form using predefined pill buttons/selects that calls `POST /api/plans/generate` on the Laravel API and displays the returned calorie summary and multi-day workout plan.

## Constraints & Architecture

- **Stack:** Next.js (App Router) + TypeScript + Tailwind CSS.
- **No extra state libraries:** Use React `useState` and native `fetch` (or existing API client helper if present).
- **Inspect first:** Check existing layout, auth token handling, API base URL env var (`NEXT_PUBLIC_API_URL`), and button/card styles before creating files.

---

## Phase 1: Types & API Helper

### 1.1 Types (`types/plan.ts`)

Define exact TypeScript interfaces matching `POST /api/plans/generate`:

- `GeneratePlanPayload`:
  - `gender`: `'male' | 'female'`
  - `age`: `number` (16–85)
  - `height_cm`: `number` (120–230)
  - `weight_kg`: `number` (35–250)
  - `experience_level`: `'beginner' | 'intermediate'`
  - `equipment`: `'none' | 'basic_home' | 'gym'`
  - `free_time`: `'15_min' | '30_min' | '45_min'`
  - `days_per_week`: `3 | 4 | 5`
  - `activity_level`: `'sedentary' | 'light' | 'moderate'`
- `GeneratedPlanResponse`:
  - `summary`: `{ bmi: number; needs_low_impact: boolean; bmr: number; tdee: number; target_calories: number; protein_grams: number }`
  - `plan`: `{ id: number; name?: string; days: Array<{ day_number: number; exercises: Array<{ sort_order: number; rounds: number; work_sec: number; rest_sec: number; exercise: { name: string; impact_level: string; equipment: string } }> }> }`

### 1.2 API Call (`lib/api/plans.ts`)

- Export `generateWeightLossPlan(payload: GeneratePlanPayload, token?: string): Promise<GeneratedPlanResponse>`.
- `POST ${process.env.NEXT_PUBLIC_API_URL}/api/plans/generate` with `Content-Type: application/json`, `Accept: application/json`, and `Authorization: Bearer ${token}` (when available).
- Parse and throw `422` validation errors (`data.errors`) or generic API error messages cleanly.

---

## Phase 2: Components

### 2.1 Reusable Pill Selector (`components/plans/PillGroup.tsx`)

- Props: `label`, `options: Array<{ label: string; value: T }>`, `value: T`, `onChange: (val: T) => void`.
- Renders accessible `type="button"` pill toggles with clear active/inactive Tailwind states.

### 2.2 Generator Form (`components/plans/PlanGeneratorForm.tsx`)

Client component (`'use client'`) collecting:

- **Numeric inputs:** `age`, `height_cm`, `weight_kg` (with min/max matching backend validation).
- **Pill selectors:**
  - `gender`: Male / Female
  - `experience_level`: Beginner / Intermediate
  - `equipment`: None / Basic Home / Gym
  - `free_time`: 15 min / 30 min / 45 min
  - `days_per_week`: 3 / 4 / 5 days
  - `activity_level`: Sedentary / Light / Moderate
- **States:** Loading spinner + disabled submit button during request; inline error banner showing field-level `422` messages if returned.
- **Callback:** Calls `onSuccess(result)` with `GeneratedPlanResponse`.

### 2.3 Plan Results View (`components/plans/GeneratedPlanView.tsx`)

Client component displaying the returned plan cleanly:

- **Summary strip:** Target calories (`kcal/day`), Protein (`g/day`), BMI, and a subtle badge (`Low-Impact Mode Enabled`) if `summary.needs_low_impact` is `true`.
- **Day switcher tabs:** Tabs for Day 1 through Day N (`plan.days`).
- **Exercise rows:** Ordered by `sort_order`, showing exercise name, `rounds × work_sec / rest_sec`, and impact badge.
- **Reset action:** Button (`Edit Inputs / Regenerate`) to switch back to the form without losing previous input values.

---

## Phase 3: Page Route

### 3.1 `app/plans/generate/page.tsx`

- Renders `<PlanGeneratorForm />` by default.
- Stores the latest `GeneratedPlanResponse` in state; once present, displays `<GeneratedPlanView />` (keeping form state mounted or preserved so the user can tweak one pill and regenerate).

---

## Execution Order for CLI Agent

1. Inspect existing project structure (`app/`, `components/`, `lib/`, `NEXT_PUBLIC_API_URL`, and auth helper).
2. Create `types/plan.ts` and `lib/api/plans.ts`.
3. Create `PillGroup.tsx`, `PlanGeneratorForm.tsx`, and `GeneratedPlanView.tsx`.
4. Wire up `app/plans/generate/page.tsx`.
5. Run `npm run lint` and `npm run build` (or `npx tsc --noEmit`) to verify zero TypeScript/build errors.
