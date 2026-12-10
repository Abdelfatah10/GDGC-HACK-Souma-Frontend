"use client";

import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  BadgeCheck,
  BarChart3,
  Bell,
  Building2,
  CalendarClock,
  CheckCircle2,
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
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AppNavbar } from "@/components/app-navbar";
import {
  AppSidebar,
  type SidebarNavGroup,
  type SidebarNavItem,
} from "@/components/app-sidebar";
import {
  AnimatedSidebarInset,
  AnimatedSidebarProvider,
} from "@/components/ui/animated-sidebar";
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

interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Member" | "Viewer";
  status: "Active" | "Pending" | "Suspended";
  workspace: string;
  lastActive: string;
}

const INITIAL_USERS: AdminUser[] = [
  {
    id: "1",
    name: "Ava Stone",
    email: "ava@solace.app",
    role: "Admin",
    status: "Active",
    workspace: "Solace HQ",
    lastActive: "2m ago",
  },
  {
    id: "2",
    name: "Marcus Klein",
    email: "marcus@northstar.io",
    role: "Member",
    status: "Active",
    workspace: "Northstar Studio",
    lastActive: "18m ago",
  },
  {
    id: "3",
    name: "Jules Laurent",
    email: "jules@verve.dev",
    role: "Member",
    status: "Pending",
    workspace: "Verve Systems",
    lastActive: "Invited 1d ago",
  },
  {
    id: "4",
    name: "Elena Rostova",
    email: "elena@horizonlabs.co",
    role: "Viewer",
    status: "Active",
    workspace: "Horizon Labs",
    lastActive: "3h ago",
  },
  {
    id: "5",
    name: "Devon Brooks",
    email: "devon@acme.inc",
    role: "Member",
    status: "Suspended",
    workspace: "Acme Inc",
    lastActive: "5d ago",
  },
];

const STATS = [
  {
    label: "Total Users",
    value: "2,480",
    delta: "+12.4% this month",
    icon: Users,
  },
  {
    label: "Active Workspaces",
    value: "184",
    delta: "+5.1% this month",
    icon: Building2,
  },
  {
    label: "Monthly Revenue",
    value: "$48,920",
    delta: "+18.2% vs last month",
    icon: DollarSign,
  },
  {
    label: "System Uptime",
    value: "99.98%",
    delta: "All services operational",
    icon: Activity,
  },
];

const AUDIT_EVENTS = [
  {
    title: "Role updated to Admin",
    actor: "ava@solace.app",
    target: "Solace HQ",
    time: "4 minutes ago",
  },
  {
    title: "New workspace provisioned",
    actor: "marcus@northstar.io",
    target: "Northstar Studio",
    time: "32 minutes ago",
  },
  {
    title: "SSO SAML certificate rotated",
    actor: "security-bot@acme.inc",
    target: "Global Auth",
    time: "2 hours ago",
  },
  {
    title: "User account suspended",
    actor: "ava@solace.app",
    target: "devon@acme.inc",
    time: "5 hours ago",
  },
];

export function AdminDashboard() {
  const [active, setActive] = useState("Dashboard");
  const [users, setUsers] = useState<AdminUser[]>(INITIAL_USERS);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"All" | AdminUser["role"]>("All");
  const [inviteNotice, setInviteNotice] = useState(false);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === "All" || u.role === roleFilter;
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.workspace.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, query, roleFilter]);

  const toggleUserStatus = (id: string) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== id) return u;
        return {
          ...u,
          status: u.status === "Suspended" ? "Active" : "Suspended",
        };
      }),
    );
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
            initials: "AD",
            name: "Admin Console",
            email: "admin@souma.app",
          }}
        />

        <AnimatedSidebarInset className="h-full min-h-0 bg-background">
          <AppNavbar
            title={`Admin · ${active}`}
            actions={
              <div className="flex items-center gap-2">
                <Link
                  href="/dashboard"
                  className="hidden h-8 items-center rounded-lg border border-border px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:inline-flex"
                >
                  Workspace
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setInviteNotice(true);
                    setTimeout(() => setInviteNotice(false), 2500);
                  }}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-dashboard-primary px-3 text-xs font-medium text-dashboard-accent transition-opacity hover:opacity-90"
                >
                  <UserPlus aria-hidden="true" className="size-3.5" />
                  <span>Invite user</span>
                </button>
              </div>
            }
          />

          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain p-4 sm:p-6">
            {inviteNotice ? (
              <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/60 px-4 py-2.5 text-xs font-medium text-foreground">
                <CheckCircle2
                  aria-hidden="true"
                  className="size-4 text-emerald-500"
                />
                <span>Invitation modal/action triggered for {active}.</span>
              </div>
            ) : null}

            {/* KPI Cards */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {STATS.map(({ label, value, delta, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-border bg-background p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-muted-foreground">
                      {label}
                    </p>
                    <span className="grid size-8 place-items-center rounded-xl bg-dashboard-accent/15 text-dashboard-primary">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
                    {value}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{delta}</p>
                </div>
              ))}
            </section>

            {/* Main Grid: Users Table + Audit Log */}
            <section className="grid gap-6 xl:grid-cols-3">
              {/* Users Table */}
              <div className="flex flex-col rounded-2xl border border-border bg-background xl:col-span-2">
                <div className="flex flex-col gap-3 border-border border-b p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Users &amp; Access
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Manage workspace members, roles, and account status.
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
                        placeholder="Search users..."
                        className="h-8 w-44 rounded-lg border border-border bg-background pl-8 pr-2.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>

                    <div className="flex items-center rounded-lg border border-border p-0.5 text-xs">
                      {(["All", "Admin", "Member", "Viewer"] as const).map(
                        (role) => (
                          <button
                            key={role}
                            type="button"
                            onClick={() => setRoleFilter(role)}
                            className={cn(
                              "rounded-md px-2 py-1 font-medium transition-colors",
                              roleFilter === role
                                ? "bg-dashboard-primary text-dashboard-accent"
                                : "text-muted-foreground hover:text-foreground",
                            )}
                          >
                            {role}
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
                        <th className="px-4 py-3 font-medium">User</th>
                        <th className="px-4 py-3 font-medium">Workspace</th>
                        <th className="px-4 py-3 font-medium">Role</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 text-right font-medium">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredUsers.map((user) => (
                        <tr
                          key={user.id}
                          className="transition-colors hover:bg-muted/30"
                        >
                          <td className="px-4 py-3">
                            <p className="font-medium text-foreground">
                              {user.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground">
                            {user.workspace}
                          </td>
                          <td className="px-4 py-3 text-xs font-medium text-foreground">
                            {user.role}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
                                user.status === "Active" &&
                                  "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
                                user.status === "Pending" &&
                                  "bg-amber-500/15 text-amber-600 dark:text-amber-400",
                                user.status === "Suspended" &&
                                  "bg-red-500/15 text-red-600 dark:text-red-400",
                              )}
                            >
                              {user.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => toggleUserStatus(user.id)}
                              className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                            >
                              {user.status === "Suspended"
                                ? "Activate"
                                : "Suspend"}
                            </button>
                          </td>
                        </tr>
                      ))}
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-4 py-8 text-center text-xs text-muted-foreground"
                          >
                            No users match your current filter.
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Audit Log */}
              <div className="flex flex-col rounded-2xl border border-border bg-background">
                <div className="border-border border-b p-4">
                  <h2 className="text-base font-semibold text-foreground">
                    Recent Audit Log
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Latest security and workspace events.
                  </p>
                </div>

                <div className="divide-y divide-border p-4">
                  {AUDIT_EVENTS.map((event) => (
                    <div
                      key={`${event.title}-${event.time}`}
                      className="py-3 first:pt-0 last:pb-0"
                    >
                      <p className="text-sm font-medium text-foreground">
                        {event.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {event.actor} · {event.target}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {event.time}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </AnimatedSidebarInset>
      </AnimatedSidebarProvider>
    </div>
  );
}
