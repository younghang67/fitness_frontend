"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, Mail, RefreshCw, ShieldCheck, User as UserIcon } from "lucide-react";
import { registerAction, requestRegisterOtpAction } from "@/actions/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldError, FieldHint, FieldLabel, Input } from "@/components/ui/form-fields";
import { OTP_LENGTH, OTP_RESEND_COOLDOWN_SECONDS, sanitizeOtpInput } from "@/lib/otp";
import { INITIAL_ACTION_STATE } from "@/types/api";
import type { ApiValidationErrors, OtpDispatchData } from "@/types/api";

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, INITIAL_ACTION_STATE);

  const [step, setStep] = useState<"details" | "verify">("details");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [otp, setOtp] = useState("");

  const [otpMeta, setOtpMeta] = useState<OtpDispatchData | null>(null);
  const [otpStatusMessage, setOtpStatusMessage] = useState<string | null>(null);
  const [otpErrorMessage, setOtpErrorMessage] = useState<string | null>(null);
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
    if (!name.trim()) errors.name = ["Please enter your full name."];
    if (!email.trim()) {
      errors.email = ["Please enter your email address."];
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = ["Please enter a valid email address."];
    }
    if (password.length < 8) {
      errors.password = ["Password must be at least 8 characters long."];
    }
    if (password !== passwordConfirmation) {
      errors.password_confirmation = ["Passwords do not match."];
    }
    return errors;
  };

  const sendOtp = () => {
    const errors = validateDetails();
    if (Object.keys(errors).length > 0) {
      setLocalErrors(errors);
      setOtpErrorMessage(
        "Please fix the highlighted fields before requesting a verification code."
      );
      return;
    }

    setLocalErrors({});
    setOtpErrorMessage(null);
    setOtpStatusMessage(null);

    startSendOtpTransition(async () => {
      const result = await requestRegisterOtpAction({
        name: name.trim(),
        email: email.trim(),
      });

      if (result.status === "error") {
        setOtpErrorMessage(result.message ?? "Could not send verification code.");
        if (result.errors) {
          setLocalErrors(result.errors);
        }
        return;
      }

      setOtpMeta(
        result.otp ?? {
          email: email.trim(),
          purpose: "registration",
          expires_in_minutes: 10,
        }
      );
      setOtpStatusMessage(result.message ?? "Verification code sent to your email.");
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

  const hasNonOtpServerErrors = Boolean(
    state.status === "error" &&
    state.errors &&
    (state.errors.name ||
      state.errors.email ||
      state.errors.password ||
      state.errors.password_confirmation)
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-3 flex items-center gap-2 text-xs font-medium">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 ${
              step === "details"
                ? "bg-accent-soft font-semibold text-accent"
                : "bg-surface-muted text-muted"
            }`}
          >
            1. Account details
          </span>
          <span className="text-muted">/</span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 ${
              step === "verify"
                ? "bg-accent-soft font-semibold text-accent"
                : "bg-surface-muted text-muted"
            }`}
          >
            2. Email verification
          </span>
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          {step === "details" ? "Create your account" : "Verify your email"}
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          {step === "details"
            ? "Get started with Kinetix to track your metrics and crush your fitness targets."
            : "Enter the 6-digit verification code we emailed you to activate your account."}
        </p>
      </div>

      {otpErrorMessage && (
        <Alert tone="error" title="Verification code error">
          {otpErrorMessage}
        </Alert>
      )}

      {step === "verify" && state.status === "error" && state.message && (
        <Alert tone="error" title="Registration failed">
          <p>{state.message}</p>
          {hasNonOtpServerErrors && (
            <button
              type="button"
              onClick={() => setStep("details")}
              className="mt-1.5 cursor-pointer text-xs font-semibold underline"
            >
              Go back and edit account details
            </button>
          )}
        </Alert>
      )}

      {step === "details" ? (
        <form onSubmit={handleRequestOtpSubmit} className="space-y-4">
          <div>
            <FieldLabel htmlFor="register-name">Full name</FieldLabel>
            <Input
              id="register-name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={255}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (localErrors.name) setLocalErrors((prev) => ({ ...prev, name: [] }));
              }}
              leadingIcon={<UserIcon className="h-4 w-4" aria-hidden="true" />}
              required
              placeholder="Alex Rivera"
              hasError={Boolean(mergedErrors.name?.length)}
            />
            <FieldError errors={mergedErrors.name} />
          </div>

          <div>
            <FieldLabel htmlFor="register-email">Email address</FieldLabel>
            <Input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              maxLength={255}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (localErrors.email) setLocalErrors((prev) => ({ ...prev, email: [] }));
              }}
              leadingIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
              required
              placeholder="alex@example.com"
              hasError={Boolean(mergedErrors.email?.length)}
            />
            <FieldHint>We will email a 6-digit verification code to this address.</FieldHint>
            <FieldError errors={mergedErrors.email} />
          </div>

          <div>
            <FieldLabel htmlFor="register-password">Password</FieldLabel>
            <Input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (localErrors.password) setLocalErrors((prev) => ({ ...prev, password: [] }));
              }}
              leadingIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
              required
              placeholder="Minimum 8 characters"
              hasError={Boolean(mergedErrors.password?.length)}
            />
            <FieldHint>Use at least 8 characters for strong account security.</FieldHint>
            <FieldError errors={mergedErrors.password} />
          </div>

          <div>
            <FieldLabel htmlFor="register-password-confirm">Confirm password</FieldLabel>
            <Input
              id="register-password-confirm"
              name="password_confirmation"
              type="password"
              autoComplete="new-password"
              minLength={8}
              value={passwordConfirmation}
              onChange={(event) => {
                setPasswordConfirmation(event.target.value);
                if (localErrors.password_confirmation) {
                  setLocalErrors((prev) => ({ ...prev, password_confirmation: [] }));
                }
              }}
              leadingIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
              required
              placeholder="Re-enter your password"
              hasError={Boolean(mergedErrors.password_confirmation?.length)}
            />
            <FieldError errors={mergedErrors.password_confirmation} />
          </div>

          <Button type="submit" loading={sendingOtp} className="w-full" size="lg">
            {sendingOtp ? "Sending verification code..." : "Send verification code"}
          </Button>
        </form>
      ) : (
        <div className="space-y-4">
          {otpStatusMessage && (
            <Alert tone="success" title="Verification code sent">
              {otpStatusMessage} Sent to{" "}
              <strong className="font-mono">{otpMeta?.email ?? email}</strong>. Code expires in{" "}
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
                setOtpErrorMessage(null);
              }}
              disabled={pending || sendingOtp}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1 font-semibold text-accent hover:text-accent-strong disabled:opacity-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Edit details
            </button>
          </div>

          <form action={action} className="space-y-4">
            <input type="hidden" name="name" value={name.trim()} />
            <input type="hidden" name="email" value={email.trim()} />
            <input type="hidden" name="password" value={password} />
            <input type="hidden" name="password_confirmation" value={passwordConfirmation} />

            <div>
              <FieldLabel htmlFor="register-otp">6-digit verification code</FieldLabel>
              <Input
                id="register-otp"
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
                Enter the 6-digit code sent to {otpMeta?.email ?? email}. Up to 5 verification
                attempts per code.
              </FieldHint>
              <FieldError errors={state.errors?.otp} />
            </div>

            <Button type="submit" loading={pending} className="w-full" size="lg">
              {pending ? "Verifying & creating account..." : "Verify & create account"}
            </Button>
          </form>

          <div className="flex items-center justify-between gap-2 pt-1 text-xs text-muted">
            <span>Didn&apos;t receive the email?</span>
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
        </div>
      )}

      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-accent hover:text-accent-strong">
          Sign in
        </Link>
      </p>
    </div>
  );
}
