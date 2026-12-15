import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
  return (
    <AuthShell>
      <div className="space-y-1.5">
        <h2 className="text-2xl font-bold tracking-tight text-fg">
          Create your account
        </h2>
        <p className="text-sm text-fg-muted">
          Set up your workspace in under a minute.
        </p>
      </div>

      <div className="mt-6">
        <RegisterForm />
      </div>

      <p className="mt-6 text-center text-xs text-fg-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-accent transition-colors hover:text-accent-hover hover:underline"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
