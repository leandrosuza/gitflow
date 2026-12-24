"use client";

import { useState } from "react";
import { signIn } from "@/lib/actions/auth";
import { AuthSubmitButton } from "@/components/auth/auth-submit-button";
import { FormField } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { SocialLogin } from "@/components/auth/social-login";
import { Octicon } from "@/components/ui/octicon";

export function LoginForm() {
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoverySent, setRecoverySent] = useState(false);

  if (recoveryMode) {
    return (
      <div className="flex flex-col gap-5">
        {recoverySent ? (
          <div className="space-y-4 rounded-none bg-bg-muted p-4">
            <div className="flex items-start gap-3">
              <Octicon
                name="check"
                className="mt-0.5 h-4 w-4 shrink-0 text-success-fg"
              />
              <div className="space-y-1">
                <p className="text-sm font-medium text-fg">
                  Reset instructions sent
                </p>
                <p className="text-xs leading-relaxed text-fg-muted">
                  If an account matches{" "}
                  <span className="font-medium text-fg">{recoveryEmail}</span>,
                  you will receive a recovery link shortly.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setRecoveryMode(false);
                setRecoverySent(false);
                setRecoveryEmail("");
              }}
              className="inline-flex h-10 w-full items-center justify-center rounded-none bg-accent-emphasis px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent cursor-pointer"
            >
              Return to sign in
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (recoveryEmail.trim()) setRecoverySent(true);
            }}
            className="flex flex-col gap-4"
          >
            <p className="text-xs leading-relaxed text-fg-muted">
              Enter your workspace email address and we will send instructions
              to reset your password.
            </p>
            <FormField
              id="recovery-email"
              name="recoveryEmail"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              required
              value={recoveryEmail}
              onChange={(e) => setRecoveryEmail(e.target.value)}
            />
            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setRecoveryMode(false)}
                className="inline-flex h-11 flex-1 items-center justify-center rounded-none border border-border bg-bg px-4 text-sm font-medium text-fg transition-colors duration-150 hover:bg-panel-hover cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex h-11 flex-1 items-center justify-center rounded-none bg-accent-emphasis px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent cursor-pointer"
              >
                Send reset link
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  return (
    <form action={signIn} className="flex w-full flex-col gap-5">
      <FormField
        id="username"
        name="username"
        label="Username or email"
        type="text"
        autoComplete="username"
        placeholder="octocat@github.com"
        required
      />

      <PasswordInput
        id="password"
        name="password"
        label="Password"
        autoComplete="current-password"
        required
        labelRight={
          <button
            type="button"
            onClick={() => setRecoveryMode(true)}
            className="text-xs font-medium text-accent transition-colors duration-150 hover:text-accent-hover hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-none"
          >
            Forgot password?
          </button>
        }
      />

      <label className="flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          name="remember"
          className="h-4 w-4 rounded-none border-border bg-canvas-inset accent-accent-emphasis cursor-pointer"
        />
        <span className="text-xs text-fg-muted">
          Keep me signed in for 7 days
        </span>
      </label>

      <AuthSubmitButton idleLabel="Sign in" pendingLabel="Signing in…" />

      <SocialLogin />
    </form>
  );
}
