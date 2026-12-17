"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { Eye, Pencil, Plus, Target, Trash2, X } from "lucide-react";
import {
  adminCreateUserAction,
  adminDeleteUserAction,
  adminUpdateUserAction,
} from "@/actions/admin-users";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FieldError, FieldLabel, Input } from "@/components/ui/form-fields";
import { formatDate, formatNumber, getUserRoleMeta } from "@/lib/format";
import { INITIAL_ACTION_STATE } from "@/types/api";
import type { ActionState, User } from "@/types/api";

function CreateUserModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [state, action, pending] = useActionState(adminCreateUserAction, INITIAL_ACTION_STATE);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-create-user-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="admin-create-user-title" className="text-lg font-semibold text-foreground">
            Create User Account
          </h2>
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
          {state.status === "success" && state.message && (
            <Alert tone="success">{state.message}</Alert>
          )}
          {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}

          <form action={action} className="space-y-3.5">
            <div>
              <FieldLabel htmlFor="admin-create-name">Full name</FieldLabel>
              <Input
                id="admin-create-name"
                name="name"
                required
                maxLength={255}
                hasError={Boolean(state.errors?.name)}
              />
              <FieldError errors={state.errors?.name} />
            </div>
            <div>
              <FieldLabel htmlFor="admin-create-email">Email</FieldLabel>
              <Input
                id="admin-create-email"
                name="email"
                type="email"
                required
                maxLength={255}
                hasError={Boolean(state.errors?.email)}
              />
              <FieldError errors={state.errors?.email} />
            </div>
            <div>
              <FieldLabel htmlFor="admin-create-password">Password</FieldLabel>
              <Input
                id="admin-create-password"
                name="password"
                type="password"
                minLength={8}
                required
                hasError={Boolean(state.errors?.password)}
              />
              <FieldError errors={state.errors?.password} />
            </div>
            <div>
              <FieldLabel htmlFor="admin-create-password-confirm">Confirm password</FieldLabel>
              <Input
                id="admin-create-password-confirm"
                name="password_confirmation"
                type="password"
                minLength={8}
                required
                hasError={Boolean(state.errors?.password_confirmation)}
              />
              <FieldError errors={state.errors?.password_confirmation} />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
                Close
              </Button>
              <Button type="submit" loading={pending}>
                Create user
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function EditUserModal({ user, onClose }: { user: User; onClose: () => void }) {
  const boundAction = adminUpdateUserAction.bind(null, user.id);
  const [state, action, pending] = useActionState(boundAction, INITIAL_ACTION_STATE);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-edit-user-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="admin-edit-user-title" className="text-lg font-semibold text-foreground">
            Edit User #{user.id}
          </h2>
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
          {state.status === "success" && state.message && (
            <Alert tone="success">{state.message}</Alert>
          )}
          {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}

          <form action={action} className="space-y-3.5">
            <div>
              <FieldLabel htmlFor="admin-edit-name">Full name</FieldLabel>
              <Input
                id="admin-edit-name"
                name="name"
                defaultValue={user.name}
                required
                maxLength={255}
                hasError={Boolean(state.errors?.name)}
              />
              <FieldError errors={state.errors?.name} />
            </div>
            <div>
              <FieldLabel htmlFor="admin-edit-email">Email</FieldLabel>
              <Input
                id="admin-edit-email"
                name="email"
                type="email"
                defaultValue={user.email}
                required
                maxLength={255}
                hasError={Boolean(state.errors?.email)}
              />
              <FieldError errors={state.errors?.email} />
            </div>
            <div>
              <FieldLabel htmlFor="admin-edit-password">New password (optional)</FieldLabel>
              <Input
                id="admin-edit-password"
                name="password"
                type="password"
                minLength={8}
                placeholder="Leave blank to keep existing"
                hasError={Boolean(state.errors?.password)}
              />
              <FieldError errors={state.errors?.password} />
            </div>
            <div>
              <FieldLabel htmlFor="admin-edit-password-confirm">Confirm new password</FieldLabel>
              <Input
                id="admin-edit-password-confirm"
                name="password_confirmation"
                type="password"
                minLength={8}
                placeholder="Required if changing password"
                hasError={Boolean(state.errors?.password_confirmation)}
              />
              <FieldError errors={state.errors?.password_confirmation} />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <Button type="button" variant="outline" onClick={onClose} disabled={pending}>
                Close
              </Button>
              <Button type="submit" loading={pending}>
                Save changes
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export function AdminUsersPanel({
  users,
  currentUserId,
}: {
  users: User[];
  currentUserId: number;
}) {
  const [createOpen, setCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [deleteState, setDeleteState] = useState<ActionState | null>(null);
  const [deletePending, startDeleteTransition] = useTransition();

  const handleDelete = () => {
    if (!deletingUser) return;
    startDeleteTransition(async () => {
      const result = await adminDeleteUserAction(deletingUser.id);
      setDeleteState(result);
      setDeletingUser(null);
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Manage user accounts returned by <code className="font-mono text-xs">/api/v1/users</code>.
        </p>
        <Button type="button" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add user
        </Button>
      </div>

      {deleteState?.status === "success" && deleteState.message && (
        <Alert tone="success">{deleteState.message}</Alert>
      )}
      {deleteState?.status === "error" && deleteState.message && (
        <Alert tone="error">{deleteState.message}</Alert>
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
                    <th className="px-5 py-3.5 font-semibold">Fitness Profile</th>
                    <th className="px-5 py-3.5 font-semibold">Goals</th>
                    <th className="px-5 py-3.5 font-semibold">Created</th>
                    <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((user) => {
                    const roleMeta = getUserRoleMeta(user.role);
                    const goalsCount = user.goals_count ?? user.goals?.length ?? 0;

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
                            {user.id === currentUserId && <Badge tone="emerald">You</Badge>}
                          </div>
                          <p className="text-xs text-muted">
                            #{user.id} · {user.email}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <Badge tone={roleMeta.tone}>{roleMeta.label}</Badge>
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
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingUser(user)}
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={user.id === currentUserId}
                              title={
                                user.id === currentUserId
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

      <CreateUserModal open={createOpen} onClose={() => setCreateOpen(false)} />
      {editingUser && <EditUserModal user={editingUser} onClose={() => setEditingUser(null)} />}
      <ConfirmDialog
        open={Boolean(deletingUser)}
        title={`Delete ${deletingUser?.name ?? "user"}?`}
        description="This revokes all Sanctum tokens for this user and cascades deletion of their profile and goals."
        confirmLabel="Delete user"
        pending={deletePending}
        onConfirm={handleDelete}
        onClose={() => setDeletingUser(null)}
      />
    </div>
  );
}
