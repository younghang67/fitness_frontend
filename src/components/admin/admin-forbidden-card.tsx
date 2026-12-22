import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function AdminForbiddenCard({
  userEmail,
  resourceLabel = "administrator views",
}: {
  userEmail: string;
  resourceLabel?: string;
}) {
  return (
    <Card>
      <CardContent className="py-12 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          <ShieldAlert className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold tracking-tight text-foreground">
          Admin Access Required (403)
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
          Your account ({userEmail}) does not have administrator privileges to access{" "}
          {resourceLabel}.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/dashboard" className={buttonClasses({ variant: "primary" })}>
            Return to Dashboard
          </Link>
          <Link href="/account" className={buttonClasses({ variant: "outline" })}>
            My Account
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
