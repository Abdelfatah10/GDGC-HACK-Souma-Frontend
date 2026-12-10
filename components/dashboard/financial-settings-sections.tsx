"use client";

import {
  Bell,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Percent,
  Truck,
  UserCog,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import {
  DataCard,
  SectionHeader,
  StatGrid,
  StatusBadge,
} from "./dashboard-shared";

export function EarningsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Earnings & Commissions"
        description="Net merchant payouts, platform commissions, and pending settlements."
      />
      <StatGrid
        stats={[
          { label: "Available Balance", value: "312,400 DZD", delta: "Ready for payout", icon: Wallet },
          { label: "Total Settled", value: "1,890,000 DZD", delta: "Last 6 months", icon: DollarSign },
          { label: "Commission Rate", value: "5.0%", delta: "Pro Merchant tier", icon: Percent },
          { label: "Pending Payouts", value: "1", delta: "Processing via bank transfer", icon: CreditCard },
        ]}
      />
    </div>
  );
}

export function InvoicesSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Invoices"
        description="Subscription and AI usage invoices for your merchant account."
      />
      <DataCard title="Billing Invoices" subtitle="Download or pay issued invoices">
        <div className="divide-y divide-border px-5">
          {[
            { id: "INV-2026-12", amount: "4,900 DZD", date: "Dec 01, 2026", status: "PAID", tone: "success" as const },
            { id: "INV-2026-11", amount: "4,900 DZD", date: "Nov 01, 2026", status: "PAID", tone: "success" as const },
            { id: "INV-2026-10", amount: "4,900 DZD", date: "Oct 01, 2026", status: "PAID", tone: "success" as const },
          ].map((inv) => (
            <div key={inv.id} className="flex items-center justify-between py-3.5 text-sm">
              <div>
                <p className="font-mono text-xs font-medium text-foreground">{inv.id}</p>
                <p className="text-xs text-muted-foreground">{inv.date}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs text-foreground">{inv.amount}</span>
                <StatusBadge label={inv.status} tone={inv.tone} />
              </div>
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}

export function SubscriptionSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Subscription & Plan"
        description="Manage your merchant tier, AI quota, and renewal cycle."
      />
      <div className="max-w-xl rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center justify-between">
          <StatusBadge label="ACTIVE" tone="success" />
          <span className="font-mono text-sm font-semibold text-foreground">
            4,900 DZD / mo
          </span>
        </div>
        <h3 className="mt-4 text-lg font-semibold text-foreground">
          Pro Merchant Plan
        </h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Includes up to 5 stores, unlimited deals, AI demand forecasts, and 5%
          commission rate.
        </p>
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            className="h-9 rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground"
          >
            Renew / Upgrade
          </button>
        </div>
      </div>
    </div>
  );
}

export function EmployeesSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Employees"
        description="Assign branch managers and staff permissions across your stores."
      />
      <DataCard title="Store Staff" subtitle="Active team members">
        <div className="divide-y divide-border px-5">
          {[
            { name: "Karim N.", role: "Store Manager", branch: "Alger Centre" },
            { name: "Lina T.", role: "Inventory Clerk", branch: "Oran" },
          ].map((emp) => (
            <div key={emp.name} className="flex items-center justify-between py-3.5 text-sm">
              <div className="flex items-center gap-3">
                <span className="grid size-8 place-items-center rounded-xl bg-muted text-foreground">
                  <UserCog className="size-4" />
                </span>
                <div>
                  <p className="font-medium text-foreground">{emp.name}</p>
                  <p className="text-xs text-muted-foreground">{emp.branch}</p>
                </div>
              </div>
              <StatusBadge label={emp.role} tone="primary" />
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}

export function DeliveryIntegrationsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Delivery Integrations"
        description="Connect courier accounts and API credentials for automated shipping."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { name: "Yalidine Express", connected: true },
          { name: "ZR Express", connected: false },
        ].map((provider) => (
          <div key={provider.name} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
                <Truck className="size-4" />
              </span>
              <StatusBadge
                label={provider.connected ? "Connected" : "Not connected"}
                tone={provider.connected ? "success" : "neutral"}
              />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-foreground">{provider.name}</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Automatic label creation and webhook tracking updates.
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NotificationsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Notifications"
        description="Recent alerts for orders, stock thresholds, and deal approvals."
      />
      <DataCard title="Inbox" subtitle="Latest system notifications">
        <div className="divide-y divide-border px-5">
          {[
            { title: "Deal approved: Weekend Flash Tech", time: "10m ago" },
            { title: "Low stock alert: LTH-BP-BRN (5 left)", time: "1h ago" },
            { title: "New order ORD-9421 received", time: "3h ago" },
          ].map((n) => (
            <div key={n.title} className="flex items-center justify-between gap-3 py-3.5 text-sm">
              <div className="flex items-center gap-3">
                <Bell className="size-4 text-primary" />
                <span className="text-xs font-medium text-foreground">{n.title}</span>
              </div>
              <span className="text-[11px] text-muted-foreground">{n.time}</span>
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}

export function SettingsSection() {
  const [businessName, setBusinessName] = useState("Souma Commerce");
  const [saved, setSaved] = useState(false);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Settings"
        description="Configure merchant profile, business details, and preferences."
      />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
          setTimeout(() => setSaved(false), 2000);
        }}
        className="max-w-xl space-y-4 rounded-2xl border border-border bg-card p-6"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="merchant-name" className="text-xs font-medium text-foreground">
            Business Name
          </label>
          <input
            id="merchant-name"
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        {saved ? (
          <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-3.5" />
            <span>Settings saved.</span>
          </p>
        ) : null}
        <button
          type="submit"
          className="h-9 rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground"
        >
          Save Settings
        </button>
      </form>
    </div>
  );
}

