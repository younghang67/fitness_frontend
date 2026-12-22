import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Register a new Kinetix fitness tracking account.",
};

export default function RegisterPage() {
  return (
    <div>
      <div>
        <RegisterForm />
      </div>
    </div>
  );
}
