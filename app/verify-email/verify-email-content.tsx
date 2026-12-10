"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Mail } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AuthButton, AuthField, AuthShell } from "@/components/auth/auth-shell";
import { useToast } from "@/components/ui/toast";
import { ApiError, authApi } from "@/lib/api";
import { actionTokenSchema, emailSchema } from "@/lib/validators";

export function VerifyEmailContent({
  initialEmail,
  initialToken,
  autoVerifyOnly = false,
}: {
  initialEmail: string;
  initialToken: string;
  autoVerifyOnly?: boolean;
}) {
  const { toast } = useToast();
  const [email, setEmail] = useState(initialEmail);
  const [token, setToken] = useState(initialToken);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [verified, setVerified] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const automaticVerification = useRef<{
    token: string;
    request: ReturnType<typeof authApi.verifyEmail>;
  } | null>(null);
  const parsedInitialToken = actionTokenSchema.safeParse({ token: initialToken });
  const initialTokenError =
    initialToken && !parsedInitialToken.success
      ? parsedInitialToken.error.issues[0]?.message ?? "Invalid verification token."
      : null;
  const verificationError = error ?? initialTokenError;

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((current) => current - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (!initialToken) return;

    const parsed = actionTokenSchema.safeParse({ token: initialToken });
    if (!parsed.success) return;

    if (automaticVerification.current?.token !== initialToken) {
      automaticVerification.current = {
        token: initialToken,
        request: authApi.verifyEmail(parsed.data),
      };
    }

    let cancelled = false;
    automaticVerification.current.request
      .then(() => {
        if (!cancelled) {
          setVerified(true);
          toast.success("Email verified", "Your account is now ready.");
        }
      })
      .catch((err) => {
        if (!cancelled) {
          const message =
            err instanceof ApiError
              ? err.message
              : "Verification link is invalid or expired.";
          setError(message);
          toast.error("Verification failed", message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [initialToken, toast]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const parsed = actionTokenSchema.safeParse({ token: token.trim() });
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Enter a valid verification token.";
      setError(message);
      toast.error("Invalid token", message);
      return;
    }

    setSubmitting(true);
    try {
      await authApi.verifyEmail(parsed.data);
      setVerified(true);
      toast.success("Email verified", "Your account is now ready.");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Verification failed. Check your token and try again.";
      setError(message);
      toast.error("Verification failed", message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    setNotice(null);

    const parsed = emailSchema.safeParse({ email });
    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Enter your email address to resend.";
      setError(message);
      toast.error("Invalid email", message);
      return;
    }

    try {
      await authApi.resendVerification(parsed.data);
      setCooldown(60);
      setNotice("Verification email sent. Check your inbox.");
      toast.success("Email sent", "Check your inbox for the verification link.");
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Unable to resend verification email.";
      setError(message);
      toast.error("Resend failed", message);
    }
  };

  return (
    <AuthShell
      title={
        verified
          ? "Email verified"
          : autoVerifyOnly && verificationError
            ? "Email verification failed"
            : "Verify your email"
      }
      description={
        verified
          ? "Your email address is confirmed and your account is ready."
          : autoVerifyOnly
            ? verificationError
              ? "This verification link could not be used."
              : "Checking your verification link..."
            : `We sent a verification link to ${email || "your email"}.`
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
          <Link href="/login">
            <AuthButton type="button">
              <span>Continue to sign in</span>
              <ArrowRight aria-hidden="true" className="size-4" />
            </AuthButton>
          </Link>
        </div>
      ) : autoVerifyOnly ? (
        <div
          role={verificationError ? "alert" : "status"}
          className={
            verificationError
              ? "rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-600 dark:text-red-400"
              : "flex items-center gap-3 rounded-xl border border-border bg-muted/50 p-4 text-sm text-muted-foreground"
          }
        >
          {verificationError ? (
            <span>{verificationError}</span>
          ) : (
            <>
              <Mail
                aria-hidden="true"
                className="size-4 shrink-0 text-foreground"
              />
              <span>Verifying your email address...</span>
            </>
          )}
        </div>
      ) : initialToken && !error && !initialTokenError ? (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-border bg-muted/50 p-4 text-sm text-muted-foreground"
        >
          <Mail aria-hidden="true" className="size-4 shrink-0 text-foreground" />
          <span>Verifying your email address...</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/50 p-3.5 text-xs text-muted-foreground">
            <Mail aria-hidden="true" className="size-4 shrink-0 text-foreground" />
            <span>
              Click the link in your email or paste the verification token below.
            </span>
          </div>

          {!initialEmail ? (
            <AuthField
              label="Email"
              type="email"
              name="email"
              placeholder="ava@souma.app"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          ) : null}

          {!initialToken || error || initialTokenError ? (
            <AuthField
              label="Verification token"
              type="text"
              name="token"
              placeholder="Paste verification token"
              required
              value={token}
              onChange={(event) => setToken(event.target.value)}
              error={verificationError ?? undefined}
            />
          ) : null}

          {notice ? (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">
              {notice}
            </p>
          ) : null}

          <AuthButton className="mt-1" disabled={submitting}>
            <span>{submitting ? "Verifying..." : "Verify email"}</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </AuthButton>

          <AuthButton
            type="button"
            variant="outline"
            disabled={cooldown > 0}
            onClick={handleResend}
          >
            {cooldown > 0 ? `Resend email in ${cooldown}s` : "Resend verification"}
          </AuthButton>
        </form>
      )}
    </AuthShell>
  );
}
