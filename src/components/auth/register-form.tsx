"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerAction } from "@/actions/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldError, FieldHint, FieldLabel, Input } from "@/components/ui/form-fields";
import { INITIAL_ACTION_STATE } from "@/types/api";

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, INITIAL_ACTION_STATE);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">
          Create your account
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          Get started with Kinetix to track your metrics and crush your fitness targets.
        </p>
      </div>

      {state.status === "error" && state.message && (
        <Alert tone="error" title="Registration failed">
          {state.message}
        </Alert>
      )}

      <form action={action} className="space-y-4">
        <div>
          <FieldLabel htmlFor="register-name">Full name</FieldLabel>
          <Input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={255}
            required
            placeholder="Alex Rivera"
            hasError={Boolean(state.errors?.name)}
          />
          <FieldError errors={state.errors?.name} />
        </div>

        <div>
          <FieldLabel htmlFor="register-email">Email address</FieldLabel>
          <Input
            id="register-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={255}
            required
            placeholder="alex@example.com"
            hasError={Boolean(state.errors?.email)}
          />
          <FieldError errors={state.errors?.email} />
        </div>

        <div>
          <FieldLabel htmlFor="register-password">Password</FieldLabel>
          <Input
            id="register-password"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            placeholder="Minimum 8 characters"
            hasError={Boolean(state.errors?.password)}
          />
          <FieldHint>Use at least 8 characters for strong account security.</FieldHint>
          <FieldError errors={state.errors?.password} />
        </div>

        <div>
          <FieldLabel htmlFor="register-password-confirm">Confirm password</FieldLabel>
          <Input
            id="register-password-confirm"
            name="password_confirmation"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            placeholder="Re-enter your password"
            hasError={Boolean(state.errors?.password_confirmation)}
          />
          <FieldError errors={state.errors?.password_confirmation} />
        </div>

        <Button type="submit" loading={pending} className="w-full" size="lg">
          {pending ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
