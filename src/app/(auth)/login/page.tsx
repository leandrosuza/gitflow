import { Suspense } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <AuthShell>
      <div className="space-y-1.5">
        <h2 className="text-2xl font-bold tracking-tight text-fg">
          Welcome back
        </h2>
        <p className="text-sm text-fg-muted">
          Sign in to your GitFlow workspace to continue.
        </p>
      </div>

      <div className="mt-6">
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>

      <p className="mt-6 text-center text-xs text-fg-muted">
        New to GitFlow?{" "}
        <Link
          href="/register"
          className="font-medium text-accent transition-colors hover:text-accent-hover hover:underline"
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
