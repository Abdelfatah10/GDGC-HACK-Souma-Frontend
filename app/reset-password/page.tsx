"use client";

import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AuthButton, AuthField, AuthShell } from "@/components/auth/auth-shell";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError(null);
    setDone(true);
  };

  return (
    <AuthShell
      title={done ? "Password updated" : "Reset password"}
      description={
        done
          ? "Your password has been updated. You can now sign in with your new credentials."
          : "Choose a strong new password for your account."
      }
      footer={
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          <span>Back to sign in</span>
        </Link>
      }
    >
      {done ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/50 p-4 text-sm font-medium text-foreground">
            <CheckCircle2
              aria-hidden="true"
              className="size-4 shrink-0 text-emerald-500"
            />
            <span>Your password has been reset.</span>
          </div>
          <Link href="/login">
            <AuthButton type="button">
              <span>Sign in</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </AuthButton>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <AuthField
            label="New password"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <AuthField
            label="Confirm new password"
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat your new password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={error ?? undefined}
          />

          <AuthButton className="mt-1">
            <span>Update password</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </AuthButton>
        </form>
      )}
    </AuthShell>
  );
}
