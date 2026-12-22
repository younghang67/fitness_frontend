"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Lock, Mail } from "lucide-react";
import { loginAction } from "@/actions/auth";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { FieldError, FieldLabel, Input } from "@/components/ui/form-fields";
import { INITIAL_ACTION_STATE } from "@/types/api";

export function LoginForm({
  nextPath,
  reason,
}: {
  nextPath?: string;
  reason?: "expired" | "deactivated";
}) {
  const [state, action, pending] = useActionState(loginAction, INITIAL_ACTION_STATE);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-foreground">Welcome back</h2>
        <p className="mt-1.5 text-sm text-muted">
          Sign in to access your fitness metrics, goals, and account settings.
        </p>
      </div>

      {reason === "expired" && state.status === "idle" && (
        <Alert tone="warning" title="Session expired">
          Your authentication token is no longer valid. Please sign in again to continue.
        </Alert>
      )}

      {reason === "deactivated" && state.status === "idle" && (
        <Alert tone="error" title="Account deactivated">
          Your account has been deactivated by an administrator and all active sessions were
          revoked. Contact an administrator if you need access restored.
        </Alert>
      )}

      {state.status === "error" && state.message && (
        <Alert tone="error" title="Sign in failed">
          {state.message}
        </Alert>
      )}

      <form action={action} className="space-y-4">
        {nextPath && <input type="hidden" name="next" value={nextPath} />}

        <div>
          <FieldLabel htmlFor="login-email">Email address</FieldLabel>
          <Input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            leadingIcon={<Mail className="h-4 w-4" aria-hidden="true" />}
            required
            placeholder="alex@example.com"
            hasError={Boolean(state.errors?.email)}
          />
          <FieldError errors={state.errors?.email} />
        </div>

        <div>
          <FieldLabel htmlFor="login-password">Password</FieldLabel>
          <Input
            id="login-password"
            name="password"
            type="password"
            autoComplete="current-password"
            leadingIcon={<Lock className="h-4 w-4" aria-hidden="true" />}
            required
            placeholder="Enter your password"
            hasError={Boolean(state.errors?.password)}
          />
          <FieldError errors={state.errors?.password} />
        </div>

        <Button type="submit" loading={pending} className="w-full" size="lg">
          {pending ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="text-center text-sm text-muted">
        New to Kinetix?{" "}
        <Link
          href="/register"
          className="font-medium text-foreground underline-offset-4 hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
