# Kinetix Fitness App — Frontend Documentation

This document describes the architecture, routes, API integration, styling conventions, and development workflows for the **Kinetix** Next.js 16 frontend built against [API.md](./API.md).

---

## 1. Tech Stack

- **Framework**: Next.js `16.5.1` (App Router, `cacheComponents: true`, `partialPrefetching: true`, Turbopack)
- **UI & React**: React `19.3.1` (Server Components, Server Actions, `useActionState`, `<Suspense>` streaming)
- **Language**: TypeScript `5` (`strict: true`)
- **Styling**: Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) + minimal semantic CSS tokens and custom backgrounds in `src/app/globals.css`
- **Icons**: `lucide-react`
- **Formatting & Linting**: Prettier + `prettier-plugin-tailwindcss` (Tailwind v4 stylesheet-aware class sorting) and ESLint 10 (`eslint-config-next`)

---

## 2. Architecture Overview

### Server-Side BFF & `HttpOnly` Sanctum Sessions

All communication with the Laravel Sanctum backend happens **server-side** through a server-only Data Access Layer (`src/lib/api/*` and `src/lib/dal.ts`):

1. On `/login` or `/register`, the Server Action (`src/actions/auth.ts`) calls Laravel and stores the returned Sanctum plain-text bearer token in an `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookie named `fitness_session_token`.
2. Because the token stays in an `HttpOnly` cookie and all backend requests execute on the Next.js server, the bearer token is never exposed to client-side JavaScript and browser CORS issues with `http://127.0.0.1:8000/api/v1` are avoided.
3. **`src/proxy.ts`** (Next.js 16 convention replacing legacy `middleware.ts`) performs fast optimistic redirects:
   - Unauthenticated visitors hitting protected routes (`/dashboard`, `/profile`, `/training*`, `/goals*`, `/account`, `/admin*`) are redirected to `/login?next=<encodedPath>`.
   - Cookie-holding visitors hitting `/login` or `/register` are redirected to `/dashboard`.
4. **Authoritative verification (`src/lib/dal.ts`)**: Every protected Server Component calls `requireAuth()` (deduplicated per request with React `cache()`), which validates the cookie against `GET /api/v1/auth/me`.
5. **Loop-free session expiry**: If Laravel returns `401 Unauthorized` during a Server Component render (where cookies cannot be mutated directly), `requireAuth()` redirects to `GET /api/auth/session-expired`, which deletes the stale cookie and redirects cleanly to `/login?reason=expired`.

### Next.js 16 Cache Components & Streaming

Because `next.config.ts` enables `cacheComponents: true` and `partialPrefetching: true`:

- Static page shells (marketing landing page, auth card layout, authenticated sidebar shell, headings) prerender cleanly.
- Every Server Component that reads `cookies()`, `searchParams`, `params`, or live backend data is wrapped in a `<Suspense fallback={...}>` boundary so static chrome renders immediately while personalized data streams in.

---

## 3. Project Structure

```text
src/
├── proxy.ts                              # Next.js 16 optimistic route guard
├── types/
│   └── api.ts                            # TypeScript types & enums matching docs/API.md
├── lib/
│   ├── constants.ts                      # Select options, TDEE multipliers, valid goal units
│   ├── format.ts                         # Pure formatters, badge metadata, safe redirect helper
│   ├── format.test.ts                    # Unit tests for format utilities
│   ├── session.ts                        # Server-only HttpOnly session cookie helpers
│   ├── dal.ts                            # Server-only auth verification (getOptionalUser / requireAuth)
│   └── api/
│       ├── http.ts                       # Core JSON fetch client + ApiError class
│       ├── http.test.ts                  # Unit tests for HTTP client & error handling
│       ├── client.ts                     # Server-only wrapper re-exporting http.ts
│       ├── auth.ts                       # /auth/register, /auth/login, /auth/me, /auth/logout
│       ├── users.ts                      # /users CRUD + member profile, goals & weight training sets
│       ├── profile.ts                    # /profile CRUD
│       ├── goals.ts                      # /goals CRUD
│       └── weight-training-sets.ts       # /weight-training-sets CRUD
├── actions/
│   ├── helpers.ts                        # Shared Server Action token & ApiError handlers
│   ├── auth.ts                           # registerAction, loginAction, logoutAction
│   ├── profile.ts                        # create/update/quickWeight/delete profile actions
│   ├── goals.ts                          # create/update/logProgress/delete goal actions
│   ├── weight-training-sets.ts           # create/update/delete weight training set actions
│   ├── account.ts                        # update identity/password, delete own account
│   └── admin-users.ts                    # admin create/deactivate/activate/delete user actions
├── components/
│   ├── ui/                               # Reusable Tailwind primitives (Button, Card, Badge, Alert, Input, Textarea, Dropdown, DatePicker, form-fields barrel, ProgressBar, Skeleton, ConfirmDialog)
│   ├── layout/                           # BrandLogo, PublicHeader, AppShell
│   ├── auth/                             # LoginForm, RegisterForm
│   ├── dashboard/                        # QuickWeightCard
│   ├── profile/                          # ProfileForm
│   ├── training/                         # TrainingSetFilters, TrainingSetCard, TrainingSetForm, TrainingSetDetailActions
│   ├── goals/                            # GoalFilters, GoalCard, GoalForm, GoalDetailActions
│   ├── account/                          # AccountForms (identity, password, session, danger zone)
│   └── admin/                            # AdminUsersPanel, AdminUserDetailActions, UserAutocompleteInput, AdminUserFilters, AdminGoalFilters, AdminSubnav, AdminForbiddenCard
└── app/
    ├── globals.css                       # Tailwind v4 entry + semantic tokens + targeted custom CSS
    ├── layout.tsx                        # Root layout & Geist fonts
    ├── page.tsx                          # Public Landing Page (/)
    ├── error.tsx / not-found.tsx         # Global error & 404 boundaries
    ├── api/
    │   ├── auth/session-expired/route.ts # Clears stale cookie & redirects to /login?reason=expired|deactivated
    │   └── admin/users/autocomplete/route.ts # Server-side proxy to GET /api/v1/users/autocomplete
    ├── (auth)/
    │   ├── layout.tsx                    # Split-panel athletic auth layout
    │   ├── login/page.tsx                # /login
    │   └── register/page.tsx             # /register
    └── (app)/
        ├── layout.tsx                    # Responsive sidebar AppShell + streaming user badge
        ├── error.tsx                     # App-section error boundary (e.g. backend offline)
        ├── dashboard/page.tsx            # /dashboard
        ├── profile/page.tsx              # /profile
        ├── training/page.tsx             # /training (filterable, paginated weight training sets)
        ├── training/new/page.tsx         # /training/new (log set with live volume & 1RM preview)
        ├── training/[id]/page.tsx        # /training/[id] (detail, edit, delete)
        ├── goals/page.tsx                # /goals (filterable, paginated list + inline progress log)
        ├── goals/new/page.tsx            # /goals/new
        ├── goals/[id]/page.tsx           # /goals/[id] (detail, progress update, edit, delete)
        ├── account/page.tsx              # /account
        └── admin/
            ├── page.tsx                  # /admin (overview across users, goals, training sets)
            ├── users/page.tsx            # /admin/users (admin CRUD or graceful 403 panel)
            ├── users/[id]/page.tsx       # /admin/users/[id] (member profile, goals & training sets)
            ├── goals/page.tsx            # /admin/goals (all members' goals)
            └── training/page.tsx         # /admin/training (all members' weight training sets)
```

---

## 4. Route & API Endpoint Mapping

| Frontend Route      | Access                                  | Laravel API Endpoints Consumed                                                                                                                                                                                                                                   |
| ------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                 | Public                                  | Optional `GET /api/v1/auth/me` (nav CTA only)                                                                                                                                                                                                                    |
| `/login`            | Guest                                   | `POST /api/v1/auth/login` (handles `422` & `429` rate limits)                                                                                                                                                                                                    |
| `/register`         | Guest                                   | `POST /api/v1/auth/register`                                                                                                                                                                                                                                     |
| `/dashboard`        | Authenticated                           | `GET /api/v1/auth/me`, `GET /api/v1/goals`, `GET /api/v1/weight-training-sets`, `PATCH /api/v1/profile` (quick weight sync)                                                                                                                                      |
| `/profile`          | Authenticated                           | `GET /api/v1/profile`, `POST /api/v1/profile`, `PATCH /api/v1/profile`, `DELETE /api/v1/profile`                                                                                                                                                                 |
| `/training`         | Authenticated                           | `GET /api/v1/weight-training-sets` (`exercise_name`, `weight_unit`, `min_reps`, `performed_from`, `performed_to`, `page`, `per_page`), `DELETE /api/v1/weight-training-sets/{id}`                                                                                |
| `/training/new`     | Authenticated                           | `POST /api/v1/weight-training-sets`                                                                                                                                                                                                                              |
| `/training/[id]`    | Owner (edit/delete) / Admin (read-only) | `GET /api/v1/weight-training-sets/{id}`, `PATCH /api/v1/weight-training-sets/{id}` (owner), `DELETE /api/v1/weight-training-sets/{id}` (owner)                                                                                                                   |
| `/goals`            | Authenticated                           | `GET /api/v1/goals` (`type`, `status`, `exercise_name`, `page`, `per_page`), `PATCH /api/v1/goals/{goal}`, `DELETE /api/v1/goals/{goal}`                                                                                                                         |
| `/goals/new`        | Authenticated                           | `GET /api/v1/auth/me` (profile weight default), `POST /api/v1/goals`                                                                                                                                                                                             |
| `/goals/[id]`       | Owner (edit/delete) / Admin (read-only) | `GET /api/v1/goals/{goal}`, `PATCH /api/v1/goals/{goal}` (owner), `DELETE /api/v1/goals/{goal}` (owner)                                                                                                                                                          |
| `/account`          | Authenticated (Owner only)              | `GET /api/v1/users/{user}`, `PATCH /api/v1/users/{user}`, `DELETE /api/v1/users/{user}`, `POST /api/v1/auth/logout`                                                                                                                                              |
| `/admin`            | Admin (graceful 403 for non-admins)     | `GET /api/v1/users` (`role`, `status`), `GET /api/v1/goals`, `GET /api/v1/weight-training-sets`                                                                                                                                                                  |
| `/admin/users`      | Admin (graceful 403 for non-admins)     | `GET /api/v1/users` (`role`, `status`, `search`), `POST /api/v1/users`, `PATCH /api/v1/users/{user}/deactivate`, `PATCH /api/v1/users/{user}/activate`, `DELETE /api/v1/users/{user}`                                                                            |
| `/admin/users/[id]` | Admin (graceful 403 for non-admins)     | `GET /api/v1/users/{user}`, `GET /api/v1/users/{user}/profile`, `GET /api/v1/users/{user}/goals`, `GET /api/v1/users/{user}/weight-training-sets`, `PATCH /api/v1/users/{user}/deactivate`, `PATCH /api/v1/users/{user}/activate`, `DELETE /api/v1/users/{user}` |
| `/admin/goals`      | Admin (graceful 403 for non-admins)     | `GET /api/v1/goals` (`user_id`, `user_name`, `type`, `status`, `exercise_name`), `GET /api/v1/users/autocomplete` (via `/api/admin/users/autocomplete`)                                                                                                          |
| `/admin/training`   | Admin (graceful 403 for non-admins)     | `GET /api/v1/weight-training-sets` (`user_id`, `user_name`, `exercise_name`, `weight_unit`, `min_reps`, `performed_from`, `performed_to`), `GET /api/v1/users/autocomplete` (via `/api/admin/users/autocomplete`)                                                |

---

## 5. Environment Configuration

Copy `.env.example` to `.env.local` if you need to override the backend API URL:

```bash
cp .env.example .env.local
```

| Variable       | Default                        | Scope       | Description                                                       |
| -------------- | ------------------------------ | ----------- | ----------------------------------------------------------------- |
| `API_BASE_URL` | `http://127.0.0.1:8000/api/v1` | Server-only | Base URL of the Laravel Fitness Tracking API (no trailing slash). |

---

## 6. Styling & Prettier Tailwind Formatting

- **Tailwind CSS v4** is configured via `@import "tailwindcss";` in `src/app/globals.css` and `@tailwindcss/turbopack` in `next.config.ts`.
- Semantic color variables (`--background`, `--surface`, `--foreground`, `--accent`, etc.) automatically adapt between light and dark OS themes via `@media (prefers-color-scheme: dark)` and are registered in `@theme inline`.
- Custom CSS in `src/app/globals.css` is intentionally minimal and limited to effects that benefit from custom rules (`.bg-athletic-grid` and `.hero-glow`).
- **Prettier + Tailwind Class Sorting**: `.prettierrc` enables `prettier-plugin-tailwindcss` with `"tailwindStylesheet": "./src/app/globals.css"` (required for Tailwind CSS v4).
- **Custom Form Controls Standard**: All forms and filter bars use the custom accessible primitives exported from `@/components/ui/form-fields` (`Input`, `Textarea`, `Dropdown`, `DatePicker`, `FieldLabel`, `FieldHint`, `FieldError`) backed by dedicated modules in `src/components/ui/input.tsx`, `src/components/ui/dropdown.tsx`, and `src/components/ui/date-picker.tsx`. Avoid raw `<select>`, `<input type="date">`, or `<input type="datetime-local">` in feature components.

Run formatting commands anytime:

```bash
pnpm format        # Format all files & sort Tailwind classes
pnpm format:check  # Verify formatting in CI or before committing
```

---

## 7. Available Scripts

```bash
pnpm dev           # Start Next.js development server (http://localhost:3000)
pnpm build         # Create production build & validate Cache Components / Suspense shells
pnpm start         # Serve production build
pnpm lint          # Run ESLint
pnpm typecheck     # Run TypeScript strict type checking (tsc --noEmit)
pnpm format        # Format codebase with Prettier + Tailwind plugin
pnpm format:check  # Check formatting without modifying files
pnpm test          # Run Node built-in unit tests (src/lib/**/*.test.ts)
```

---

## 8. Troubleshooting

- **Backend offline (`503` error screen)**: Ensure the Laravel API is running at `API_BASE_URL` (default `http://127.0.0.1:8000/api/v1`). Error boundaries provide a one-click **Retry** button.
- **Session expired (`401`)**: Revoked or invalid Sanctum tokens automatically clear the local cookie via `/api/auth/session-expired` and return you to `/login?reason=expired`.
- **Login rate limit (`429`)**: Laravel limits `/api/v1/auth/login` to 5 requests/minute per email + IP; the login form surfaces a clear cooldown notice.
- **Admin Users (`403`)**: Non-admin accounts receive a dedicated "Admin Access Required (403)" view instead of a crash when visiting `/admin/users`.
