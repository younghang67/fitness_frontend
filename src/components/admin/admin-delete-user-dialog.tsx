"use client";

import { useEffect, useState, useTransition } from "react";
import { Mail, RefreshCw, ShieldCheck } from "lucide-react";
import { adminDeleteUserAction, adminRequestDeleteUserOtpAction } from "@/actions/admin-users";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FieldError, FieldHint, FieldLabel, Input } from "@/components/ui/form-fields";
import { OTP_LENGTH, OTP_RESEND_COOLDOWN_SECONDS, isValidOtp, sanitizeOtpInput } from "@/lib/otp";
import type { ActionState, OtpDispatchData, User } from "@/types/api";

interface AdminDeleteUserDialogProps {
  user: User;
  adminEmail: string;
  redirectAfter?: boolean;
  onDeleted?: (result: ActionState) => void;
  onClose: () => void;
}

export function AdminDeleteUserDialog({
  user,
  adminEmail,
  redirectAfter = false,
  onDeleted,
  onClose,
}: AdminDeleteUserDialogProps) {
  const [otp, setOtp] = useState("");
  const [otpMeta, setOtpMeta] = useState<OtpDispatchData | null>(null);
  const [otpMessage, setOtpMessage] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<ActionState | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [sendingOtp, startSendOtpTransition] = useTransition();
  const [deleting, startDeleteTransition] = useTransition();

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  const handleRequestOtp = () => {
    setErrorState(null);
    setOtpMessage(null);

    startSendOtpTransition(async () => {
      const result = await adminRequestDeleteUserOtpAction(user.id);
      if (result.status === "error") {
        setErrorState(result);
        return;
      }

      setOtpMeta(
        result.otp ?? {
          email: adminEmail,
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

  const handleConfirmDelete = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isValidOtp(otp)) {
      setErrorState({
        status: "error",
        message: "Enter the 6-digit verification code sent to your email.",
        errors: { otp: ["Enter a valid 6-digit numeric verification code."] },
      });
      return;
    }

    setErrorState(null);
    startDeleteTransition(async () => {
      const result = await adminDeleteUserAction(user.id, otp, redirectAfter);
      if (result?.status === "error") {
        setErrorState(result);
        return;
      }
      onDeleted?.(result);
      onClose();
    });
  };

  const codeSent = Boolean(otpMeta);

  return (
    <ConfirmDialog
      open
      title={`Delete ${user.name}?`}
      description={`This revokes all Sanctum tokens for ${user.email} and permanently cascades deletion of their profile, goals, and weight training sets.`}
      onClose={onClose}
    >
      <div className="space-y-4">
        {errorState?.status === "error" && errorState.message && (
          <Alert tone="error">{errorState.message}</Alert>
        )}

        {codeSent && otpMessage && (
          <Alert tone="success" title="Verification code sent">
            {otpMessage} Sent to{" "}
            <strong className="font-mono">{otpMeta?.email ?? adminEmail}</strong>. Expires in{" "}
            {otpMeta?.expires_in_minutes ?? 10} minutes.
          </Alert>
        )}

        {!codeSent ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface-muted/60 p-3.5 text-xs leading-relaxed text-muted">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <p>
                Email OTP verification is required to delete a user account. We will send a 6-digit
                code to your admin email{" "}
                <strong className="font-mono text-foreground">{adminEmail}</strong>.
              </p>
            </div>

            <div className="flex justify-end gap-2.5">
              <Button type="button" variant="outline" onClick={onClose} disabled={sendingOtp}>
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                loading={sendingOtp}
                onClick={handleRequestOtp}
              >
                {sendingOtp ? "Sending code..." : "Send deletion code"}
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirmDelete} className="space-y-4">
            <div>
              <FieldLabel htmlFor="admin-delete-otp">6-digit verification code</FieldLabel>
              <Input
                id="admin-delete-otp"
                name="otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={OTP_LENGTH}
                value={otp}
                onChange={(event) => {
                  setOtp(sanitizeOtpInput(event.target.value));
                  if (errorState?.errors?.otp) {
                    setErrorState(null);
                  }
                }}
                leadingIcon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
                required
                placeholder="000000"
                className="font-mono text-base tracking-[0.3em]"
                hasError={Boolean(errorState?.errors?.otp?.length)}
              />
              <FieldHint>
                Check {otpMeta?.email ?? adminEmail} for the 6-digit deletion code.
              </FieldHint>
              <FieldError errors={errorState?.errors?.otp} />
            </div>

            <div className="flex items-center justify-between gap-2 text-xs text-muted">
              <span>Need a fresh code?</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                loading={sendingOtp}
                disabled={sendingOtp || cooldownSeconds > 0 || deleting}
                onClick={handleRequestOtp}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                {cooldownSeconds > 0 ? `Resend in ${cooldownSeconds}s` : "Resend code"}
              </Button>
            </div>

            <div className="flex justify-end gap-2.5 pt-1">
              <Button type="button" variant="outline" onClick={onClose} disabled={deleting}>
                Cancel
              </Button>
              <Button type="submit" variant="danger" loading={deleting}>
                {deleting ? "Deleting..." : "Verify & delete user"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </ConfirmDialog>
  );
}
