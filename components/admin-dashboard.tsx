"use client";

import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  BadgeCheck,
  BarChart3,
  Bell,
  Building2,
  CreditCard,
  DollarSign,
  FileBarChart,
  FileText,
  Flag,
  History,
  KeyRound,
  Layers,
  LayoutGrid,
  Megaphone,
  Package,
  Percent,
  Receipt,
  RotateCcw,
  ScrollText,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Truck,
  UserCheck,
  UserCog,
  Users,
  Wallet,
  CalendarClock,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppNavbar } from "@/components/app-navbar";
import {
  AppSidebar,
  type SidebarNavGroup,
  type SidebarNavItem,
} from "@/components/app-sidebar";
import { useAuth } from "@/components/auth/auth-provider";
import {
  AnimatedSidebarInset,
  AnimatedSidebarProvider,
} from "@/components/ui/animated-sidebar";
import { useToast } from "@/components/ui/toast";
import {
  adminApi,
  analyticsApi,
  ApiError,
  merchantsApi,
} from "@/lib/api";
import type {
  AdminDashboardAnalytics,
  AuditLog,
  Merchant,
  Report,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const ADMIN_QUICK_ITEMS: SidebarNavItem[] = [];

const ADMIN_GROUPS: SidebarNavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", icon: LayoutGrid },
      { label: "Platform Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "User Management",
    items: [
      { label: "Customers", icon: Users },
      { label: "Merchants", icon: Store },
      { label: "Admins & Staff", icon: UserCog },
      { label: "User Reports", icon: Flag },
    ],
  },
  {
    label: "Marketplace Management",
    items: [
      { label: "Stores & Branches", icon: Building2 },
      { label: "Products", icon: Package },
      { label: "Categories & Brands", icon: Layers },
      { label: "Deals & Offers", icon: Tag },
      { label: "Campaigns & Banners", icon: Megaphone },
    ],
  },
  {
    label: "Moderation & Trust",
    items: [
      { label: "Merchant Verification", icon: UserCheck },
      { label: "Product Moderation", icon: ShieldAlert },
      { label: "Deal Moderation", icon: ShieldCheck },
      { label: "Reports & Complaints", icon: AlertTriangle },
      { label: "Moderation History", icon: History },
    ],
  },
  {
    label: "Orders & Operations",
    items: [
      { label: "All Orders", icon: ShoppingBag },
      { label: "Reservations", icon: CalendarClock },
      { label: "Shipments", icon: Truck },
      { label: "Refunds", icon: RotateCcw },
      { label: "Delivery Providers", icon: ArrowLeftRight },
    ],
  },
  {
    label: "Financial Management",
    items: [
      { label: "Transactions", icon: Receipt },
      { label: "Commissions", icon: Percent },
      { label: "Merchant Payouts", icon: Wallet },
      { label: "Merchant Subscriptions", icon: CreditCard },
      { label: "Plans & Pricing", icon: DollarSign },
      { label: "Invoices", icon: FileText },
    ],
  },
  {
    label: "Platform Intelligence",
    items: [
      { label: "AI Insights", icon: Sparkles },
      { label: "Suspicious Activity", icon: Activity },
      { label: "Discount Verification", icon: BadgeCheck },
      { label: "Platform Reports", icon: FileBarChart },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Notifications", icon: Bell },
      { label: "Admin Activity Logs", icon: ScrollText },
      { label: "Roles & Permissions", icon: KeyRound },
      { label: "Platform Settings", icon: Settings },
    ],
  },
];

export function AdminDashboard() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [active, setActive] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [merchants, setMerchants] = useState<Merchant[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [analytics, setAnalytics] = useState<AdminDashboardAnalytics | null>(
    null,
  );

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | Merchant["verificationStatus"]
  >("ALL");

  useEffect(() => {
    let cancelled = false;

    async function loadAdmin() {
      try {
        const [merchantsRes, reportsRes, auditRes, analyticsRes] =
          await Promise.all([
            merchantsApi.adminListMerchants(),
            adminApi.listReports({ limit: 20 }),
            adminApi.listAuditLogs({ limit: 15 }),
            analyticsApi.getAdminDashboard(),
          ]);
        if (cancelled) return;
        setMerchants(Array.isArray(merchantsRes.data) ? merchantsRes.data : []);
        setReports(Array.isArray(reportsRes.data) ? reportsRes.data : []);
        setAuditLogs(Array.isArray(auditRes.data) ? auditRes.data : []);
        setAnalytics(analyticsRes.data ?? null);
        setError(null);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : "Admin authentication required to load live platform data.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAdmin();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredMerchants = useMemo(() => {
    const q = query.trim().toLowerCase();
    return merchants.filter((m) => {
      const matchesStatus =
        statusFilter === "ALL" || m.verificationStatus === statusFilter;
      const matchesQuery =
        !q ||
        m.businessName.toLowerCase().includes(q) ||
        (m.businessType?.toLowerCase().includes(q) ?? false);
      return matchesStatus && matchesQuery;
    });
  }, [merchants, query, statusFilter]);

  const handleMerchantDecision = async (
    merchantId: string,
    approve: boolean,
  ) => {
    try {
      const res = approve
        ? await merchantsApi.adminApprove(merchantId)
        : await merchantsApi.adminReject(merchantId);
      setMerchants((prev) =>
        prev.map((m) => (m.id === merchantId ? res.data : m)),
      );
      toast.success(
        approve ? "Merchant approved" : "Merchant rejected",
        res.data.businessName,
      );
    } catch (err) {
      toast.error(
        "Action failed",
        err instanceof ApiError ? err.message : "Could not update merchant.",
      );
    }
  };

  return (
    <div className="h-svh w-full">
      <AnimatedSidebarProvider className="h-svh min-h-0 overflow-hidden bg-background">
        <AppSidebar
          active={active}
          onSelect={setActive}
          workspaceName="Souma Admin"
          quickItems={ADMIN_QUICK_ITEMS}
          groups={ADMIN_GROUPS}
          className="h-full min-h-0"
          user={{
            initials: user?.fullName
              ? user.fullName
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()
              : "AD",
            name: user?.fullName ?? "Admin Console",
            email: user?.email ?? "admin@souma.app",
          }}
        />

        <AnimatedSidebarInset className="h-full min-h-0 bg-background">
          <AppNavbar title={active} />

          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain p-4 sm:p-6">
            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-28 animate-pulse rounded-2xl border border-border bg-muted/40"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="max-w-lg rounded-2xl border border-border bg-card p-6">
                <h2 className="text-base font-semibold text-foreground">
                  Admin access required
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">{error}</p>
                <Link
                  href="/login"
                  className="mt-4 inline-flex h-9 items-center rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground"
                >
                  Sign in as Admin
                </Link>
              </div>
            ) : (
              <>
                <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {[
                    {
                      label: "Merchants",
                      value: String(merchants.length),
                      icon: Store,
                    },
                    {
                      label: "Pending Verification",
                      value: String(
                        merchants.filter(
                          (m) => m.verificationStatus === "PENDING",
                        ).length,
                      ),
                      icon: UserCheck,
                    },
                    {
                      label: "Open Reports",
                      value: String(
                        reports.filter((r) => r.status === "PENDING").length,
                      ),
                      icon: Flag,
                    },
                    {
                      label: "Audit Events",
                      value: String(
                        (analytics?.totalAuditLogs as number | undefined) ??
                          auditLogs.length,
                      ),
                      icon: Activity,
                    },
                  ].map(({ label, value, icon: Icon }) => (
                    <div
                      key={label}
                      className="rounded-2xl border border-border bg-card p-5"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-muted-foreground">
                          {label}
                        </p>
                        <span className="grid size-8 place-items-center rounded-xl bg-primary/10 text-primary">
                          <Icon aria-hidden="true" className="size-4" />
                        </span>
                      </div>
                      <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
                        {value}
                      </p>
                    </div>
                  ))}
                </section>

                <section className="grid gap-6 xl:grid-cols-3">
                  <div className="flex flex-col rounded-2xl border border-border bg-card xl:col-span-2">
                    <div className="flex flex-col gap-3 border-border border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h2 className="text-base font-semibold text-foreground">
                          Merchants ({filteredMerchants.length})
                        </h2>
                        <p className="text-xs text-muted-foreground">
                          Live merchant accounts and verification status.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative">
                          <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground"
                          />
                          <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search merchants..."
                            className="h-8 w-44 rounded-lg border border-border bg-background pl-8 pr-2.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                          />
                        </div>

                        <div className="flex items-center rounded-lg border border-border p-0.5 text-xs">
                          {(["ALL", "PENDING", "VERIFIED", "REJECTED"] as const).map(
                            (st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => setStatusFilter(st)}
                                className={cn(
                                  "rounded-md px-2 py-1 font-medium transition-colors",
                                  statusFilter === st
                                    ? "bg-primary text-primary-foreground"
                                    : "text-muted-foreground hover:text-foreground",
                                )}
                              >
                                {st}
                              </button>
                            ),
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-border border-b text-xs text-muted-foreground">
                            <th className="px-4 py-3 font-medium">Business</th>
                            <th className="px-4 py-3 font-medium">Type</th>
                            <th className="px-4 py-3 font-medium">Status</th>
                            <th className="px-4 py-3 text-right font-medium">
                              Action
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {filteredMerchants.map((merchant) => (
                            <tr
                              key={merchant.id}
                              className="transition-colors hover:bg-muted/30"
                            >
                              <td className="px-4 py-3 font-medium text-foreground">
                                {merchant.businessName}
                              </td>
                              <td className="px-4 py-3 text-xs text-muted-foreground">
                                {merchant.businessType || "—"}
                              </td>
                              <td className="px-4 py-3">
                                <span
                                  className={cn(
                                    "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
                                    merchant.verificationStatus === "VERIFIED" &&
                                      "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                                    merchant.verificationStatus === "PENDING" &&
                                      "bg-amber-500/15 text-amber-600 dark:text-amber-400",
                                    merchant.verificationStatus === "REJECTED" &&
                                      "bg-red-500/15 text-red-600 dark:text-red-400",
                                  )}
                                >
                                  {merchant.verificationStatus}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right">
                                <div className="inline-flex gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleMerchantDecision(merchant.id, true)
                                    }
                                    className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleMerchantDecision(merchant.id, false)
                                    }
                                    className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-red-500 transition-colors hover:bg-muted"
                                  >
                                    Reject
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {filteredMerchants.length === 0 ? (
                            <tr>
                              <td
                                colSpan={4}
                                className="px-4 py-8 text-center text-xs text-muted-foreground"
                              >
                                No merchants found.
                              </td>
                            </tr>
                          ) : null}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="flex flex-col rounded-2xl border border-border bg-card">
                    <div className="border-border border-b p-4">
                      <h2 className="text-base font-semibold text-foreground">
                        Audit Logs ({auditLogs.length})
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Latest platform actions.
                      </p>
                    </div>

                    <div className="divide-y divide-border p-4">
                      {auditLogs.map((log) => (
                        <div
                          key={log.id}
                          className="py-3 first:pt-0 last:pb-0"
                        >
                          <p className="text-sm font-medium text-foreground">
                            {log.action}
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {log.resourceType}
                            {log.resourceId ? ` · ${log.resourceId}` : ""}
                          </p>
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            {new Date(log.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))}
                      {auditLogs.length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                          No audit logs recorded yet.
                        </p>
                      ) : null}
                    </div>
                  </div>
                </section>
              </>
            )}
          </div>
        </AnimatedSidebarInset>
      </AnimatedSidebarProvider>
    </div>
  );
}
