"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import {
  AuthButton,
  AuthDivider,
  AuthField,
  AuthShell,
  GoogleAuthButton,
} from "@/components/auth/auth-shell";
import { useToast } from "@/components/ui/toast";
import { ApiError, authApi } from "@/lib/api";
import { loginSchema } from "@/lib/validators";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const { toast } = useToast();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSignIn = async (credential: string) => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await authApi.loginWithGoogle({ credential });
      const user = res.data.user;
      setUser(user);
      toast.success("Welcome back", `Signed in as ${user.fullName}`);

      if (user.role === "ADMIN") {
        router.push("/admin");
      } else if (user.role === "MERCHANT") {
        router.push("/dashboard");
      } else {
        router.push("/user");
      }
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Unable to sign in with Google. Try again.";
      setError(msg);
      toast.error("Google sign-in failed", msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleError = (message: string) => {
    setError(message);
    toast.error("Google sign-in failed", message);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ identifier, password });
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? "Invalid login credentials.";
      setError(msg);
      toast.error("Sign in failed", msg);
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.login(parsed.data);
      const user = res.data.user;
      setUser(user);
      toast.success("Welcome back", `Signed in as ${user.fullName}`);

      if (user.role === "ADMIN") {
        router.push("/admin");
      } else if (user.role === "MERCHANT") {
        router.push("/dashboard");
      } else {
        router.push("/user");
      }
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : "Unable to sign in. Try again.";
      setError(msg);
      toast.error("Sign in failed", msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to your Souma workspace."
      footer={
        <>
          No account?{" "}
          <Link
            href="/register"
            className="font-semibold text-foreground underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <GoogleAuthButton
          onCredential={handleGoogleSignIn}
          onError={handleGoogleError}
          text="signin_with"
          disabled={submitting}
        />

        <AuthDivider />

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <AuthField
            label="Email"
            type="text"
            name="identifier"
            autoComplete="username"
            placeholder="you@souma.app"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
          />

          <AuthField
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            placeholder="••••••••••"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            labelRight={
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
              >
                Forgot?
              </Link>
            }
          />

          {error ? <p className="text-xs text-red-500">{error}</p> : null}

          <AuthButton className="mt-1" disabled={submitting}>
            <span>{submitting ? "Signing in..." : "Sign in"}</span>
          </AuthButton>
        </form>
      </div>
    </AuthShell>
  );
}
