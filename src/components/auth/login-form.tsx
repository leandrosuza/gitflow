import { signIn } from "@/lib/actions/auth";
import { LoginSubmitButton } from "@/components/auth/login-submit-button";
import { FormField } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { SocialLogin } from "@/components/auth/social-login";
import { Text } from "@/components/ui/text";
import Link from "next/link";

export function LoginForm() {
  return (
    <form action={signIn} className="flex w-full flex-col gap-6">
      <FormField
        id="username"
        name="username"
        label="Username or email"
        type="text"
        autoComplete="username"
        placeholder="username"
        required
      />
      <PasswordInput
        id="password"
        name="password"
        label="Password"
        autoComplete="current-password"
        required
      />
      <div className="flex items-center justify-between">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            name="remember"
            className="h-4 w-4 rounded border-border bg-canvas-inset text-accent focus:ring-accent"
          />
          <Text variant="caption" className="text-fg-muted">
            Remember me
          </Text>
        </label>
        <Link
          href="/forgot-password"
          className="text-xs uppercase tracking-wider text-accent hover:underline transition-colors"
        >
          Forgot password?
        </Link>
      </div>
      <LoginSubmitButton />
      <SocialLogin />
    </form>
  );
}
