"use client";

import { Command, Eye, EyeOff, ShieldCheck, Sparkles, Zap } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import {
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  useId,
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

const HIGHLIGHTS = [
  {
    icon: Zap,
    title: "Fast workspace switching",
    description: "Jump between people, pipelines, and tasks without losing context.",
  },
  {
    icon: Sparkles,
    title: "Built-in AI assistant",
    description: "Draft updates, summarize notes, and automate repetitive workflows.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by default",
    description: "Protected sessions, email verification, and instant password recovery.",
  },
];

export function AuthShell({
  title,
  description,
  children,
  footer,
}: AuthShellProps) {
  const reduce = useReducedMotion() ?? false;

  return (
    <div className="grid min-h-svh w-full bg-background text-foreground lg:grid-cols-2">
      {/* Left side: Brand & product showcase */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-border border-r bg-muted/40 p-10 lg:flex">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,var(--muted)_0%,transparent_55%)]"
        />

        <div className="relative z-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm font-semibold text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="grid size-8 place-items-center rounded-lg bg-foreground text-background">
              <Command aria-hidden="true" className="size-4" />
            </span>
            <span>Acme Inc</span>
          </Link>
        </div>

        <div className="relative z-10 my-auto max-w-md space-y-8 py-12">
          <div className="space-y-3">
            <span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
              Solace Workspace
            </span>
            <h2 className="text-3xl font-semibold tracking-tight text-foreground">
              Your entire customer workflow, organized in one calm place.
            </h2>
            <p className="text-sm leading-6 text-muted-foreground">
              Manage contacts, track opportunities, and collaborate with your
              team from a focused workspace.
            </p>
          </div>

          <div className="space-y-4">
            {HIGHLIGHTS.map(({ icon: Icon, title: itemTitle, description: itemDesc }) => (
              <div
                key={itemTitle}
                className="flex items-start gap-3.5 rounded-2xl border border-border bg-background/80 p-4 backdrop-blur-sm"
              >
                <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-foreground">
                  <Icon aria-hidden="true" className="size-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {itemTitle}
                  </p>
                  <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                    {itemDesc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-border border-t pt-6 text-xs text-muted-foreground">
          <span>&ldquo;The cleanest CRM our team has ever used.&rdquo;</span>
          <span className="font-medium text-foreground">Ava Stone, Solace</span>
        </div>
      </aside>

      {/* Right side: Authentication form */}
      <div className="flex flex-col bg-background">
        <header className="flex h-16 shrink-0 items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm font-semibold text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            <span className="grid size-7 place-items-center rounded-lg bg-foreground text-background">
              <Command aria-hidden="true" className="size-4" />
            </span>
            <span>Acme Inc</span>
          </Link>
          <ThemeToggle className="ml-auto" />
        </header>

        <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduce ? 0 : 0.24,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="w-full max-w-md"
          >
            <div className="mb-6">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-muted-foreground">
                {description}
              </p>
            </div>

            {children}

            {footer ? (
              <div className="mt-6 border-border border-t pt-5 text-center text-sm text-muted-foreground">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </main>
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
          className="text-sm font-medium text-foreground"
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
            "placeholder:text-muted-foreground focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring",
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
          ? "bg-foreground text-background hover:opacity-90"
          : "border border-border bg-background text-foreground hover:bg-muted",
        className,
      )}
    />
  );
}
