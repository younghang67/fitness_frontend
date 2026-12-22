"use client";

import { useActionState, useState } from "react";
import { KeyRound, LogOut, Trash2, User as UserIcon } from "lucide-react";
import {
  deleteOwnAccountAction,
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
import { INITIAL_ACTION_STATE } from "@/types/api";
import type { User } from "@/types/api";

export function AccountForms({ user }: { user: User }) {
  const [identityState, identityAction, identityPending] = useActionState(
    updateAccountIdentityAction,
    INITIAL_ACTION_STATE
  );
  const [passwordState, passwordAction, passwordPending] = useActionState(
    updateAccountPasswordAction,
    INITIAL_ACTION_STATE
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    deleteOwnAccountAction,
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
              deletion of your fitness profile, goals, and weight training sets.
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
