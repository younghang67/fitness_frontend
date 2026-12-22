# API & Database Update Log

## 2026-12-22 — Email OTP Verification (Registration, User Creation & User Deletion)

### Summary of Changes

Verified Brevo SMTP configuration in `.env` and implemented 6-digit email OTP verification for:
1. **Account Registration** (`POST /api/v1/auth/register`) — OTP sent to the registering user's email.
2. **Admin User Creation** (`POST /api/v1/users`) — OTP sent to the new user's email address to verify ownership before account creation.
3. **User Account Deletion** (`DELETE /api/v1/users/{user}`) — OTP sent to the authenticated requester's email (user's own email on self-delete; acting admin's email when an admin deletes another user).

---

### Brevo SMTP Configuration Check

Verified `.env` and `config/mail.php`:
- `MAIL_MAILER=smtp`
- `MAIL_HOST=smtp-relay.brevo.com`
- `MAIL_PORT=587` (`MAIL_SCHEME=null`, which resolves to `smtp` with automatic STARTTLS negotiation in Laravel 13 / Symfony Mailer)
- `MAIL_USERNAME` and `MAIL_PASSWORD` (Brevo SMTP key) configured
- `MAIL_FROM_ADDRESS="noreply@kinetix.com"` (ensure this sender/domain is verified in Brevo for production delivery)
- OTP emails (`App\Mail\EmailOtpMail`) send synchronously via Brevo SMTP so verification codes deliver immediately without requiring a background queue worker.

---

### Database Update

- **Table:** `email_otps`
- **Migration:** `database/migrations/2026_12_22_090712_create_email_otps_table.php`

| Column | Type | Nullable | Notes |
| --- | --- | --- | --- |
| `id` | `BIGINT` | No | Primary key |
| `email` | `VARCHAR(255)` | No | Indexed recipient email (normalized lowercase) |
| `purpose` | `VARCHAR(30)` | No | Indexed (`registration`, `user_create`, `user_delete`) |
| `target_user_id` | `BIGINT` | Yes | Foreign key to `users.id` (`cascadeOnDelete`), scoped for `user_delete` |
| `requested_by_user_id` | `BIGINT` | Yes | Foreign key to `users.id` (`cascadeOnDelete`), scoped for authenticated actions |
| `code_hash` | `VARCHAR(255)` | No | Bcrypt-hashed 6-digit OTP (plaintext never stored) |
| `attempts` | `SMALLINT` | No | Failed verification attempt counter (default `0`) |
| `max_attempts` | `SMALLINT` | No | Maximum allowed failed attempts (default `5`) |
| `expires_at` | `TIMESTAMP` | No | Expires 10 minutes after issuance |
| `consumed_at` | `TIMESTAMP` | Yes | Stamped once used or superseded by a newer OTP |

---

### OTP Security & Lifecycle Rules

- **Format:** 6-digit numeric string (`digits:6`, e.g., `"048291"`).
- **Expiry:** 10 minutes (`expires_in_minutes: 10`).
- **Rate Limiting:** All OTP issuance endpoints are throttled (`throttle:otp`) to **5 requests per minute** per email/user + IP (`429 Too Many Requests`).
- **Brute-Force Protection:** Max **5 failed attempts** per OTP; exceeding locks that code and requires requesting a new one.
- **Scoping & Single-Use:** Codes are bound to `(email, purpose, requested_by_user_id, target_user_id)`, invalidated whenever a new OTP is issued for the same scope, and atomically marked `consumed_at` upon use.

---

### API Updates

#### New & Updated Endpoints

| Method | Endpoint | Auth / Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register/otp` | Public (rate-limited) | Send registration OTP to registrant's email |
| `POST` | `/api/v1/auth/register` | Public | Now requires `otp`; marks `email_verified_at` on creation |
| `POST` | `/api/v1/users/otp` | Admin (rate-limited) | Send user-creation OTP to the new user's email |
| `POST` | `/api/v1/users` | Admin | Now requires `otp`; marks `email_verified_at` on creation |
| `POST` | `/api/v1/users/{user}/delete-otp` | Owner or Admin (rate-limited) | Send deletion OTP to the authenticated requester's email |
| `DELETE` | `/api/v1/users/{user}` | Owner or Admin | Now requires `otp` in JSON body (or query param `?otp=...`) |

#### 1. Account Registration Flow

**Step 1 — Request OTP:** `POST /api/v1/auth/register/otp`
```json
{
  "email": "alex@example.com",
  "name": "Alex Rivera"
}
```
Response (`200 OK`):
```json
{
  "message": "Verification code sent to your email.",
  "data": {
    "email": "alex@example.com",
    "purpose": "registration",
    "expires_in_minutes": 10
  }
}
```

**Step 2 — Complete Registration:** `POST /api/v1/auth/register`
```json
{
  "name": "Alex Rivera",
  "email": "alex@example.com",
  "password": "StrongPassword123!",
  "password_confirmation": "StrongPassword123!",
  "otp": "482910",
  "device_name": "ios-app"
}
```
Response (`201 Created`): Returns `{ "data": <UserResource (email_verified_at set)>, "token": "..." }`.

#### 2. Admin User Creation Flow

**Step 1 — Request OTP:** `POST /api/v1/users/otp` *(Admin Bearer Token)*
```json
{
  "email": "jordan@example.com",
  "name": "Jordan Lee"
}
```
Response (`200 OK`):
```json
{
  "message": "Verification code sent to email.",
  "data": {
    "email": "jordan@example.com",
    "purpose": "user_create",
    "expires_in_minutes": 10
  }
}
```

**Step 2 — Create User:** `POST /api/v1/users` *(Admin Bearer Token)*
```json
{
  "name": "Jordan Lee",
  "email": "jordan@example.com",
  "password": "StrongPassword123!",
  "password_confirmation": "StrongPassword123!",
  "otp": "591024"
}
```
Response (`201 Created`): Returns `{ "data": <UserResource (email_verified_at set)> }`.

#### 3. User Deletion Flow

**Step 1 — Request Deletion OTP:** `POST /api/v1/users/{user}/delete-otp` *(Owner or Admin Bearer Token)*

No request body required. Sends OTP to the authenticated requester's email (`$request->user()->email`).

Response (`200 OK`):
```json
{
  "message": "Deletion verification code sent to your email.",
  "data": {
    "email": "admin@example.com",
    "target_user_id": 5,
    "purpose": "user_delete",
    "expires_in_minutes": 10
  }
}
```

**Step 2 — Confirm Deletion:** `DELETE /api/v1/users/{user}` *(Owner or Admin Bearer Token)*
```json
{
  "otp": "739204"
}
```
Response (`204 No Content`): Account and cascaded records permanently deleted.

---

## 2026-12-22 — User Profile Circumference Measurements

### Summary of Changes

Added three optional body circumference columns (measured in centimeters) to the `user_profiles` table and exposed them across the User Profile API endpoints (`UserProfileResource`, create/update validation, model casts, and factory).

---

### Database Update

- **Table:** `user_profiles`
- **Migration:** `database/migrations/2026_12_22_082441_add_circumference_columns_to_user_profiles_table.php`
- **Database Reset:** Executed `php artisan migrate:fresh --seed`

| Column | Type | Nullable | Position | Notes |
| --- | --- | --- | --- | --- |
| `neck_circumference` | `DECIMAL(5, 2)` | Yes (`null`) | After `body_fat_percentage` | Neck circumference in cm |
| `waist_circumference` | `DECIMAL(5, 2)` | Yes (`null`) | After `neck_circumference` | Waist circumference in cm |
| `hip_circumference` | `DECIMAL(5, 2)` | Yes (`null`) | After `waist_circumference` | Hip circumference in cm |

---

### API Updates

#### Affected Endpoints

All endpoints returning `UserProfileResource` now include `neck_circumference`, `waist_circumference`, and `hip_circumference` (`number | null`):

| Method | Endpoint | Change |
| --- | --- | --- |
| `POST` | `/api/v1/profile` | Accepts optional `neck_circumference`, `waist_circumference`, `hip_circumference` in request body and returns them in `data` |
| `PUT` / `PATCH` | `/api/v1/profile` | Accepts optional `neck_circumference`, `waist_circumference`, `hip_circumference` (nullable to clear) and returns them in `data` |
| `GET` | `/api/v1/profile` | Includes `neck_circumference`, `waist_circumference`, `hip_circumference` in `data` |
| `GET` | `/api/v1/users/{user}/profile` | Includes `neck_circumference`, `waist_circumference`, `hip_circumference` in `data` |
| `GET` | `/api/v1/auth/me` | Includes the three fields inside `data.profile` (when profile exists) |
| `GET` | `/api/v1/users` / `GET /api/v1/users/{user}` | Includes the three fields inside each user's embedded `profile` (when profile exists) |

#### New Request Body Parameters

**`POST /api/v1/profile`**

| Parameter | Type | Required | Validation Rules |
| --- | --- | --- | --- |
| `neck_circumference` | `number` | No | `nullable`, `numeric`, `min:15`, `max:100` (cm) |
| `waist_circumference` | `number` | No | `nullable`, `numeric`, `min:30`, `max:300` (cm) |
| `hip_circumference` | `number` | No | `nullable`, `numeric`, `min:30`, `max:300` (cm) |

**`PUT` / `PATCH /api/v1/profile`**

| Parameter | Type | Required | Validation Rules |
| --- | --- | --- | --- |
| `neck_circumference` | `number` | Optional | `sometimes`, `nullable`, `numeric`, `min:15`, `max:100` (cm) |
| `waist_circumference` | `number` | Optional | `sometimes`, `nullable`, `numeric`, `min:30`, `max:300` (cm) |
| `hip_circumference` | `number` | Optional | `sometimes`, `nullable`, `numeric`, `min:30`, `max:300` (cm) |

#### Example Create Request (`POST /api/v1/profile`)

```json
{
  "date_of_birth": "1995-03-10",
  "height_cm": 175.5,
  "weight_kg": 81.2,
  "body_fat_percentage": 18.0,
  "neck_circumference": 34.5,
  "waist_circumference": 72.0,
  "hip_circumference": 96.5,
  "gender": "female",
  "activity_level": "very_active",
  "experience_level": "advanced"
}
```

#### Example Partial Update Request (`PATCH /api/v1/profile`)

```json
{
  "neck_circumference": 38.5,
  "waist_circumference": 82.0,
  "hip_circumference": 98.25
}
```

> Send `null` for any of these fields in `PUT`/`PATCH /api/v1/profile` to clear the stored value.

#### Example Profile Response (`UserProfileResource`)

```json
{
  "data": {
    "id": 1,
    "user_id": 1,
    "date_of_birth": "1996-06-15",
    "height_cm": 180,
    "weight_kg": 80,
    "body_fat_percentage": 16.5,
    "neck_circumference": 38.5,
    "waist_circumference": 82,
    "hip_circumference": 98.25,
    "gender": "male",
    "activity_level": "moderately_active",
    "experience_level": "intermediate",
    "metrics": {
      "age": 30,
      "bmi": 24.69,
      "bmi_category": "normal",
      "bmr": 1780,
      "tdee": 2759
    },
    "created_at": "2026-12-22T08:30:00.000000Z",
    "updated_at": "2026-12-22T08:30:00.000000Z"
  }
}
```
