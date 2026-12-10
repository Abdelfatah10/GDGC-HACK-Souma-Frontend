"use client";

import { ArrowRight, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AuthButton, AuthField, AuthShell } from "@/components/auth/auth-shell";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to your account to continue to your workspace."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      {submitted ? (
        <div className="flex flex-col items-start gap-4 rounded-xl border border-border bg-muted/50 p-4">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <CheckCircle2 aria-hidden="true" className="size-4 text-emerald-500" />
            <span>Signed in as {email}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Connect your authentication provider to complete the session.
          </p>
          <div className="flex w-full gap-2">
            <Link href="/dashboard" className="w-full">
              <AuthButton type="button">
                <span>Go to workspace</span>
                <ArrowRight aria-hidden="true" className="size-4" />
              </AuthButton>
            </Link>
          </div>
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

          <AuthField
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            labelRight={
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                Forgot password?
              </Link>
            }
          />

          <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="size-4 rounded border-border accent-foreground"
            />
            <span>Remember this device for 30 days</span>
          </label>

          <AuthButton className="mt-1">
            <span>Sign in</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </AuthButton>
        </form>
      )}
    </AuthShell>
  );
}
