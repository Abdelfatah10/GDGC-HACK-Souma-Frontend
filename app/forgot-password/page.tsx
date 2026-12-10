"use client";

import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AuthButton, AuthField, AuthShell } from "@/components/auth/auth-shell";
import { useToast } from "@/components/ui/toast";
import { ApiError, authApi } from "@/lib/api";
import { emailSchema } from "@/lib/validators";

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsed = emailSchema.safeParse({ email });
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "Enter a valid email address.";
      setError(msg);
      toast.error("Invalid email", msg);
      return;
    }

    setSubmitting(true);
    try {
      await authApi.forgotPassword(parsed.data);
      setSent(true);
      toast.success("Reset link sent", `Check ${parsed.data.email} for instructions.`);
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Unable to send reset link. Try again.";
      setError(msg);
      toast.error("Request failed", msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title={sent ? "Check your inbox" : "Forgot password"}
      description={
        sent
          ? `We sent password reset instructions to ${email}.`
          : "Enter your email address and we will send you a link to reset your password."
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
      {sent ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/50 p-4">
            <MailCheck
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-foreground"
            />
            <div className="text-xs leading-5 text-muted-foreground">
              If an account exists for{" "}
              <span className="font-medium text-foreground">{email}</span>,
              you&apos;ll receive an email with a reset link shortly.
            </div>
          </div>

          <Link href="/reset-password">
            <AuthButton type="button">
              <span>Have a reset token? Reset password</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </AuthButton>
          </Link>

          <AuthButton
            type="button"
            variant="outline"
            onClick={() => setSent(false)}
          >
            Try another email
          </AuthButton>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <AuthField
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="ava@souma.app"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={error ?? undefined}
          />

          <AuthButton className="mt-1" disabled={submitting}>
            <span>{submitting ? "Sending..." : "Send reset link"}</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </AuthButton>
        </form>
      )}
    </AuthShell>
  );
}
