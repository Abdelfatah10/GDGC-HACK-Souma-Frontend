"use client";

import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AuthButton, AuthField, AuthShell } from "@/components/auth/auth-shell";
import { useToast } from "@/components/ui/toast";
import { ApiError, authApi } from "@/lib/api";
import { resetPasswordSchema } from "@/lib/validators";

export function ResetPasswordForm({ initialToken }: { initialToken: string }) {
  const { toast } = useToast();
  const [token, setToken] = useState(initialToken);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      toast.error("Validation error", "Passwords do not match.");
      return;
    }

    const parsed = resetPasswordSchema.safeParse({
      token: token.trim(),
      password,
    });
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "Invalid reset details.";
      setError(msg);
      toast.error("Reset failed", msg);
      return;
    }

    setSubmitting(true);
    try {
      await authApi.resetPassword(parsed.data);
      setDone(true);
      toast.success(
        "Password updated",
        "You can now sign in with your new password.",
      );
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Unable to reset password. Check your token and try again.";
      setError(msg);
      toast.error("Reset failed", msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title={done ? "Password updated" : "Reset password"}
      description={
        done
          ? "Your password has been updated. You can now sign in with your new credentials."
          : "Choose a new password (at least 10 characters)."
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
          {!initialToken ? (
            <AuthField
              label="Reset token"
              type="text"
              name="token"
              placeholder="Paste the token from your email"
              required
              value={token}
              onChange={(event) => setToken(event.target.value)}
            />
          ) : null}

          <AuthField
            label="New password"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="At least 10 characters"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <AuthField
            label="Confirm new password"
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat your new password"
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            error={error ?? undefined}
          />

          <AuthButton className="mt-1" disabled={submitting}>
            <span>{submitting ? "Updating..." : "Update password"}</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </AuthButton>
        </form>
      )}
    </AuthShell>
  );
}
