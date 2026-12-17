import { Suspense } from "react";
import type { Metadata } from "next";
import { AccountForms } from "@/components/account/account-forms";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { getUser } from "@/lib/api/users";
import { requireAuth } from "@/lib/dal";

export const metadata: Metadata = {
  title: "Account Settings",
  description: "Manage your Kinetix account details, password, and active session.",
};

async function AccountContent() {
  const { token, user } = await requireAuth();
  // Fetch canonical user record via GET /api/v1/users/{user}
  const accountUser = await getUser(token, user.id);

  return <AccountForms user={accountUser} />;
}

export default function AccountPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
          Account &amp; Security
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Account Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Update your identity, rotate your password, or manage your session and data ownership.
        </p>
      </div>

      <Suspense fallback={<PageCardsSkeleton />}>
        <AccountContent />
      </Suspense>
    </div>
  );
}
