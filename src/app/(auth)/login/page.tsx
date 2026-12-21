import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Kinetix fitness tracking account.",
};

async function LoginContent({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const params = await searchParams;
  const nextPath = typeof params.next === "string" ? params.next : undefined;
  const reason =
    params.reason === "expired" || params.reason === "deactivated" ? params.reason : undefined;

  return <LoginForm nextPath={nextPath} reason={reason} />;
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-6 sm:p-8">
        <Suspense
          fallback={
            <div className="space-y-4">
              <Skeleton className="h-7 w-40" />
              <Skeleton className="h-4 w-64" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          }
        >
          <LoginContent searchParams={props.searchParams} />
        </Suspense>
      </CardContent>
    </Card>
  );
}
