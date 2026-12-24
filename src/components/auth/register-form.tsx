"use client";

import { useState } from "react";
import { signUp } from "@/lib/actions/auth";
import { AuthSubmitButton } from "@/components/auth/auth-submit-button";
import { FormField } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { PasswordStrength } from "@/components/auth/password-strength";
import { SocialLogin } from "@/components/auth/social-login";

export function RegisterForm() {
  const [password, setPassword] = useState("");
  const [showTermsInfo, setShowTermsInfo] = useState(false);

  return (
    <form action={signUp} className="flex w-full flex-col gap-5">
      <FormField
        id="name"
        name="name"
        label="Full name"
        type="text"
        autoComplete="name"
        placeholder="Ada Lovelace"
        required
      />

      <FormField
        id="email"
        name="email"
        label="Work or personal email"
        type="email"
        autoComplete="email"
        placeholder="ada@analyticalengine.dev"
        required
      />

      <div className="space-y-3">
        <PasswordInput
          id="password"
          name="password"
          label="Password"
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <PasswordStrength password={password} />
      </div>

      <div className="space-y-2.5">
        <label className="flex items-start gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            name="terms"
            required
            className="mt-0.5 h-4 w-4 rounded-none border-border bg-canvas-inset accent-accent-emphasis cursor-pointer"
          />
          <span className="text-xs leading-relaxed text-fg-muted">
            I agree to the{" "}
            <button
              type="button"
              onClick={() => setShowTermsInfo((prev) => !prev)}
              aria-expanded={showTermsInfo}
              className="font-medium text-accent transition-colors hover:text-accent-hover hover:underline cursor-pointer"
            >
              Terms &amp; Privacy Notice
            </button>
            .
          </span>
        </label>

        {showTermsInfo && (
          <p className="rounded-none bg-bg-muted px-3.5 py-2.5 text-xs leading-relaxed text-fg-muted">
            Your workspace session is stored locally in an HTTP-only cookie for
            authentication state only. No third-party tracking or external data
            sharing is performed.
          </p>
        )}
      </div>

      <AuthSubmitButton
        idleLabel="Create account"
        pendingLabel="Creating account…"
      />

      <SocialLogin />
    </form>
  );
}
