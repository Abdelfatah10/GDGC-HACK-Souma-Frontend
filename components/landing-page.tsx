"use client";

import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Truck,
  Zap,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { dealsApi } from "@/lib/api";
import type { Deal } from "@/lib/types";

const PLATFORM_PILLARS = [
  {
    icon: Zap,
    title: "Flash Sales & Clearance",
    description:
      "Real-time limited-time discounts, seasonal drops, and overstock clearance directly from verified stores.",
  },
  {
    icon: MapPin,
    title: "Local Store Discovery",
    description:
      "Browse offers across all 58 wilayas and communes, follow your favorite local shops, and compare branch availability.",
  },
  {
    icon: CalendarClock,
    title: "Instant In-Store Reservations",
    description:
      "Lock in a deal online and reserve items at the nearest branch before stock runs out.",
  },
  {
    icon: Truck,
    title: "Integrated Delivery Tracking",
    description:
      "Order with Cash on Delivery or online payment and follow shipments end-to-end.",
  },
  {
    icon: Sparkles,
    title: "AI Pricing & Demand Insights",
    description:
      "Merchants get automated bundle suggestions, demand forecasts, and stock clearance alerts.",
  },
  {
    icon: ShieldCheck,
    title: "Verified Merchants & Trust",
    description:
      "Every merchant undergoes business verification with moderated reviews, transparent pricing, and audit logs.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Discover verified offers",
    description:
      "Search products, filter by category or condition, and spot active flash deals near you.",
  },
  {
    step: "02",
    title: "Reserve or check out",
    description:
      "Add deals to your cart, apply promo coupons, or hold items for in-store pickup.",
  },
  {
    step: "03",
    title: "Pick up or track delivery",
    description:
      "Collect from the branch or track your courier shipment in real time.",
  },
];

export function LandingPage() {
  const reduce = useReducedMotion() ?? false;
  const [liveDeals, setLiveDeals] = useState<Deal[]>([]);

  useEffect(() => {
    dealsApi
      .listDeals({ limit: 4 })
      .then((res) => {
        setLiveDeals(res.data.deals);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flex min-h-svh w-full flex-col bg-background text-foreground">
      {/* Floating Glass Navigation */}
      <header className="glass-nav">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-sm font-semibold text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
          >
            <img
              src="/souma-icon.svg"
              alt="Souma logo"
              className="size-7 rounded-lg object-cover"
            />
            <span>Souma</span>
          </Link>

          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <Link
              href="/products"
              className="transition-colors hover:text-foreground"
            >
              Products
            </Link>
            <Link
              href="/auctions"
              className="transition-colors hover:text-foreground"
            >
              Auctions
            </Link>
            <Link
              href="/valuable-products"
              className="transition-colors hover:text-foreground"
            >
              Valuable
            </Link>
          </nav>

          <div className="flex items-center gap-1.5">
            <LanguageToggle />
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden h-9 items-center justify-center rounded-xl px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              <span>Get started</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="landing-content flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-border border-b">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--primary)_0%,transparent_55%)] opacity-[0.06]"
          />

          <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20">
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.3,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mx-auto grid max-w-6xl items-center gap-10 text-left lg:grid-cols-[0.9fr_1.1fr]"
            >
              <div className="mx-auto w-full max-w-xl lg:mx-0">
                {/* <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1 text-xs font-medium text-muted-foreground shadow-2xs">
                  <Tag aria-hidden="true" className="size-3.5 text-primary" />
                  Souma · Smart Deals &amp; Local Offers Platform
                </span> */}

                <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl md:text-6xl">
                  Verified offers &amp; flash deals from stores near you.
                </h1>

                <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                  Souma connects shoppers with real-time store discounts,
                  instant in-store reservations, and tracked delivery—while
                  giving merchants AI-powered pricing and inventory tools.
                </p>

                <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row">
                  <Link
                    href="/products"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90 sm:w-auto"
                  >
                    <ShoppingBag aria-hidden="true" className="size-4" />
                    <span>Browse All Products</span>
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                  <Link
                    href="/dashboard"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 text-sm font-medium text-foreground transition-colors hover:bg-muted sm:w-auto"
                  >
                    <Store aria-hidden="true" className="size-4 text-primary" />
                    <span>Merchant Dashboard</span>
                  </Link>
                </div>
              </div>

              <div className="w-full overflow-hidden rounded-2xl border border-border bg-card/70 p-2 shadow-[0_24px_80px_-28px_rgba(17,33,62,0.45)] sm:p-3">
                <Image
                  src="/dashboard.png"
                  alt="Souma dashboard preview"
                  width={1536}
                  height={1024}
                  priority
                  className="h-auto w-full rounded-xl"
                />
              </div>
            </motion.div>

            {/* Live Offers / Audience Split */}
            <div className="mx-auto mt-14 grid max-w-5xl gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                    <ShoppingBag aria-hidden="true" className="size-3.5" />
                    For Shoppers
                  </span>
                  <Link
                    href="/user"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Open User Dashboard →
                  </Link>
                </div>
                <h2 className="mt-4 text-lg font-semibold text-foreground">
                  Never miss a price drop or flash sale.
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-emerald-500" />
                    <span>Discover deals filtered by wilaya, category &amp; store</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-emerald-500" />
                    <span>Reserve items in-store or order with courier tracking</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-emerald-500" />
                    <span>Save favorites, watchlists &amp; follow trusted stores</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-border bg-card p-6 shadow-2xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                    <Store aria-hidden="true" className="size-3.5" />
                    For Merchants
                  </span>
                  <Link
                    href="/dashboard"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Launch Store Portal →
                  </Link>
                </div>
                <h2 className="mt-4 text-lg font-semibold text-foreground">
                  Turn overstock into revenue with smart offers.
                </h2>
                <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-emerald-500" />
                    <span>Publish flash deals, campaigns &amp; promo coupons</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-emerald-500" />
                    <span>Track multi-branch inventory &amp; stock movements</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-emerald-500" />
                    <span>AI demand forecasts, price suggestions &amp; analytics</span>
                  </li>
                </ul>
              </div>
            </div>

            {liveDeals.length > 0 ? (
              <div className="mx-auto mt-8 max-w-5xl rounded-2xl border border-border bg-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Live Deals on Souma
                  </p>
                  <Link
                    href="/products"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    Explore all
                  </Link>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {liveDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="rounded-xl border border-border bg-background p-3.5"
                    >
                      <span className="text-[10px] font-semibold uppercase text-primary">
                        {deal.type}
                      </span>
                      <p className="mt-1 truncate text-sm font-medium text-foreground">
                        {deal.title}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {deal.discountPercent
                          ? `-${deal.discountPercent}% off`
                          : deal.status}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="border-border border-b bg-muted/25 py-16 sm:py-24"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Platform Capabilities
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Built for modern local commerce &amp; verified offers.
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground sm:text-base">
                Everything shoppers and merchants need—from real-time deal
                discovery to multi-branch fulfillment.
              </p>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {PLATFORM_PILLARS.map(({ icon: Icon, title, description }) => (
                <div
                  key={title}
                  className="rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/30"
                >
                  <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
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

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              How Souma Works
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              From offer discovery to doorstep delivery in three steps.
            </h2>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-border bg-card p-6"
              >
                <span className="font-mono text-xs font-semibold text-primary">
                  STEP {item.step}
                </span>
                <h3 className="mt-3 text-base font-semibold text-foreground">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-24">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#11213e] bg-[#11213e] p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-white">
                Ready to explore Souma offers?
              </h2>
              <p className="mt-1.5 text-sm text-white/75">
                Create your free account or browse live products and store deals.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/login"
                className="inline-flex h-10 items-center justify-center rounded-xl border border-white/25 bg-white/5 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#f5b81d] px-5 text-sm font-medium text-[#11213e] transition-opacity hover:opacity-90"
              >
                <span>Create account</span>
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-border border-t bg-card">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <img
              src="/souma-icon.svg"
              alt="Souma logo"
              className="size-4 rounded object-cover"
            />
            <span>Souma · Smart Deals &amp; Marketplace Platform</span>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/products" className="hover:text-foreground">
              Products
            </Link>
            <Link href="/dashboard" className="hover:text-foreground">
              Merchant Dashboard
            </Link>
            <Link href="/user" className="hover:text-foreground">
              User Account
            </Link>
            <Link href="/admin" className="hover:text-foreground">
              Admin
            </Link>
            <Link href="/login" className="hover:text-foreground">
              Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
