"use client";

import { ArrowLeft, ArrowRight, MailCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AuthButton, AuthField, AuthShell } from "@/components/auth/auth-shell";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
  };

  return (
    <AuthShell
      title={sent ? "Check your inbox" : "Forgot password"}
      description={
        sent
          ? `We sent a password reset link to ${email}.`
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
              you&apos;ll receive an email with instructions shortly.
            </div>
          </div>

          <Link href="/reset-password">
            <AuthButton type="button">
              <span>Continue to reset password</span>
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
            placeholder="ava@solace.app"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <AuthButton className="mt-1">
            <span>Send reset link</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </AuthButton>
        </form>
      )}
    </AuthShell>
  );
}
