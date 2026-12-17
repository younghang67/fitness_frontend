# Kinetix — Fitness Tracking Frontend

A Next.js 16 (App Router) + Tailwind CSS v4 frontend for the Fitness Tracking Laravel Sanctum API.

## Features

- **Landing Page (`/`)**: Athletic marketing hero, biometric & PR preview telemetry, feature showcase, and auth-aware navigation.
- **Authentication (`/login`, `/register`)**: Server-side BFF with `HttpOnly` Sanctum session cookies, Next.js 16 `src/proxy.ts` route protection, and `422` / `429` error handling.
- **Dashboard (`/dashboard`)**: Live BMI, BMR, and TDEE overview, quick weight check-in with automatic weight-goal syncing, and active goal progress.
- **Fitness Profile (`/profile`)**: Create, edit, and delete biometric profiles with real-time computed metrics (`age`, `bmi`, `bmi_category`, `bmr`, `tdee`).
- **Goals & PRs (`/goals`, `/goals/new`, `/goals/[id]`)**: Full CRUD for body weight and personal record goals, filtering (`type`, `status`, `exercise_name`), pagination, and inline progress logging.
- **Account Settings (`/account`)**: Update name/email/password, revoke session (sign out), and delete account with explicit email confirmation.
- **Admin User Management (`/admin/users`)**: Paginated user directory with create/edit/delete modals for admins and a clean `403` panel for non-admin accounts.

## Quick Start

1. **Install dependencies**:

   ```bash
   pnpm install
   ```

2. **Configure environment (optional)**:

   ```bash
   cp .env.example .env.local
   ```

   Defaults to `API_BASE_URL=http://127.0.0.1:8000/api/v1`.

3. **Run the development server**:
   ```bash
   pnpm dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command             | Description                                           |
| ------------------- | ----------------------------------------------------- |
| `pnpm dev`          | Start development server                              |
| `pnpm build`        | Build for production                                  |
| `pnpm start`        | Start production server                               |
| `pnpm lint`         | Run ESLint                                            |
| `pnpm typecheck`    | Run `tsc --noEmit`                                    |
| `pnpm format`       | Format code & sort Tailwind CSS classes with Prettier |
| `pnpm format:check` | Verify Prettier formatting                            |
| `pnpm test`         | Run unit tests                                        |

## Documentation

- **Frontend Architecture & Guide**: [docs/FRONTEND.md](./docs/FRONTEND.md)
- **Backend API Specification**: [docs/API.md](./docs/API.md)
