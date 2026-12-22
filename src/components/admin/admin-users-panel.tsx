"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  Plus,
  RefreshCw,
  ShieldCheck,
  Target,
  Trash2,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import {
  adminActivateUserAction,
  adminCreateUserAction,
  adminDeactivateUserAction,
  adminRequestCreateUserOtpAction,
} from "@/actions/admin-users";
import { AdminDeleteUserDialog } from "@/components/admin/admin-delete-user-dialog";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FieldError, FieldHint, FieldLabel, Input } from "@/components/ui/form-fields";
import { formatDate, formatNumber, getUserRoleMeta, getUserStatusMeta } from "@/lib/format";
import { OTP_LENGTH, OTP_RESEND_COOLDOWN_SECONDS, sanitizeOtpInput } from "@/lib/otp";
import { INITIAL_ACTION_STATE } from "@/types/api";
import type { ActionState, ApiValidationErrors, OtpDispatchData, User } from "@/types/api";

function CreateUserModal({ onClose }: { onClose: () => void }) {
  const [state, action, pending] = useActionState(adminCreateUserAction, INITIAL_ACTION_STATE);

  const [step, setStep] = useState<"details" | "verify">("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [otp, setOtp] = useState("");

  const [otpMeta, setOtpMeta] = useState<OtpDispatchData | null>(null);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [localErrors, setLocalErrors] = useState<ApiValidationErrors>({});
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [sendingOtp, startSendOtpTransition] = useTransition();

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const validateDetails = (): ApiValidationErrors => {
    const errors: ApiValidationErrors = {};
    if (!name.trim()) errors.name = ["Name is required."];
    if (!email.trim()) {
      errors.email = ["Email is required."];
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = ["Please enter a valid email address."];
    }
    if (password.length < 8) errors.password = ["Password must be at least 8 characters."];
    if (password !== passwordConfirmation) {
      errors.password_confirmation = ["Passwords do not match."];
    }
    return errors;
  };

  const sendOtp = () => {
    const errors = validateDetails();
    if (Object.keys(errors).length > 0) {
      setLocalErrors(errors);
      setOtpError("Please fix the highlighted fields before sending a verification code.");
      return;
    }

    setLocalErrors({});
    setOtpError(null);
    setOtpMessage(null);

    startSendOtpTransition(async () => {
      const result = await adminRequestCreateUserOtpAction({
        name: name.trim(),
        email: email.trim(),
      });

      if (result.status === "error") {
        setOtpError(result.message ?? "Could not send verification code.");
        if (result.errors) {
          setLocalErrors(result.errors);
        }
        return;
      }

      setOtpMeta(
        result.otp ?? {
          email: email.trim(),
          purpose: "user_create",
          expires_in_minutes: 10,
        }
      );
      setOtpMessage(result.message ?? "Verification code sent to email.");
      setOtp("");
      setCooldownSeconds(OTP_RESEND_COOLDOWN_SECONDS);
      setStep("verify");
    });
  };

  const handleRequestOtpSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendOtp();
  };

  const mergedErrors: ApiValidationErrors = {
    ...state.errors,
    ...localErrors,
  };

  const isCreated = state.status === "success";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-create-user-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="admin-create-user-title" className="text-lg font-semibold text-foreground">
              Create User Account
            </h2>
            <p className="mt-0.5 text-xs text-muted">
              {step === "details"
                ? "Step 1 of 2 — Enter user details and send an email OTP"
                : "Step 2 of 2 — Verify the 6-digit code sent to the user's email"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-lg p-1.5 text-muted hover:bg-surface-muted hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          {isCreated && state.message && (
            <>
              <Alert tone="success">{state.message}</Alert>
              <div className="flex justify-end">
                <Button type="button" onClick={onClose}>
                  Done
                </Button>
              </div>
            </>
          )}

          {!isCreated && (
            <>
              {otpError && <Alert tone="error">{otpError}</Alert>}
              {step === "verify" && state.status === "error" && state.message && (
                <Alert tone="error">{state.message}</Alert>
              )}

              {step === "details" ? (
                <form onSubmit={handleRequestOtpSubmit} className="space-y-3.5">
                  <div>
                    <FieldLabel htmlFor="admin-create-name">Full name</FieldLabel>
                    <Input
                      id="admin-create-name"
                      name="name"
                      value={name}
                      onChange={(event) => {
                        setName(event.target.value);
                        if (localErrors.name) setLocalErrors((prev) => ({ ...prev, name: [] }));
                      }}
                      required
                      maxLength={255}
                      placeholder="Jordan Lee"
                      hasError={Boolean(mergedErrors.name?.length)}
                    />
                    <FieldError errors={mergedErrors.name} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="admin-create-email">Email</FieldLabel>
                    <Input
                      id="admin-create-email"
                      name="email"
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        if (localErrors.email) setLocalErrors((prev) => ({ ...prev, email: [] }));
                      }}
                      required
                      maxLength={255}
                      placeholder="jordan@example.com"
                      hasError={Boolean(mergedErrors.email?.length)}
                    />
                    <FieldHint>
                      A 6-digit verification code will be sent to verify email ownership.
                    </FieldHint>
                    <FieldError errors={mergedErrors.email} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="admin-create-password">Password</FieldLabel>
                    <Input
                      id="admin-create-password"
                      name="password"
                      type="password"
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        if (localErrors.password) {
                          setLocalErrors((prev) => ({ ...prev, password: [] }));
                        }
                      }}
                      minLength={8}
                      required
                      placeholder="Minimum 8 characters"
                      hasError={Boolean(mergedErrors.password?.length)}
                    />
                    <FieldError errors={mergedErrors.password} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="admin-create-password-confirm">
                      Confirm password
                    </FieldLabel>
                    <Input
                      id="admin-create-password-confirm"
                      name="password_confirmation"
                      type="password"
                      value={passwordConfirmation}
                      onChange={(event) => {
                        setPasswordConfirmation(event.target.value);
                        if (localErrors.password_confirmation) {
                          setLocalErrors((prev) => ({ ...prev, password_confirmation: [] }));
                        }
                      }}
                      minLength={8}
                      required
                      placeholder="Re-enter password"
                      hasError={Boolean(mergedErrors.password_confirmation?.length)}
                    />
                    <FieldError errors={mergedErrors.password_confirmation} />
                  </div>

                  <div className="flex justify-end gap-2.5 pt-2">
                    <Button type="button" variant="outline" onClick={onClose} disabled={sendingOtp}>
                      Cancel
                    </Button>
                    <Button type="submit" loading={sendingOtp}>
                      {sendingOtp ? "Sending code..." : "Send verification code"}
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  {otpMessage && (
                    <Alert tone="success" title="Verification code sent">
                      {otpMessage} Sent to{" "}
                      <strong className="font-mono">{otpMeta?.email ?? email}</strong>. Expires in{" "}
                      {otpMeta?.expires_in_minutes ?? 10} minutes.
                    </Alert>
                  )}

                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-muted/60 px-3.5 py-2.5 text-xs">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">{name}</p>
                      <p className="truncate text-muted">{email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setStep("details");
                        setOtpError(null);
                      }}
                      disabled={pending || sendingOtp}
                      className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-semibold text-accent hover:text-accent-strong disabled:opacity-50"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Edit
                    </button>
                  </div>

                  <form action={action} className="space-y-4">
                    <input type="hidden" name="name" value={name.trim()} />
                    <input type="hidden" name="email" value={email.trim()} />
                    <input type="hidden" name="password" value={password} />
                    <input
                      type="hidden"
                      name="password_confirmation"
                      value={passwordConfirmation}
                    />

                    <div>
                      <FieldLabel htmlFor="admin-create-otp">6-digit verification code</FieldLabel>
                      <Input
                        id="admin-create-otp"
                        name="otp"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="[0-9]{6}"
                        maxLength={OTP_LENGTH}
                        value={otp}
                        onChange={(event) => setOtp(sanitizeOtpInput(event.target.value))}
                        leadingIcon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
                        required
                        placeholder="000000"
                        className="font-mono text-base tracking-[0.3em]"
                        hasError={Boolean(state.errors?.otp?.length)}
                      />
                      <FieldHint>
                        Enter the 6-digit code sent to {otpMeta?.email ?? email}.
                      </FieldHint>
                      <FieldError errors={state.errors?.otp} />
                    </div>

                    <div className="flex items-center justify-between gap-2 text-xs text-muted">
                      <span>Didn&apos;t receive the code?</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        loading={sendingOtp}
                        disabled={sendingOtp || cooldownSeconds > 0 || pending}
                        onClick={sendOtp}
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        {cooldownSeconds > 0 ? `Resend in ${cooldownSeconds}s` : "Resend code"}
                      </Button>
                    </div>

                    <div className="flex justify-end gap-2.5 pt-1">
                      <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
                        Close
                      </Button>
                      <Button type="submit" loading={pending}>
                        {pending ? "Creating user..." : "Verify & create user"}
                      </Button>
                    </div>
                  </form>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function AdminUsersPanel({
  users,
  currentUserId,
  currentUserEmail,
}: {
  users: User[];
  currentUserId: number;
  currentUserEmail: string;
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [deactivatingUser, setDeactivatingUser] = useState<User | null>(null);
  const [activatingUser, setActivatingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [actionState, setActionState] = useState<ActionState | null>(null);
  const [actionPending, startActionTransition] = useTransition();

  const handleDeactivate = () => {
    if (!deactivatingUser) return;
    startActionTransition(async () => {
      const result = await adminDeactivateUserAction(deactivatingUser.id);
      setActionState(result);
      setDeactivatingUser(null);
    });
  };

  const handleActivate = () => {
    if (!activatingUser) return;
    startActionTransition(async () => {
      const result = await adminActivateUserAction(activatingUser.id);
      setActionState(result);
      setActivatingUser(null);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Manage accounts returned by <code className="font-mono text-xs">/api/v1/users</code>.
          Admins can create, inspect, deactivate/reactivate, or delete other accounts.
        </p>
        <Button type="button" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add user
        </Button>
      </div>

      {actionState?.status === "success" && actionState.message && (
        <Alert tone="success">{actionState.message}</Alert>
      )}
      {actionState?.status === "error" && actionState.message && (
        <Alert tone="error">{actionState.message}</Alert>
      )}

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {users.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted">
              No users match your current filter criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-surface-muted/70 text-xs text-muted uppercase">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">User</th>
                    <th className="px-5 py-3.5 font-semibold">Role</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold">Fitness Profile</th>
                    <th className="px-5 py-3.5 font-semibold">Goals</th>
                    <th className="px-5 py-3.5 font-semibold">Created</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((user) => {
                    const roleMeta = getUserRoleMeta(user.role);
                    const isActive = user.is_active !== false;
                    const statusMeta = getUserStatusMeta(isActive);
                    const goalsCount = user.goals_count ?? user.goals?.length ?? 0;
                    const isSelf = user.id === currentUserId;

                    return (
                      <tr key={user.id} className="transition-colors hover:bg-surface-muted/40">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/admin/users/${user.id}`}
                              className="font-semibold text-foreground transition-colors hover:text-accent"
                            >
                              {user.name}
                            </Link>
                            {isSelf && <Badge tone="emerald">You</Badge>}
                          </div>
                          <p className="text-xs text-muted">
                            #{user.id} · {user.email}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <Badge tone={roleMeta.tone}>{roleMeta.label}</Badge>
                        </td>
                        <td className="px-5 py-4">
                          <div className="space-y-0.5">
                            <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                            {!isActive && user.deactivated_at && (
                              <p className="text-[11px] text-muted">
                                Since {formatDate(user.deactivated_at)}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          {user.profile ? (
                            <div className="space-y-0.5 text-xs">
                              <Badge tone="sky">Profile Active</Badge>
                              <p className="font-mono text-muted tabular-nums">
                                {formatNumber(user.profile.weight_kg, 1)} kg · BMI{" "}
                                {formatNumber(user.profile.metrics.bmi, 1)}
                              </p>
                            </div>
                          ) : (
                            <Badge tone="slate">No profile</Badge>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <Link
                            href={`/admin/users/${user.id}#goals`}
                            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-foreground tabular-nums transition-colors hover:text-accent"
                          >
                            <Target className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                            <span>{goalsCount}</span>
                          </Link>
                        </td>
                        <td className="px-5 py-4 text-xs text-muted">
                          {formatDate(user.created_at)}
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={`/admin/users/${user.id}`}
                              className={buttonClasses({ variant: "outline", size: "sm" })}
                            >
                              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                              View
                            </Link>

                            {!isSelf &&
                              (isActive ? (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-500/10"
                                  onClick={() => setDeactivatingUser(user)}
                                >
                                  <UserX className="h-3.5 w-3.5" aria-hidden="true" />
                                  Deactivate
                                </Button>
                              ) : (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  className="text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
                                  onClick={() => setActivatingUser(user)}
                                >
                                  <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                  Reactivate
                                </Button>
                              ))}

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={isSelf}
                              title={
                                isSelf
                                  ? "Use Account Settings to delete your own account"
                                  : `Delete ${user.name}`
                              }
                              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/10"
                              onClick={() => setDeletingUser(user)}
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {createOpen && <CreateUserModal onClose={() => setCreateOpen(false)} />}

      <ConfirmDialog
        open={Boolean(deactivatingUser)}
        title={`Deactivate ${deactivatingUser?.name ?? "user"}?`}
        description="This immediately revokes all active Sanctum tokens for this user and blocks sign-in and API access until reactivated."
        confirmLabel="Deactivate account"
        pending={actionPending}
        onConfirm={handleDeactivate}
        onClose={() => setDeactivatingUser(null)}
      />

      <ConfirmDialog
        open={Boolean(activatingUser)}
        title={`Reactivate ${activatingUser?.name ?? "user"}?`}
        description="This clears the deactivation status so the user can sign in and access their fitness account again."
        confirmLabel="Reactivate account"
        pending={actionPending}
        onConfirm={handleActivate}
        onClose={() => setActivatingUser(null)}
      />

      {deletingUser && (
        <AdminDeleteUserDialog
          key={deletingUser.id}
          user={deletingUser}
          adminEmail={currentUserEmail}
          onDeleted={(result) => setActionState(result)}
          onClose={() => setDeletingUser(null)}
        />
      )}
    </div>
  );
}
