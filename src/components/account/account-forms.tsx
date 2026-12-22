"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import {
  KeyRound,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import {
  deleteOwnAccountAction,
  requestOwnAccountDeleteOtpAction,
  updateAccountIdentityAction,
  updateAccountPasswordAction,
} from "@/actions/account";
import { logoutAction } from "@/actions/auth";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FieldError, FieldHint, FieldLabel, Input } from "@/components/ui/form-fields";
import { formatDate, getUserStatusMeta } from "@/lib/format";
import { OTP_LENGTH, OTP_RESEND_COOLDOWN_SECONDS, sanitizeOtpInput } from "@/lib/otp";
import { INITIAL_ACTION_STATE } from "@/types/api";
import type { OtpDispatchData, User } from "@/types/api";

function DeleteOwnAccountDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteOwnAccountAction,
    INITIAL_ACTION_STATE
  );
  const [confirmation, setConfirmation] = useState("");
  const [otp, setOtp] = useState("");
  const [otpMeta, setOtpMeta] = useState<OtpDispatchData | null>(null);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [sendingOtp, startSendOtpTransition] = useTransition();

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const handleRequestOtp = () => {
    setOtpError(null);
    setOtpMessage(null);

    startSendOtpTransition(async () => {
      const result = await requestOwnAccountDeleteOtpAction();
      if (result.status === "error") {
        setOtpError(result.message ?? "Could not send deletion verification code.");
        return;
      }

      setOtpMeta(
        result.otp ?? {
          email: user.email,
          target_user_id: user.id,
          purpose: "user_delete",
          expires_in_minutes: 10,
        }
      );
      setOtpMessage(result.message ?? "Deletion verification code sent to your email.");
      setOtp("");
      setCooldownSeconds(OTP_RESEND_COOLDOWN_SECONDS);
    });
  };

  const codeSent = Boolean(otpMeta);

  return (
    <ConfirmDialog
      open
      title="Permanently delete your account?"
      description="This action cannot be undone. All tokens, profile metrics, goals, and weight training sets will be deleted."
      onClose={onClose}
    >
      <div className="space-y-4">
        {otpError && <Alert tone="error">{otpError}</Alert>}
        {deleteState.status === "error" && deleteState.message && (
          <Alert tone="error">{deleteState.message}</Alert>
        )}
        {codeSent && otpMessage && (
          <Alert tone="success" title="Verification code sent">
            {otpMessage} Sent to{" "}
            <strong className="font-mono">{otpMeta?.email ?? user.email}</strong>. Expires in{" "}
            {otpMeta?.expires_in_minutes ?? 10} minutes.
          </Alert>
        )}

        {!codeSent ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface-muted/60 p-3.5 text-xs leading-relaxed text-muted">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <p>
                To confirm permanent account deletion, we&apos;ll send a 6-digit verification code
                to <strong className="font-mono text-foreground">{user.email}</strong>.
              </p>
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={onClose} disabled={sendingOtp}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                loading={sendingOtp}
                onClick={handleRequestOtp}
              >
                {sendingOtp ? "Sending code..." : "Send verification code"}
              </Button>
            </div>
          </div>
        ) : (
          <form action={deleteAction} className="space-y-4">
            <div>
              <FieldLabel htmlFor="delete-account-confirm">
                Type <span className="font-mono font-semibold">{user.email}</span> to confirm
              </FieldLabel>
              <Input
                id="delete-account-confirm"
                name="confirmation"
                type="email"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                required
                placeholder={user.email}
                hasError={Boolean(deleteState.errors?.confirmation)}
              />
              <FieldHint>Case-insensitive match against your current account email.</FieldHint>
              <FieldError errors={deleteState.errors?.confirmation} />
            </div>

            <div>
              <FieldLabel htmlFor="delete-account-otp">6-digit verification code</FieldLabel>
              <Input
                id="delete-account-otp"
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
                hasError={Boolean(deleteState.errors?.otp)}
              />
              <FieldHint>
                Enter the 6-digit code emailed to {otpMeta?.email ?? user.email}.
              </FieldHint>
              <FieldError errors={deleteState.errors?.otp} />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs text-muted">
              <span>Didn&apos;t get the code?</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                loading={sendingOtp}
                disabled={sendingOtp || cooldownSeconds > 0 || deletePending}
                onClick={handleRequestOtp}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                {cooldownSeconds > 0 ? `Resend in ${cooldownSeconds}s` : "Resend code"}
              </Button>
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <Button type="button" variant="outline" onClick={onClose} disabled={deletePending}>
                Cancel
              </Button>
              <Button type="submit" variant="danger" loading={deletePending}>
                {deletePending ? "Deleting..." : "Verify & delete account"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </ConfirmDialog>
  );
}

export function AccountForms({ user }: { user: User }) {
  const [identityState, identityAction, identityPending] = useActionState(
    updateAccountIdentityAction,
    INITIAL_ACTION_STATE
  );
  const [passwordState, passwordAction, passwordPending] = useActionState(
    updateAccountPasswordAction,
    INITIAL_ACTION_STATE
  );
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const statusMeta = getUserStatusMeta(user.is_active);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Main Forms Column */}
      <div className="space-y-6 lg:col-span-2">
        {/* Identity Form */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <UserIcon className="h-4 w-4 text-muted" aria-hidden="true" />
              <CardTitle className="text-base">Account Identity</CardTitle>
            </div>
            <CardDescription>Update your display name and login email address.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {identityState.status === "success" && identityState.message && (
              <Alert tone="success">{identityState.message}</Alert>
            )}
            {identityState.status === "error" && identityState.message && (
              <Alert tone="error">{identityState.message}</Alert>
            )}

            <form action={identityAction} className="space-y-4">
              <div>
                <FieldLabel htmlFor="account-name">Full name</FieldLabel>
                <Input
                  id="account-name"
                  name="name"
                  type="text"
                  maxLength={255}
                  defaultValue={user.name}
                  leadingIcon={<UserIcon className="h-4 w-4" aria-hidden="true" />}
                  required
                  hasError={Boolean(identityState.errors?.name)}
                />
                <FieldError errors={identityState.errors?.name} />
              </div>

              <div>
                <FieldLabel htmlFor="account-email">Email address</FieldLabel>
                <Input
                  id="account-email"
                  name="email"
                  type="email"
                  maxLength={255}
                  defaultValue={user.email}
                  leadingIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
                  required
                  hasError={Boolean(identityState.errors?.email)}
                />
                <FieldError errors={identityState.errors?.email} />
              </div>

              <Button type="submit" loading={identityPending}>
                {identityPending ? "Saving changes..." : "Save account details"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Password Update Form */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-muted" aria-hidden="true" />
              <CardTitle className="text-base">Change Password</CardTitle>
            </div>
            <CardDescription>Choose a strong password with at least 8 characters.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {passwordState.status === "success" && passwordState.message && (
              <Alert tone="success">{passwordState.message}</Alert>
            )}
            {passwordState.status === "error" && passwordState.message && (
              <Alert tone="error">{passwordState.message}</Alert>
            )}

            <form action={passwordAction} className="space-y-4">
              <div>
                <FieldLabel htmlFor="account-password">New password</FieldLabel>
                <Input
                  id="account-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  leadingIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
                  required
                  placeholder="Enter new password"
                  hasError={Boolean(passwordState.errors?.password)}
                />
                <FieldError errors={passwordState.errors?.password} />
              </div>

              <div>
                <FieldLabel htmlFor="account-password-confirm">Confirm new password</FieldLabel>
                <Input
                  id="account-password-confirm"
                  name="password_confirmation"
                  type="password"
                  autoComplete="new-password"
                  minLength={8}
                  leadingIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
                  required
                  placeholder="Re-enter new password"
                  hasError={Boolean(passwordState.errors?.password_confirmation)}
                />
                <FieldError errors={passwordState.errors?.password_confirmation} />
              </div>

              <Button type="submit" variant="secondary" loading={passwordPending}>
                {passwordPending ? "Updating password..." : "Update password"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Right Column: Account Info, Session & Danger Zone */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Account Metadata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted">User ID</span>
              <span className="font-semibold text-foreground tabular-nums">#{user.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Account status</span>
              <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Member since</span>
              <span className="font-medium text-foreground">{formatDate(user.created_at)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Last updated</span>
              <span className="font-medium text-foreground">{formatDate(user.updated_at)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted">Email status</span>
              <span className="font-medium text-foreground">
                {user.email_verified_at ? "Verified" : "Unverified"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Current Session</CardTitle>
            <CardDescription>
              Revokes your active Sanctum access token and signs you out of this browser.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={logoutAction}>
              <Button type="submit" variant="outline" className="w-full">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-rose-200 dark:border-rose-500/30">
          <CardHeader>
            <CardTitle className="text-base text-rose-600 dark:text-rose-400">
              Delete Account
            </CardTitle>
            <CardDescription>
              Permanently deletes your user record, revokes all Sanctum tokens, and cascades
              deletion of your fitness profile, goals, and weight training sets. Requires email OTP
              verification.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              variant="danger"
              className="w-full"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete my account
            </Button>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={deleteDialogOpen}
        title="Permanently delete your account?"
        description="This action cannot be undone. All tokens, profile metrics, goals, and weight training sets will be deleted."
        onClose={() => setDeleteDialogOpen(false)}
      >
        <form action={deleteAction} className="space-y-4">
          {deleteState.status === "error" && deleteState.message && (
            <Alert tone="error">{deleteState.message}</Alert>
          )}
          <div>
            <FieldLabel htmlFor="delete-account-confirm">
              Type <span className="font-semibold tabular-nums">{user.email}</span> to confirm
            </FieldLabel>
            <Input
              id="delete-account-confirm"
              name="confirmation"
              type="email"
              required
              placeholder={user.email}
              hasError={Boolean(deleteState.errors?.confirmation)}
            />
            <FieldHint>Case-insensitive match against your current account email.</FieldHint>
            <FieldError errors={deleteState.errors?.confirmation} />
          </div>
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deletePending}
            >
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={deletePending}>
              {deletePending ? "Deleting..." : "Confirm deletion"}
            </Button>
          </div>
        </form>
      </ConfirmDialog>
    </div>
  );
}
