# Kinetix Mobile Design System & Implementation Guide

This document describes the visual language, design tokens, component anatomy, navigation patterns, and interactive flows used in the **Kinetix** web application so mobile engineering (React Native, Flutter, SwiftUI, or Jetpack Compose) can achieve design parity across platforms.

---

## 1. Brand Identity & Visual Philosophy

Kinetix uses a **precision athletic telemetry** aesthetic:

- **Clean neutral surfaces** (`Slate` scale) keep focus on biometric numbers and workout data.
- **High-energy emerald & lime accents** signal primary actions, active navigation, progress, and achieved milestones.
- **Border-first hierarchy**: Surfaces are separated primarily by crisp `1px` hairline borders and subtle background tonal shifts (`background` → `surface` → `surface-muted`) rather than heavy drop shadows.
- **Monospace tabular telemetry**: All numbers (weights, BMI, BMR, TDEE, body fat %, volume, 1RM, OTP codes, countdowns) use monospace typography with tabular numerals (`tabular-nums`) so digits align cleanly and never jitter during live updates.
- **First-class Light & Dark mode**: Every token has an explicit Light and Dark value tuned for contrast and low eye strain during gym sessions.

### Brand Mark (`BrandLogo`)

| Element   | Specification                                                                                                         |
| --------- | --------------------------------------------------------------------------------------------------------------------- |
| Icon tile | `36 × 36 pt`, corner radius `12 pt`, fill = `accent`, subtle shadow (`shadow-sm`)                                     |
| Glyph     | Lucide `Activity` (pulse wave), `20 × 20 pt`, stroke width `2.4`, color = `accent-foreground`                         |
| Gap       | `10 pt` between tile and wordmark                                                                                     |
| Wordmark  | `Kinetix.` — `18 pt` Bold (`700`), tight letter-spacing (`-0.025em`), `foreground` text with trailing `.` in `accent` |

---

## 2. Design Tokens

### 2.1 Core Semantic Colors

| Token               | Light Mode | Dark Mode                  | Usage                                                                      |
| ------------------- | ---------- | -------------------------- | -------------------------------------------------------------------------- |
| `background`        | `#F8FAFC`  | `#090D16`                  | App canvas / screen background                                             |
| `surface`           | `#FFFFFF`  | `#111827`                  | Cards, inputs, modals, bottom sheets, headers                              |
| `surface-muted`     | `#F1F5F9`  | `#1E293B`                  | Secondary buttons, stat strips, suffix pills, skeletons, subtle containers |
| `foreground`        | `#0F172A`  | `#F8FAFC`                  | Primary headings, labels, body copy, key metrics                           |
| `muted`             | `#475569`  | `#94A3B8`                  | Descriptions, hints, metadata, inactive icons/tabs                         |
| `border`            | `#E2E8F0`  | `#1F2937`                  | Card strokes, dividers, input borders                                      |
| `accent`            | `#059669`  | `#10B981`                  | Primary CTAs, active tabs, key icons, focus borders                        |
| `accent-strong`     | `#047857`  | `#34D399`                  | Pressed/hover primary state, emphasized links                              |
| `accent-soft`       | `#ECFDF5`  | `rgba(16, 185, 129, 0.14)` | Icon tiles, active nav pill, selected dropdown item, highlight rows        |
| `accent-foreground` | `#FFFFFF`  | `#03150E`                  | Text/icons placed directly on `accent` fills                               |
| `highlight`         | `#84CC16`  | `#A3E635`                  | Achieved goal gradient endpoint, ambient hero glow                         |

> **Important Dark Mode Detail:** In dark mode, `accent` brightens from `#059669` to `#10B981`, so `accent-foreground` switches to dark forest ink (`#03150E`) to maintain WCAG AA/AAA text contrast on primary buttons and selected pills.

### 2.2 Status & Semantic Tone Palette

Used consistently across `Badge`, `Alert`, validation states, and destructive actions:

| Tone                                              | Light BG  | Light Text | Light Border / Ring       | Dark BG                    | Dark Text | Dark Border / Ring          |
| ------------------------------------------------- | --------- | ---------- | ------------------------- | -------------------------- | --------- | --------------------------- |
| **Emerald** (Success / Optimal / Active)          | `#ECFDF5` | `#047857`  | `rgba(5, 150, 105, 0.20)` | `rgba(16, 185, 129, 0.15)` | `#6EE7B7` | `rgba(52, 211, 153, 0.25)`  |
| **Sky** (Info / Active Goal / Moderate)           | `#F0F9FF` | `#0369A1`  | `rgba(2, 132, 199, 0.20)` | `rgba(14, 165, 233, 0.15)` | `#7DD3FC` | `rgba(56, 189, 248, 0.25)`  |
| **Amber** (Warning / Paused / Overweight / Admin) | `#FFFBEB` | `#92400E`  | `rgba(217, 119, 6, 0.20)` | `rgba(245, 158, 11, 0.15)` | `#FCD34D` | `rgba(251, 191, 36, 0.25)`  |
| **Rose** (Error / Danger / Obese / High RPE)      | `#FFF1F2` | `#BE123C`  | `rgba(225, 29, 72, 0.20)` | `rgba(244, 63, 94, 0.15)`  | `#FDA4AF` | `rgba(251, 113, 133, 0.25)` |
| **Slate** (Neutral / Member / Abandoned)          | `#F1F5F9` | `#334155`  | `rgba(71, 85, 105, 0.15)` | `rgba(51, 65, 85, 0.50)`   | `#E2E8F0` | `rgba(100, 116, 139, 0.30)` |

- **Danger Button Solid Fill:** `#E11D48` (pressed `#BE123C` light / `#F43F5E` dark) with `#FFFFFF` text.
- **Modal / Sheet Scrim:** `rgba(2, 6, 23, 0.60)` with subtle backdrop blur where supported.

### 2.3 Gradients & Ambient Surfaces

- **Standard Progress Bar Fill:** Horizontal linear gradient `#059669` → `#34D399`.
- **Achieved Progress Bar Fill:** Horizontal linear gradient `#10B981` → `#A3E635`.
- **CTA / Feature Dark Banner:** Solid `#0F172A` surface (`1px` `#1E293B` border in dark mode), white title, `#CBD5E1` body copy, emerald soft icon tile (`rgba(16, 185, 129, 0.20)` + `#34D399` icon).
- **Hero / Auth Header Backdrop (Optional):** Subtle `40 × 40 pt` hairline grid (`border` at 55% opacity) layered with soft radial glows of `accent` (18% opacity, top-left) and `highlight` (14% opacity, top-right).

### 2.4 Exportable Token JSON (Copy-Paste Reference)

```json
{
  "light": {
    "background": "#F8FAFC",
    "surface": "#FFFFFF",
    "surfaceMuted": "#F1F5F9",
    "foreground": "#0F172A",
    "muted": "#475569",
    "border": "#E2E8F0",
    "accent": "#059669",
    "accentStrong": "#047857",
    "accentSoft": "#ECFDF5",
    "accentForeground": "#FFFFFF",
    "highlight": "#84CC16",
    "danger": "#E11D48"
  },
  "dark": {
    "background": "#090D16",
    "surface": "#111827",
    "surfaceMuted": "#1E293B",
    "foreground": "#F8FAFC",
    "muted": "#94A3B8",
    "border": "#1F2937",
    "accent": "#10B981",
    "accentStrong": "#34D399",
    "accentSoft": "rgba(16, 185, 129, 0.14)",
    "accentForeground": "#03150E",
    "highlight": "#A3E635",
    "danger": "#E11D48"
  },
  "radius": {
    "sm": 8,
    "md": 12,
    "lg": 16,
    "xl": 24,
    "full": 9999
  }
}
```

---

## 3. Typography System

### Font Families

- **UI Sans (`font-sans`)**: `Geist` (or native fallback: **SF Pro** on iOS, **Roboto / Inter** on Android).
- **Telemetry Monospace (`font-mono`)**: `Geist Mono` (or **SF Mono** / **JetBrains Mono**).

### Type Scale

| Role                   | Font | Size       | Weight                      | Line Height | Tracking   | Color        | Notes                                                                         |
| ---------------------- | ---- | ---------- | --------------------------- | ----------- | ---------- | ------------ | ----------------------------------------------------------------------------- |
| Eyebrow / Kicker       | Mono | `11–12 pt` | Semibold (`600`)            | `16 pt`     | `+0.10em`  | `accent`     | UPPERCASE above screen titles (`BIOMETRICS & ENERGY`, `PERFORMANCE OVERVIEW`) |
| Screen Title (`h1`)    | Sans | `24–30 pt` | Bold (`700`)                | `32–36 pt`  | `-0.025em` | `foreground` | Primary page heading                                                          |
| Section Title (`h2`)   | Sans | `18–20 pt` | Bold (`700`)                | `26–28 pt`  | `-0.02em`  | `foreground` | Major content sections                                                        |
| Card Title             | Sans | `16–18 pt` | Semibold (`600`)            | `22–24 pt`  | `-0.015em` | `foreground` | Card headers & dialogs                                                        |
| Body / Input           | Sans | `14 pt`    | Regular (`400`)             | `20 pt`     | `0`        | `foreground` | Default text & form values                                                    |
| Label / Button         | Sans | `14 pt`    | Medium/Semibold (`500–600`) | `20 pt`     | `0`        | `foreground` | Field labels (`500`), buttons (`600`)                                         |
| Caption / Hint         | Sans | `12 pt`    | Regular (`400`)             | `16 pt`     | `0`        | `muted`      | Helper text, timestamps, metadata                                             |
| KPI Metric Value       | Mono | `24 pt`    | Bold (`700`)                | `30 pt`     | `-0.02em`  | `foreground` | Always `tabular-nums`, unit suffix in `14 pt` Regular `muted`                 |
| Hero Stat (Calculator) | Mono | `44–48 pt` | Extrabold (`800`)           | `52 pt`     | `-0.03em`  | `foreground` | `%` unit in `accent` (`24 pt` Bold)                                           |
| OTP Input Code         | Mono | `16–18 pt` | Semibold (`600`)            | `24 pt`     | `+0.30em`  | `foreground` | 6-digit numeric entry (`000000`)                                              |

### Strict Numeric Formatting Rules

- Always apply `tabular-nums` (`fontVariant: ['tabular-nums']` in RN, `FontFeature.tabularFigures()` in Flutter, `.monospacedDigit()` in SwiftUI, `fontFeatureSettings = "tnum"` in Compose).
- Keep decimal precision consistent with the web app:
  - Weight, Height, Body Fat %, Circumferences: **1 decimal** (`80.5 kg`, `180 cm`, `16.5%`, `38.5 cm`).
  - BMI, Volume, Est. 1RM: **up to 2 decimals** (`24.69`, `106.67 kg`).
  - BMR, TDEE: **0 decimals** (`1,780 kcal`, `2,759 kcal`).
  - RPE: **1 decimal** (`RPE 8.5`).
  - Rest duration: `< 60s` → `45s`; exact minutes → `2m`; mixed → `1m 30s`.

---

## 4. Layout, Spacing, Radii & Elevation

### Spacing System (`4 pt` Grid)

| Context                       | Value                                                                           |
| ----------------------------- | ------------------------------------------------------------------------------- |
| Screen horizontal margin      | `16 pt` (phones), `24 pt` (tablets)                                             |
| Vertical section gap          | `24–32 pt`                                                                      |
| Card grid gap                 | `16 pt` (KPI grid: 2 columns on phones, 4 columns on tablets)                   |
| Card internal padding         | `20 pt` (compact / KPI / list cards), `20 pt V × 24 pt H` (form & detail cards) |
| Form field vertical stack gap | `16–20 pt`                                                                      |
| Label-to-input gap            | `6 pt`                                                                          |
| Input-to-hint/error gap       | `6 pt`                                                                          |
| Inline button / badge gap     | `8–10 pt`                                                                       |

### Border Radius Scale

| Element                                                                                   | Radius                |
| ----------------------------------------------------------------------------------------- | --------------------- |
| Small controls (`sm` inputs), suffix unit chips, small icon boxes                         | `8 pt`                |
| Buttons (`sm/md/lg`), Inputs (`md/lg`), Dropdown triggers, Alerts, Nav items, Stat strips | `12 pt`               |
| Standard Cards, Modals / Confirm Dialogs, Popovers / Bottom Sheets                        | `16 pt`               |
| Featured Hero / Calculator / Telemetry Showcase Cards                                     | `24 pt`               |
| Badges, PillGroup chips, Step indicators, Progress bars                                   | `9999 pt` (Full pill) |

### Elevation Model

- **Level 0 (Canvas):** `background`, no shadow.
- **Level 1 (Card / Control):** `surface`, `1px` solid `border`, subtle shadow in light mode (`0 1px 2px rgba(15, 23, 42, 0.05)`), no shadow in dark mode.
- **Level 2 (Popover / Dropdown / Sticky Header):** `surface` (or `surface` at 90% opacity + blur for headers), `1px` `border`, soft medium shadow (`0 10px 25px rgba(2, 6, 23, 0.12)`).
- **Level 3 (Modal / Sheet):** `surface`, `1px` `border`, deep shadow (`0 24px 48px rgba(2, 6, 23, 0.25)`) over `rgba(2, 6, 23, 0.60)` scrim.

---

## 5. Iconography

Kinetix uses **Lucide** icons (`lucide-react` on web; use `lucide-react-native`, `lucide_icons_flutter`, or exported Lucide SVGs on native platforms) with default stroke width `2.0` (logo pulse `2.4`).

### Standard Icon Sizes & Containers

- **Inline / button / input icons:** `16 × 16 pt` (`14 × 14 pt` inside `sm` buttons and metadata rows).
- **Card feature badge tile:** `36 × 36 pt` (`12 pt` radius) with `accent-soft` background and `16–20 pt` `accent` icon.
- **Warning / destructive dialog tile:** `40 × 40 pt` (`12 pt` radius) with rose soft background (`#FFE4E6` light / `rgba(244, 63, 94, 0.15)` dark) and `20 pt` rose `AlertTriangle` icon.

### Canonical Domain Icons

| Domain / Metric                      | Lucide Icon                          |
| ------------------------------------ | ------------------------------------ |
| Brand / Biometrics / Profile         | `Activity`                           |
| Dashboard                            | `LayoutDashboard`                    |
| Weight Training / Exercise           | `Dumbbell`                           |
| Goals & PRs                          | `Target`                             |
| AI / Weight-Loss Plan Generator      | `Sparkles`                           |
| Account Settings                     | `UserCog`                            |
| Admin / Users / All Goals            | `Shield`, `Users`, `Trophy`          |
| Body Weight                          | `Scale`                              |
| BMI                                  | `Gauge`                              |
| BMR (Calories)                       | `Flame`                              |
| TDEE (Expenditure)                   | `TrendingUp`                         |
| Circumferences / Body Fat Calculator | `Ruler`, `Calculator`                |
| OTP / Verification Security          | `ShieldCheck`                        |
| Date / Rest Timer                    | `Calendar`, `CalendarClock`, `Timer` |

---

## 6. Component Specifications

### 6.1 Buttons

- **Shape:** `12 pt` radius, Semibold (`600`), centered icon + label (`6–8 pt` gap).
- **Sizes:**
  - `sm`: height `36 pt` (expand hit slop to `44 pt` on mobile), `14 pt` horizontal padding, `14 pt` text.
  - `md`: height `40–44 pt`, `16 pt` horizontal padding, `14 pt` text.
  - `lg`: height `48 pt`, `24 pt` horizontal padding, `16 pt` text (preferred for full-width mobile CTAs).
- **Variants:**
  - `primary`: `accent` fill, `accent-foreground` text, subtle shadow.
  - `secondary`: `surface-muted` fill, `foreground` text.
  - `outline`: `surface` fill, `1px` `border`, `foreground` text.
  - `ghost`: transparent fill, `muted` text (`surface-muted` fill on press).
  - `danger`: `#E11D48` fill, `#FFFFFF` text.
- **States:**
  - `loading`: disables tap, prepends spinning `Loader2` (`16 pt`), swaps label to progressive verb (e.g., `"Saving profile..."`).
  - `disabled`: `55%` opacity, non-interactive.

### 6.2 Form Controls Standard

All data-entry views follow a unified control shell:

- **Control Heights:** `sm = 36 pt`, `md = 42–44 pt` (default), `lg = 48 pt`.
- **Default Shell:** `surface` fill, `1px` `border`, `12 pt` radius (`8 pt` for `sm`).
- **Focus State:** Border changes to `accent`, outer halo ring `4 pt` of `accent` at `15%` opacity.
- **Error State:** Border changes to `#F43F5E` (`rose-500`), outer halo ring `4 pt` of rose at `15%` opacity, error list rendered `6 pt` below in `12 pt` Medium rose text.
- **Field Chrome:**
  1. `FieldLabel`: `14 pt` Medium `foreground`, `6 pt` bottom margin.
  2. Control (`Input` / `Dropdown` / `DatePicker` / `Textarea`).
  3. `FieldHint`: `12 pt` Regular `muted`, `6 pt` top margin.
  4. `FieldError`: `12 pt` Medium `#E11D48` (light) / `#FB7185` (dark), `6 pt` top margin.
- **Input Enhancements:**
  - `leadingIcon`: `16 pt` `muted` icon (transitions to `accent` on focus).
  - `suffix` unit chip: `surface-muted` pill (`6 pt` radius, `6 pt` H × `2 pt` V padding, `11 pt` Mono Semibold `muted`) for units like `cm`, `kg`, `lb`, `%`, `kcal`.
  - `type="password"`: trailing eye/eye-off toggle (`28 × 28 pt` hit area).
  - `type="search"`: leading `Search` icon + trailing `X` clear button when non-empty.
  - `type="number"`: uses `font-mono` + `tabular-nums`, numeric/decimal keyboard on mobile.
- **Dropdown → Mobile Pattern:**
  - Trigger uses the exact same shell as `Input` with right-aligned `ChevronDown` (`16 pt`) and optional selected option badge pill (e.g., `1.55x`).
  - On mobile, open a **Bottom Sheet** (instead of a floating desktop popover) displaying each option's `label`, optional `badge` pill, optional `description` subtitle, optional search input when `searchable`, and a right-aligned `Check` icon (`accent`) on the selected row (`accent-soft` row highlight).
- **DatePicker → Mobile Pattern:**
  - Supports `mode="date"` (`YYYY-MM-DD`) and `mode="datetime"` (`YYYY-MM-DDTHH:mm` UTC).
  - Trigger displays formatted date (`Dec 22, 2026` or `Dec 22, 2026, 14:30 UTC`) with leading `Calendar`/`CalendarClock` icon and optional clear button. Present a calendar bottom sheet or platform date/time picker returning canonical ISO format.
- **PillGroup (Segmented / Multi-Option Chips):**
  - Wrapping row of full-pill (`9999 pt`) buttons (`16 pt` H × `8 pt` V padding, `8 pt` gap).
  - Selected pill: `accent` fill, `accent` border, `accent-foreground` text.
  - Unselected pill: `surface` fill, `border` stroke, `foreground` text, optional `11 pt` `muted` sub-description.

### 6.3 Cards

- **Base Card:** `surface` fill, `1px` `border`, `16 pt` radius, `Level 1` shadow.
- **Structured Card:** Optional `CardHeader` (`20 pt` V × `24 pt` H, `1px` bottom `border`) + `CardContent` (`20 pt` V × `24 pt` H).
- **KPI Metric Card (Dashboard & Profile):**
  - Padding `20 pt`.
  - Top row: `12 pt` Semibold UPPERCASE `muted` title (left) + `16 pt` `accent` icon (right).
  - Middle row: `24 pt` Bold Mono `tabular-nums` value + inline unit (`14 pt` `muted`) or status `Badge`.
  - Bottom row: `12 pt` `muted` context line (`Height 180 cm · Age 30`).
- **Telemetry Strip (inside `GoalCard` and `TrainingSetCard`):**
  - `3`-column equal grid inside a `surface-muted` box (`12 pt` radius, `12 pt` padding, center-aligned).
  - Column label: `11 pt` Sans `muted`.
  - Column value: `12 pt` Mono Semibold `tabular-nums` (highlight the primary metric — `Current` or `Volume` — in bold `accent`).

### 6.4 Badges & Semantic Tone Mapping

Full pill (`9999 pt`), `10 pt` H × `2 pt` V padding, `12 pt` Semibold, `1px` inset ring.

| Domain                 | Value                                      | Badge Tone         |
| ---------------------- | ------------------------------------------ | ------------------ |
| **BMI Category**       | `underweight`                              | `sky`              |
|                        | `normal`                                   | `emerald`          |
|                        | `overweight`                               | `amber`            |
|                        | `obese`                                    | `rose`             |
| **Goal Status**        | `active`                                   | `sky`              |
|                        | `achieved`                                 | `emerald`          |
|                        | `paused`                                   | `amber`            |
|                        | `abandoned`                                | `slate`            |
| **Training Set RPE**   | `< 5.0`                                    | `emerald`          |
|                        | `5.0 – 7.4`                                | `sky`              |
|                        | `7.5 – 8.9`                                | `amber`            |
|                        | `>= 9.0`                                   | `rose`             |
| **Body Fat (ACE)**     | Essential Fat (M `<6%`, F `<14%`)          | `sky`              |
|                        | Athletes / Fitness (M `6–17%`, F `14–24%`) | `emerald`          |
|                        | Average (M `18–24%`, F `25–31%`)           | `amber`            |
|                        | Obese (M `>=25%`, F `>=32%`)               | `rose`             |
| **User Role / Status** | `admin` / `member`                         | `amber` / `slate`  |
|                        | `active` / `deactivated`                   | `emerald` / `rose` |

### 6.5 Progress Bar

- Track height `10 pt`, full pill (`9999 pt`), `surface-muted` fill.
- Fill bar: full pill, width clamped `0–100%`, animated `500 ms` ease-out.
- Color: `emerald-600 → emerald-400` while in progress; `emerald-500 → lime-400` when `achieved === true`.

### 6.6 Alerts & Banners

- `12 pt` radius, `1px` semantic border, tinted background, `16 pt` H × `12 pt` V padding.
- Left-aligned `16 pt` semantic icon (`Info`, `CheckCircle2`, `TriangleAlert`, `AlertCircle`), optional `14 pt` Semibold title, `14 pt` body text.

### 6.7 Confirmation & OTP Dialogs

- On mobile, render either a centered `16 pt`-radius modal (`max-width: 400 pt`, `24 pt` padding) or a keyboard-avoiding bottom sheet (`24 pt` top radius).
- Header includes the `40 × 40 pt` rose warning tile, title (`16 pt` Semibold), description (`14 pt` `muted`), and close button.
- Footer actions align right (or stack full-width on narrow screens): `outline` Cancel + `danger` Confirm.

### 6.8 Loading Skeletons

- `surface-muted` pulsing blocks (`12 pt` radius) matching the exact layout geometry of KPI grids (`MetricCardsSkeleton`) and content cards (`PageCardsSkeleton`) so screens avoid layout shift on load.

---

## 7. Navigation Architecture (Web → Mobile Mapping)

On web, authenticated screens live inside `AppShell` (desktop `256 pt` sidebar + mobile slide-over drawer). On mobile apps, translate this into an idiomatic **Bottom Tab Bar + Stack Navigation**:

### Primary Bottom Tabs (Authenticated Member)

| Tab          | Icon              | Root Screen         | Key Child Screens                                                   |
| ------------ | ----------------- | ------------------- | ------------------------------------------------------------------- |
| **Home**     | `LayoutDashboard` | Dashboard           | Quick Weight Log                                                    |
| **Training** | `Dumbbell`        | Weight Training Log | Log New Set, Set Detail / Edit                                      |
| **Goals**    | `Target`          | Goals & PRs         | New Goal, Goal Detail / Edit                                        |
| **Plans**    | `Sparkles`        | Plan Generator      | Generated Plan View                                                 |
| **Profile**  | `Activity`        | Fitness Profile     | Account Settings (`UserCog`), Admin Section (if `role === "admin"`) |

- **Tab Bar Styling:** `surface` background, `1px` top `border`, active tab icon + label in `accent` (optional `accent-soft` pill indicator), inactive in `muted`.
- **Admin Navigation (Conditional):** Only expose the Admin section (`Admin Overview`, `Users & Profiles`, `All Goals`, `All Training Sets`) when `user.role === "admin"`, accessible from a dedicated `Admin` button/entry in the Profile tab or drawer.
- **Unauthenticated Stack:** Landing / Welcome (including public **U.S. Navy Body Fat Calculator**) → Sign In → Create Account (2-step OTP).

---

## 8. Screen Blueprints & Interactive Logic

Mobile clients should mirror both the layout hierarchy and client-side reactive behaviors of these core screens:

### 8.1 Authentication & 2-Step Email OTP Flows

Email OTP verification is required on **3 flows** (see `docs/update.md`):

1. **Registration** (`POST /api/v1/auth/register/otp` → `POST /api/v1/auth/register`)
2. **Admin User Creation** (`POST /api/v1/users/otp` → `POST /api/v1/users`)
3. **User / Self Account Deletion** (`POST /api/v1/users/{user}/delete-otp` → `DELETE /api/v1/users/{user}` with `{ "otp": "123456" }`)

**Shared Mobile OTP UX Rules:**

- **Step indicator pills** for creation flows (`1. Account details` / `2. Email verification`).
- **Pre-validate Step 1** (required fields, email format, password ≥ 8 chars, confirmation match) before calling the OTP endpoint so users do not burn the `5 requests/min` rate limit (`429`).
- **6-digit numeric OTP input:**
  - Numeric keypad (`keyboardType="number-pad"`), autofill hints (`oneTimeCode` / SMS-Email OTP), strip non-digits, max length `6`.
  - Monospace `16–18 pt` with wide letter spacing (`+0.30em`).
- **Feedback & Resend:**
  - Show success banner naming the recipient email and `10 minute` expiry (`expires_in_minutes`).
  - Disable **Resend code** for a `30 second` countdown (`Resend in 28s`).
  - Keep Step 1 values in state and provide an **Edit details** back action.
  - On **Self-Account Deletion**, require both typing the account email (case-insensitive) and entering the 6-digit OTP.
  - On **Admin User Deletion**, clarify that the OTP is emailed to the **acting admin's email**, not the target user.

### 8.2 Dashboard Screen

1. **Header:** Eyebrow `PERFORMANCE OVERVIEW`, greeting `Welcome back, {name}`, quick action buttons (`Log set` primary, `New goal` secondary, `Edit profile` outline).
2. **KPI 2×2 Grid:** Body Weight (`kg`), BMI (+ semantic category `Badge` + body fat %), BMR (`kcal`), TDEE (`kcal`). If no profile exists yet, show an `accent-soft` onboarding card prompting profile setup.
3. **Quick Weight Update Card:** Inline numeric input (`kg` suffix) + submit button that updates `PATCH /api/v1/profile` and automatically refreshes synced weight goals.
4. **Active Goals & Recent Training Sets:** Compact cards with progress bars and `View all` links.

### 8.3 Fitness Profile & U.S. Navy Body Fat Auto-Calculation

- **Top Summary (when profile exists):** 2×2 KPI grid (`Age`, `BMI`, `BMR`, `TDEE`) + compact metadata strip (Gender, Activity, Experience, Body Fat %, and saved Neck/Waist/Hip in `cm`).
- **Profile Form Fields:**
  - Date of Birth (`DatePicker`), Gender (`Dropdown`: `male` / `female`).
  - Height (`50–300 cm`), Weight (`20–500 kg`), Body Fat % (`1–75%`, optional).
  - **Body Circumferences sub-card** (`surface-muted` at 45% opacity, `1px` `border`, `16 pt` radius):
    - Neck (`15–100 cm`), Waist (`30–300 cm`).
    - **Hip (`30–300 cm`) — render ONLY when `gender === "female"`** (send `hip_circumference: null` if gender is not `female`).
  - Activity Level (`Dropdown` with multiplier badges `1.2x`–`1.9x`), Training Experience (`Dropdown`).
- **Live Auto-Calculation Logic (must match web `src/lib/body-fat.ts`):**
  - Persist all circumferences and height in **cm**.
  - Convert to inches via `inch = cm / 2.54`:
    - **Men:** `86.010 × log10(waistIn - neckIn) - 70.041 × log10(heightIn) + 36.76`
    - **Women:** `163.205 × log10(waistIn + hipIn - neckIn) - 97.684 × log10(heightIn) - 78.387`
  - Round to **1 decimal place** (`Math.round(raw * 10) / 10`). Only auto-populate when inputs are geometrically valid (`waist > neck` for men; `waist + hip > neck` for women) and the result is within `1%–75%`.
  - Show a subtle `U.S. Navy auto` emerald badge when synced; allow manual editing of `body_fat_percentage` with a one-tap `Apply` action to re-apply the calculated estimate.

### 8.4 Public Body Fat Calculator

- Accessible without authentication (on Welcome/Landing screen or public Tools tab).
- Stacked on mobile: **Measurements Card** (Gender, Height, Neck, Waist, conditional Hip for female + `Sample` / `Clear` actions + tape measurement tip box) followed by **U.S. Navy Estimate Card** (large `44–48 pt` Mono `%` readout, ACE category `Badge`, `cm → in` conversion table, highlighted ACE Reference Ranges list, and CTA to create an account).

### 8.5 Weight Training & Goals Screens

- **Weight Training Form:** Shows a live preview strip of **Set Volume** (`weight × reps`) and **Estimated 1RM** (Epley: `reps === 1 ? weight : weight × (1 + reps / 30)`; `null` for bodyweight `weight === 0`).
- **Goal Card:** Displays icon tile, title, goal type/exercise subtitle, status `Badge`, `ProgressBar`, 3-column `Start / Current / Target` strip, remaining value + target date, and an inline quick-log input (`sm` Input + `Log` secondary button).
- **Filter Bars:** Use collapsible filter sheets or horizontal filter chips backed by the same `Dropdown` and `Input` primitives.

---

## 9. Motion, Accessibility & Mobile Polish Checklist

- **Motion Timing:**
  - Press/focus state transitions: `150 ms` ease-out.
  - Sheet / popover entrance: `140–200 ms` cubic-bezier `(0.16, 1, 0.3, 1)` (subtle translate + scale/fade).
  - Progress bar fill updates: `500 ms` ease-out.
- **Touch Targets:** Minimum `44 × 44 pt` hit area on all interactive elements (use hitSlop on compact icon buttons like delete/clear/eye toggles).
- **Keyboard Handling:** Wrap form screens and OTP modals in keyboard-avoiding containers; set proper `returnKeyType` (`next` / `done`) and `autoComplete` / `textContentType` attributes (`emailAddress`, `password`, `newPassword`, `oneTimeCode`).
- **Dynamic Type & Contrast:** Support OS font scaling without clipping metric cards (allow card rows to wrap cleanly); verify WCAG AA contrast in both Light and Dark mode using the exact token pairs in Section 2.
- **Safe Areas:** Respect top status bar and bottom home indicator insets on `AppShell` headers, bottom tab bars, and full-width sticky CTAs.
