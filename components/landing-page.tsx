"use client";

import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CircleUserRound,
  Command,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  Target,
  Workflow,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

const FEATURES = [
  {
    icon: CircleUserRound,
    title: "People & Segments",
    description:
      "Keep every contact, conversation, and activity timeline organized in one searchable directory.",
  },
  {
    icon: Building2,
    title: "Company Workspaces",
    description:
      "Group stakeholders, notes, and active deals by account so your whole team stays aligned.",
  },
  {
    icon: Target,
    title: "Opportunity Pipelines",
    description:
      "Track deal stages, forecasts, and closed revenue with instant views and zero clutter.",
  },
  {
    icon: Workflow,
    title: "Automated Workflows",
    description:
      "Trigger follow-ups, assign tasks, and keep records up to date without manual data entry.",
  },
  {
    icon: Sparkles,
    title: "Built-in AI Assistant",
    description:
      "Summarize threads, draft customer replies, and surface next steps right inside your workspace.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Access",
    description:
      "Protected authentication flows with email verification and instant password recovery.",
  },
];

const PREVIEW_ROWS = [
  { name: "Horizon Labs", stage: "Proposal", value: "$24,000", owner: "AS" },
  { name: "Northstar Studio", stage: "Negotiation", value: "$42,500", owner: "MK" },
  { name: "Verve Systems", stage: "Qualified", value: "$18,200", owner: "JL" },
];

export function LandingPage() {
  const reduce = useReducedMotion() ?? false;

  return (
    <div className="flex min-h-svh w-full flex-col bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-30 border-border border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm font-semibold text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="grid size-7 place-items-center rounded-lg bg-foreground text-background">
              <Command aria-hidden="true" className="size-4" />
            </span>
            <span>Acme Inc</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a href="#preview" className="transition-colors hover:text-foreground">
              Preview
            </a>
            <Link href="/dashboard" className="transition-colors hover:text-foreground">
              Dashboard
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden h-9 items-center justify-center rounded-xl px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-foreground px-3.5 text-sm font-medium text-background transition-opacity hover:opacity-90"
            >
              <span>Get started</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-24">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-3xl text-center"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/60 px-3.5 py-1 text-xs font-medium text-muted-foreground">
              <span className="size-2 rounded-full bg-emerald-500" />
              Solace Workspace · Modern CRM
            </span>

            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-6xl">
              A calm, fast workspace for your customer relationships.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
              Manage people, companies, and opportunities in one focused
              interface—built for teams that value speed and clarity.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-foreground px-6 text-sm font-medium text-background transition-opacity hover:opacity-90 sm:w-auto"
              >
                <span>Start for free</span>
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted sm:w-auto"
              >
                <LayoutGrid aria-hidden="true" className="size-4" />
                <span>Open dashboard</span>
              </Link>
            </div>
          </motion.div>

          {/* Workspace Preview Card */}
          <motion.div
            id="preview"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduce ? 0 : 0.36,
              delay: reduce ? 0 : 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mx-auto mt-14 max-w-4xl overflow-hidden rounded-2xl border border-border bg-muted/30 p-3 shadow-sm sm:p-4"
          >
            <div className="overflow-hidden rounded-xl border border-border bg-background">
              <div className="flex items-center justify-between border-border border-b px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="size-2.5 rounded-full bg-border" />
                  <span className="ml-2 text-xs font-medium text-muted-foreground">
                    Opportunities · Active Pipeline
                  </span>
                </div>
                <span className="rounded-lg bg-muted px-2.5 py-1 text-[11px] font-medium text-foreground">
                  ⌘B Toggle Sidebar
                </span>
              </div>

              <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-5">
                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <p className="text-xs text-muted-foreground">Pipeline value</p>
                  <p className="mt-1 text-2xl font-semibold text-foreground">
                    $84,700
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <p className="text-xs text-muted-foreground">Active deals</p>
                  <p className="mt-1 text-2xl font-semibold text-foreground">
                    18
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-muted/30 p-4">
                  <p className="text-xs text-muted-foreground">Win rate</p>
                  <p className="mt-1 text-2xl font-semibold text-foreground">
                    64%
                  </p>
                </div>
              </div>

              <div className="border-border border-t px-4 py-3 sm:px-5">
                <div className="divide-y divide-border">
                  {PREVIEW_ROWS.map((row) => (
                    <div
                      key={row.name}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium text-foreground">
                          {row.owner}
                        </span>
                        <span className="font-medium text-foreground">
                          {row.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="rounded-lg bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">
                          {row.stage}
                        </span>
                        <span className="w-16 text-right font-mono text-xs font-medium text-foreground">
                          {row.value}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="border-border border-t bg-muted/20 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
                Everything you need
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Designed for high-velocity teams.
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
                No bloated menus or slow tables—just the tools you need to move
                conversations forward.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-border bg-background p-6 transition-colors hover:bg-muted/30"
                >
                  <div className="grid size-10 place-items-center rounded-xl bg-muted text-foreground">
                    <Icon aria-hidden="true" className="size-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    {description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-muted/40 p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <CheckCircle2 aria-hidden="true" className="size-4 text-emerald-500" />
                <span>Ready in seconds</span>
              </div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                Ready to try Solace Workspace?
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Create an account or jump straight into the interactive
                dashboard.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/login"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-border bg-background px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                <span>Create account</span>
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-border border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <Command aria-hidden="true" className="size-3.5 text-foreground" />
            <span>Acme Inc · Solace Workspace</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/dashboard" className="hover:text-foreground">
              Dashboard
            </Link>
            <Link href="/login" className="hover:text-foreground">
              Login
            </Link>
            <Link href="/register" className="hover:text-foreground">
              Register
            </Link>
            <Link href="/forgot-password" className="hover:text-foreground">
              Reset password
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
