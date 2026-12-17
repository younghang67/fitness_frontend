import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Register a new Kinetix fitness tracking account.",
};

export default function RegisterPage() {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-6 sm:p-8">
        <RegisterForm />
      </CardContent>
    </Card>
  );
}
