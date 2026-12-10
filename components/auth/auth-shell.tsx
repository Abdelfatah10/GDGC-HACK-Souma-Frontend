"use client";

import { Command, Eye, EyeOff, ShoppingBag } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import {
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}

const AVATARS = [
  { initials: "AS", bg: "bg-amber-200 text-amber-950" },
  { initials: "MK", bg: "bg-emerald-200 text-emerald-950" },
  { initials: "JL", bg: "bg-sky-200 text-sky-950" },
];

const BG_BAGS = [
  "top-6 left-8 size-16 -rotate-12",
  "top-14 right-12 size-20 rotate-12",
  "top-1/3 left-4 size-14 rotate-6",
  "top-1/2 right-6 size-16 -rotate-12",
  "bottom-10 left-12 size-20 rotate-12",
  "bottom-8 right-14 size-14 -rotate-6",
  "top-6 left-1/3 size-12 rotate-12",
  "bottom-6 right-1/3 size-12 -rotate-12",
];

export function AuthShell({
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  const reduce = useReducedMotion() ?? false;

  return (
    <div className="marketplace-colors relative flex min-h-svh w-full items-center justify-center overflow-hidden bg-muted/40 p-4 text-foreground sm:p-8">
      {/* Decorative shopping bags in outer background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {BG_BAGS.map((posClass, idx) => (
          <ShoppingBag
            key={idx}
            strokeWidth={1.25}
            className={cn(
              "absolute text-foreground/[0.045] dark:text-foreground/[0.06]",
              posClass,
            )}
          />
        ))}
      </div>

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border bg-background shadow-xl lg:min-h-[640px] lg:grid-cols-2">
      {/* Left side: Marketplace editorial panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#11213e] via-[#1d355b] to-[#11213e] p-10 text-white lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.08)_0%,transparent_55%)]"
        />

        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-xl py-1 text-sm font-semibold text-white outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-white/40"
          >
            <img
              src="/souma-icon.svg"
              alt="Souma logo"
              className="size-8 rounded-xl object-cover ring-1 ring-white/20"
            />
            <span>Souma</span>
          </Link>
        </div>

        <div className="relative z-10 flex flex-1 items-center justify-center py-8">
          <Image
            src="/Sale.svg"
            alt="Sale offers illustration"
            width={367}
            height={252}
            priority
            className="h-auto w-full max-w-[340px] drop-shadow-2xl"
          />
        </div>

        <div className="relative z-10 mt-auto space-y-5">
          <h2 className="max-w-xs text-3xl font-semibold leading-tight tracking-tight text-white">
            Where stores &amp; deals come together.
          </h2>

          <div className="flex items-center gap-3">
            <div className="flex -space-x-2">
              {AVATARS.map((av) => (
                <span
                  key={av.initials}
                  className={cn(
                    "grid size-7 place-items-center rounded-full text-[10px] font-semibold ring-2 ring-[#11213e]",
                    av.bg,
                  )}
                >
                  {av.initials}
                </span>
              ))}
            </div>
            <p className="text-xs text-white/80">
              Join 40,000+ users on Souma
            </p>
          </div>
        </div>
      </aside>

      {/* Right side: Form */}
      <div className="flex flex-col bg-background">
        <header className="flex h-14 shrink-0 items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm font-semibold text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            <img
              src="/souma-icon.svg"
              alt="Souma logo"
              className="size-7 rounded-lg object-cover"
            />
            <span>Souma</span>
          </Link>
          <ThemeToggle className="ml-auto" />
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-10">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduce ? 0 : 0.24,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="w-full max-w-[360px]"
          >
            <div className="mb-6">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {title}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {description}
              </p>
            </div>

            {children}

            {footer ? (
              <div className="mt-5 text-center text-xs text-muted-foreground">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </main>
      </div>
      </div>
    </div>
  );
}

interface AuthFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  labelRight?: ReactNode;
}

export function AuthField({
  label,
  error,
  labelRight,
  type = "text",
  className,
  id,
  ...props
}: AuthFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const resolvedType = isPassword && showPassword ? "text" : type;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={inputId}
          className="text-xs font-medium text-foreground"
        >
          {label}
        </label>
        {labelRight}
      </div>

      <div className="relative">
        <input
          {...props}
          id={inputId}
          type={resolvedType}
          aria-invalid={Boolean(error) || undefined}
          className={cn(
            "flex h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors",
            "placeholder:text-muted-foreground focus-visible:border-foreground/50 focus-visible:ring-2 focus-visible:ring-ring",
            "disabled:cursor-not-allowed disabled:opacity-50",
            isPassword && "pr-10",
            error && "border-red-500 focus-visible:ring-red-500/30",
            className,
          )}
        />
        {isPassword ? (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-1 my-auto inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" className="size-4" />
            ) : (
              <Eye aria-hidden="true" className="size-4" />
            )}
          </button>
        ) : null}
      </div>

      {error ? <p className="text-xs text-red-500">{error}</p> : null}
    </div>
  );
}

interface AuthButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline";
}

export function AuthButton({
  variant = "primary",
  className,
  type = "submit",
  ...props
}: AuthButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={cn(
        "inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium outline-none transition-colors",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary"
          ? "bg-primary text-primary-foreground hover:opacity-90"
          : "border border-border bg-background text-foreground hover:bg-muted",
        className,
      )}
    />
  );
}

type GoogleButtonText = "continue_with" | "signin_with" | "signup_with";

interface GoogleCredentialResponse {
  credential?: string;
}

interface GoogleIdentityApi {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
      }) => void;
      renderButton: (
        parent: HTMLElement,
        options: {
          type: "standard";
          theme: "outline";
          size: "large";
          text: GoogleButtonText;
          shape: "rectangular";
          logo_alignment: "left";
          width: number;
        },
      ) => void;
    };
  };
}

declare global {
  interface Window {
    google?: GoogleIdentityApi;
  }
}

let configuredGoogleClientId: string | null = null;
let handleGoogleCredential: ((credential: string) => void) | null = null;
let handleGoogleError: ((message: string) => void) | null = null;

export function GoogleAuthButton({
  onCredential,
  onError,
  text = "continue_with",
  disabled = false,
}: {
  onCredential: (credential: string) => void;
  onError: (message: string) => void;
  text?: GoogleButtonText;
  disabled?: boolean;
}) {
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const buttonContainer = useRef<HTMLDivElement>(null);
  const handlers = useRef({ onCredential, onError });
  const [scriptReady, setScriptReady] = useState(false);
  const [scriptFailed, setScriptFailed] = useState(false);

  useEffect(() => {
    handlers.current = { onCredential, onError };
  }, [onCredential, onError]);

  useEffect(() => {
    handleGoogleCredential = (credential) =>
      handlers.current.onCredential(credential);
    handleGoogleError = (message) => handlers.current.onError(message);

    return () => {
      handleGoogleCredential = null;
      handleGoogleError = null;
    };
  }, []);

  useEffect(() => {
    const container = buttonContainer.current;
    if (!clientId || !scriptReady || !container || disabled) return;

    const google = window.google;
    if (!google) {
      handlers.current.onError("Google sign-in could not be loaded.");
      return;
    }

    if (configuredGoogleClientId !== clientId) {
      google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (!response.credential) {
            handleGoogleError?.("Google did not return a sign-in credential.");
            return;
          }
          handleGoogleCredential?.(response.credential);
        },
      });
      configuredGoogleClientId = clientId;
    }

    container.replaceChildren();
    google.accounts.id.renderButton(container, {
      type: "standard",
      theme: "outline",
      size: "large",
      text,
      shape: "rectangular",
      logo_alignment: "left",
      width: Math.min(Math.floor(container.getBoundingClientRect().width) || 360, 400),
    });

    return () => container.replaceChildren();
  }, [clientId, disabled, scriptReady, text]);

  if (!clientId) {
    return (
      <div className="flex flex-col gap-1.5">
        <AuthButton type="button" variant="outline" disabled>
          Google sign-in unavailable
        </AuthButton>
        <p role="status" className="text-center text-xs text-muted-foreground">
          Configure NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable Google sign-in.
        </p>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => {
          if (!window.google) {
            setScriptFailed(true);
            handlers.current.onError("Google sign-in could not be loaded.");
            return;
          }
          setScriptReady(true);
        }}
        onError={() => {
          setScriptFailed(true);
          handlers.current.onError("Google sign-in could not be loaded.");
        }}
      />
      {disabled || !scriptReady || scriptFailed ? (
        <AuthButton type="button" variant="outline" disabled>
          {scriptFailed
            ? "Google sign-in unavailable"
            : disabled
              ? "Signing in..."
              : "Loading Google sign-in..."}
        </AuthButton>
      ) : null}
      <div
        ref={buttonContainer}
        className={disabled || !scriptReady || scriptFailed ? "hidden" : "w-full"}
        aria-label="Continue with Google"
        aria-disabled={disabled || !scriptReady || scriptFailed}
      />
    </>
  );
}

export function AuthDivider({ label = "OR" }: { label?: string }) {
  return (
    <div className="relative flex items-center py-1">
      <div className="flex-1 border-border border-t" />
      <span className="px-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <div className="flex-1 border-border border-t" />
    </div>
  );
}
