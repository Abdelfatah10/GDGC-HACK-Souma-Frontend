"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AuthButton, AuthField, AuthShell } from "@/components/auth/auth-shell";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "your email";
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (code.trim().length < 6) {
      setError("Enter the 6-digit verification code.");
      return;
    }
    setError(null);
    setVerified(true);
  };

  return (
    <AuthShell
      title={verified ? "Email verified" : "Verify your email"}
      description={
        verified
          ? "Your email address is confirmed and your account is ready."
          : `We sent a 6-digit verification code to ${email}.`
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
      {verified ? (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-muted/50 p-4 text-sm font-medium text-foreground">
            <CheckCircle2
              aria-hidden="true"
              className="size-4 shrink-0 text-emerald-500"
            />
            <span>Verification complete.</span>
          </div>
          <Link href="/dashboard">
            <AuthButton type="button">
              <span>Continue to workspace</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </AuthButton>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/50 p-3.5 text-xs text-muted-foreground">
            <Mail aria-hidden="true" className="size-4 shrink-0 text-foreground" />
            <span>
              Check your spam folder if you don&apos;t see the message within a
              minute.
            </span>
          </div>

          <AuthField
            label="Verification code"
            type="text"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="123456"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            error={error ?? undefined}
            className="text-center font-mono text-base tracking-[0.35em]"
          />

          <AuthButton className="mt-1">
            <span>Verify email</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </AuthButton>

          <AuthButton
            type="button"
            variant="outline"
            disabled={cooldown > 0}
            onClick={() => setCooldown(60)}
          >
            {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
          </AuthButton>
        </form>
      )}
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailContent />
    </Suspense>
  );
}
