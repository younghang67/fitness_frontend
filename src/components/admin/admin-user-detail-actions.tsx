"use client";

import { useState, useTransition } from "react";
import { Trash2, UserCheck, UserX } from "lucide-react";
import {
  adminActivateUserAction,
  adminDeactivateUserAction,
  adminDeleteUserAction,
} from "@/actions/admin-users";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { ActionState, User } from "@/types/api";

export function AdminUserDetailActions({ user }: { user: User }) {
  const isActive = user.is_active !== false;
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [activateOpen, setActivateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [state, setState] = useState<ActionState | null>(null);
  const [pending, startTransition] = useTransition();

  const handleDeactivate = () => {
    startTransition(async () => {
      const result = await adminDeactivateUserAction(user.id);
      setState(result);
      setDeactivateOpen(false);
    });
  };

  const handleActivate = () => {
    startTransition(async () => {
      const result = await adminActivateUserAction(user.id);
      setState(result);
      setActivateOpen(false);
    });
  };

  const handleDelete = () => {
    startTransition(async () => {
      const result = await adminDeleteUserAction(user.id, true);
      if (result?.status === "error") {
        setState(result);
        setDeleteOpen(false);
      }
    });
  };

  return (
    <div className="space-y-3">
      {state?.status === "success" && state.message && (
        <Alert tone="success">{state.message}</Alert>
      )}
      {state?.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}

      <div className="flex flex-wrap items-center gap-2">
        {isActive ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-amber-700 hover:bg-amber-50 dark:text-amber-300 dark:hover:bg-amber-500/10"
            onClick={() => setDeactivateOpen(true)}
          >
            <UserX className="h-3.5 w-3.5" aria-hidden="true" />
            Deactivate account
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300 dark:hover:bg-emerald-500/10"
            onClick={() => setActivateOpen(true)}
          >
            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Reactivate account
          </Button>
        )}

        <Button type="button" variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          Delete user
        </Button>
      </div>

      <ConfirmDialog
        open={deactivateOpen}
        title={`Deactivate ${user.name}?`}
        description="This immediately revokes all active Sanctum tokens for this user and blocks sign-in and API access until reactivated."
        confirmLabel="Deactivate account"
        pending={pending}
        onConfirm={handleDeactivate}
        onClose={() => setDeactivateOpen(false)}
      />

      <ConfirmDialog
        open={activateOpen}
        title={`Reactivate ${user.name}?`}
        description="This clears the deactivation status so the user can sign in and access their fitness account again."
        confirmLabel="Reactivate account"
        pending={pending}
        onConfirm={handleActivate}
        onClose={() => setActivateOpen(false)}
      />

      <ConfirmDialog
        open={deleteOpen}
        title={`Delete ${user.name}?`}
        description="This revokes all Sanctum tokens for this user and permanently deletes their profile, goals, and weight training sets."
        confirmLabel="Delete user"
        pending={pending}
        onConfirm={handleDelete}
        onClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}
