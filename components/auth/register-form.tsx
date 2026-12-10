"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AuthButton,
  AuthDivider,
  AuthField,
  AuthShell,
  GoogleAuthButton,
} from "@/components/auth/auth-shell";
import { useAuth } from "@/components/auth/auth-provider";
import { useToast } from "@/components/ui/toast";
import { ApiError, authApi } from "@/lib/api";
import { registerSchema } from "@/lib/validators";

type RegistrationRole = "USER" | "MERCHANT";

export function RegisterForm({
  accountType,
}: {
  accountType: RegistrationRole;
}) {
  const router = useRouter();
  const { setUser } = useAuth();
  const { toast } = useToast();
  const isMerchant = accountType === "MERCHANT";
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessType, setBusinessType] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleSignUp = async (credential: string) => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await authApi.loginWithGoogle({ credential });
      const user = res.data.user;
      setUser(user);
      toast.success("Welcome to Souma", `Signed in as ${user.fullName}`);

      if (user.role === "ADMIN") {
        router.push("/admin");
      } else if (user.role === "MERCHANT") {
        router.push("/dashboard");
      } else {
        router.push("/user");
      }
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Unable to sign up with Google. Try again.";
      setError(message);
      toast.error("Google sign-up failed", message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleError = (message: string) => {
    setError(message);
    toast.error("Google sign-up failed", message);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      toast.error("Validation error", "Passwords do not match.");
      return;
    }

    const parsed = registerSchema.safeParse({
      fullName,
      email: email.trim() || undefined,
      password,
      role: accountType,
      ...(isMerchant
        ? {
            merchantProfile: {
              businessName,
              businessType: businessType.trim() || undefined,
            },
          }
        : {}),
    });

    if (!parsed.success) {
      const message =
        parsed.error.issues[0]?.message ?? "Invalid registration details.";
      setError(message);
      toast.error("Registration failed", message);
      return;
    }

    setSubmitting(true);
    try {
      await authApi.register(parsed.data);
      toast.success(
        isMerchant ? "Merchant account created" : "Account created",
        isMerchant
          ? "Verify your email to continue. Your business profile will be reviewed."
          : "Check your email to verify your account.",
      );
      router.push(
        `/verify-email?email=${encodeURIComponent(parsed.data.email ?? "")}`,
      );
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Unable to create account. Try again.";
      setError(message);
      toast.error("Registration failed", message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title={isMerchant ? "Create a merchant account" : "Create a user account"}
      description={
        isMerchant
          ? "Register your business to sell on Souma."
          : "Join Souma Marketplace in a few seconds."
      }
      footer={
        <>
          {isMerchant ? "Shopping on Souma? " : "Selling on Souma? "}
          <Link
            href={isMerchant ? "/register/user" : "/register/merchant"}
            className="font-semibold text-foreground underline-offset-4 hover:underline"
          >
            {isMerchant ? "Create a user account" : "Register as a merchant"}
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-3.5">
        {!isMerchant ? (
          <>
            <GoogleAuthButton
              onCredential={handleGoogleSignUp}
              onError={handleGoogleError}
              text="signup_with"
              disabled={submitting}
            />
            <AuthDivider />
          </>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <AuthField
            label="Full name"
            type="text"
            name="fullName"
            autoComplete="name"
            placeholder="Ava Stone"
            required
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />

          <AuthField
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="ava@souma.app"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          {isMerchant ? (
            <>
              <AuthField
                label="Business name"
                type="text"
                name="businessName"
                autoComplete="organization"
                placeholder="Your store or company"
                required
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
              />
              <AuthField
                label="Business type (optional)"
                type="text"
                name="businessType"
                placeholder="Retail, food, services..."
                value={businessType}
                onChange={(event) => setBusinessType(event.target.value)}
              />
            </>
          ) : null}

          <AuthField
            label="Password"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="10+ characters"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <AuthField
            label="Confirm password"
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            placeholder="Repeat your password"
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />

          {error ? <p className="text-xs text-red-500">{error}</p> : null}

          <AuthButton className="mt-1" disabled={submitting}>
            <span>
              {submitting
                ? "Creating account..."
                : isMerchant
                  ? "Create merchant account"
                  : "Create account"}
            </span>
          </AuthButton>
        </form>
      </div>
    </AuthShell>
  );
}
