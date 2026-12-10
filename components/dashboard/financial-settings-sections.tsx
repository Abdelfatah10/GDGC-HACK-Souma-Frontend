"use client";

import {
  Bell,
  CheckCircle2,
  CreditCard,
  DollarSign,
  FileText,
  Percent,
  Settings,
  Truck,
  UserCog,
  Wallet,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/toast";
import {
  ApiError,
  billingApi,
  deliveryApi,
  engagementApi,
  financeApi,
  merchantsApi,
} from "@/lib/api";
import type { Notification, StoreEmployee } from "@/lib/types";
import {
  DataCard,
  SectionHeader,
  StatGrid,
  StatusBadge,
} from "./dashboard-shared";

export function EarningsSection() {
  const [financials, setFinancials] = useState<Record<string, unknown> | null>(null);
  const [payouts, setPayouts] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    Promise.allSettled([
      financeApi.getOwnFinancials(),
      financeApi.listOwnPayouts(),
    ]).then((res) => {
      if (res[0].status === "fulfilled") setFinancials(res[0].value.data);
      if (res[1].status === "fulfilled" && Array.isArray(res[1].value.data))
        setPayouts(res[1].value.data);
    });
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Earnings & Commissions"
        description="Net merchant payouts, platform commissions, and pending settlements."
      />
      <StatGrid
        stats={[
          {
            label: "Available Balance",
            value: `${Number(financials?.availableBalance ?? 0).toLocaleString()} DZD`,
            icon: Wallet,
          },
          {
            label: "Total Earnings",
            value: `${Number(financials?.totalEarnings ?? 0).toLocaleString()} DZD`,
            icon: DollarSign,
          },
          {
            label: "Total Commissions",
            value: `${Number(financials?.totalCommissions ?? 0).toLocaleString()} DZD`,
            icon: Percent,
          },
          {
            label: "Payouts",
            value: String(payouts.length),
            icon: CreditCard,
          },
        ]}
      />
    </div>
  );
}

export function InvoicesSection() {
  const [invoices, setInvoices] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    billingApi
      .listOwnInvoices()
      .then((res) =>
        setInvoices(Array.isArray(res.data) ? res.data : []),
      )
      .catch(() => setInvoices([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Invoices"
        description="Subscription and AI usage invoices for your merchant account."
      />
      <DataCard title={`Billing Invoices (${invoices.length})`}>
        {loading ? (
          <div className="p-5 text-xs text-muted-foreground">Loading...</div>
        ) : invoices.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">No invoices found.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {invoices.map((inv, idx) => (
              <div
                key={String(inv.id ?? idx)}
                className="flex items-center justify-between py-3.5 text-sm"
              >
                <span className="font-mono text-xs font-medium text-foreground">
                  {String(inv.id ?? idx)}
                </span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-foreground">
                    {Number(inv.amount ?? 0).toLocaleString()} DZD
                  </span>
                  <StatusBadge label={String(inv.status ?? "ISSUED")} tone="primary" />
                </div>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function SubscriptionSection() {
  const [subscriptions, setSubscriptions] = useState<Record<string, unknown>[]>([]);
  const [plans, setPlans] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    Promise.allSettled([
      billingApi.listOwnSubscriptions(),
      billingApi.listPlans(),
    ]).then((res) => {
      if (res[0].status === "fulfilled" && Array.isArray(res[0].value.data))
        setSubscriptions(res[0].value.data);
      if (res[1].status === "fulfilled" && Array.isArray(res[1].value.data))
        setPlans(res[1].value.data);
    });
  }, []);

  const current = subscriptions[0];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Subscription & Plan"
        description="Manage your merchant tier, AI quota, and renewal cycle."
      />
      <div className="max-w-xl rounded-2xl border border-border bg-card p-6">
        {current ? (
          <>
            <StatusBadge label={String(current.status ?? "ACTIVE")} tone="success" />
            <h3 className="mt-4 text-lg font-semibold text-foreground">
              Subscription #{String(current.id)}
            </h3>
          </>
        ) : (
          <p className="text-xs text-muted-foreground">
            No active subscription. {plans.length} plan(s) available.
          </p>
        )}
      </div>
    </div>
  );
}

export function EmployeesSection() {
  const [employees, setEmployees] = useState<StoreEmployee[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    merchantsApi
      .listStores()
      .then(async (res) => {
        const firstStore = res.data?.[0];
        if (!firstStore) return;
        const empRes = await merchantsApi.listEmployees(firstStore.id);
        setEmployees(Array.isArray(empRes.data) ? empRes.data : []);
      })
      .catch(() => setEmployees([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Employees"
        description="Assign branch managers and staff permissions across your stores."
      />
      <DataCard title={`Store Staff (${employees.length})`}>
        {loading ? (
          <div className="p-5 text-xs text-muted-foreground">Loading...</div>
        ) : employees.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">No employees found.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {employees.map((emp) => (
              <div key={emp.id} className="flex items-center justify-between py-3.5 text-sm">
                <div className="flex items-center gap-3">
                  <span className="grid size-8 place-items-center rounded-xl bg-muted text-foreground">
                    <UserCog className="size-4" />
                  </span>
                  <p className="font-medium text-foreground">
                    {emp.user?.fullName ?? emp.userId}
                  </p>
                </div>
                <StatusBadge label={emp.role} tone="primary" />
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function DeliveryIntegrationsSection() {
  const [providers, setProviders] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    deliveryApi
      .listProviders()
      .then((res) =>
        setProviders(Array.isArray(res.data) ? res.data : []),
      )
      .catch(() => setProviders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Delivery Integrations"
        description="Available courier providers for automated shipping."
      />
      {loading ? (
        <p className="text-xs text-muted-foreground">Loading...</p>
      ) : providers.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground">
          No delivery providers configured.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {providers.map((provider, idx) => (
            <div key={String(provider.id ?? idx)} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Truck className="size-4" />
                </span>
                <StatusBadge
                  label={provider.isActive ? "Active" : "Inactive"}
                  tone={provider.isActive ? "success" : "neutral"}
                />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-foreground">
                {String(provider.name ?? "Provider")}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {String(provider.description ?? "")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function NotificationsSection() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    engagementApi
      .listNotifications({ limit: 30 })
      .then((res) =>
        setNotifications(Array.isArray(res.data) ? res.data : []),
      )
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Notifications"
        description="Alerts for orders, stock thresholds, and deal approvals."
      />
      <DataCard title={`Inbox (${notifications.length})`}>
        {loading ? (
          <div className="p-5 text-xs text-muted-foreground">Loading...</div>
        ) : notifications.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">No notifications yet.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {notifications.map((n) => (
              <div key={n.id} className="flex items-center justify-between gap-3 py-3.5 text-sm">
                <div className="flex items-center gap-3">
                  <Bell className="size-4 text-primary" />
                  <div>
                    <p className="text-xs font-medium text-foreground">{n.title}</p>
                    <p className="text-xs text-muted-foreground">{n.message}</p>
                  </div>
                </div>
                <span className="text-[11px] text-muted-foreground">
                  {new Date(n.createdAt).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function SettingsSection() {
  const { toast } = useToast();
  const [businessName, setBusinessName] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    merchantsApi
      .getMe()
      .then((res) => {
        if (res.data?.businessName) setBusinessName(res.data.businessName);
      })
      .catch(() => setBusinessName(""));
  }, []);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      await merchantsApi.updateMe({ businessName });
      setSaved(true);
      toast.success("Settings saved", `Updated ${businessName}.`);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      toast.error(
        "Update failed",
        err instanceof ApiError ? err.message : "Could not save settings.",
      );
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Settings"
        description="Configure merchant profile, business details, and preferences."
      />
      <form
        onSubmit={handleSave}
        className="max-w-xl space-y-4 rounded-2xl border border-border bg-card p-6"
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor="merchant-name" className="text-xs font-medium text-foreground">
            Business Name
          </label>
          <input
            id="merchant-name"
            type="text"
            placeholder="Enter merchant business name"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            required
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

const SETTINGS_TABS = [
  { id: "settings", label: "Settings", icon: Settings },
  { id: "employees", label: "Employees", icon: UserCog },
  { id: "delivery", label: "Delivery Integrations", icon: Truck },
  { id: "notifications", label: "Notifications", icon: Bell },
] as const;

export function SettingsHubSection({
  initialTab = "settings",
}: {
  initialTab?: string;
}) {
  const validTab = SETTINGS_TABS.some((t) => t.id === initialTab)
    ? initialTab
    : "settings";
  const [activeTab, setActiveTab] = useState(validTab);

  return (
    <div className="space-y-6">
      <div className="border-border border-b">
        <nav
          aria-label="Settings sections"
          className="-mb-px flex flex-wrap gap-6"
        >
          {SETTINGS_TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={
                  isActive
                    ? "inline-flex items-center gap-2 border-primary border-b-2 pb-3 text-sm font-medium text-primary"
                    : "inline-flex items-center gap-2 border-transparent border-b-2 pb-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                <Icon aria-hidden="true" className="size-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {activeTab === "employees" ? (
        <EmployeesSection />
      ) : activeTab === "delivery" ? (
        <DeliveryIntegrationsSection />
      ) : activeTab === "notifications" ? (
        <NotificationsSection />
      ) : (
        <SettingsSection />
      )}
    </div>
  );
}

const FINANCIAL_TABS = [
  { id: "earnings", label: "Earnings & Commissions", icon: Wallet },
  { id: "invoices", label: "Invoices", icon: FileText },
  { id: "subscription", label: "Subscription & Plan", icon: CreditCard },
] as const;

export function FinancialHubSection({
  initialTab = "earnings",
}: {
  initialTab?: string;
}) {
  const validTab = FINANCIAL_TABS.some((t) => t.id === initialTab)
    ? initialTab
    : "earnings";
  const [activeTab, setActiveTab] = useState(validTab);

  return (
    <div className="space-y-6">
      <div className="border-border border-b">
        <nav
          aria-label="Financial sections"
          className="-mb-px flex flex-wrap gap-6"
        >
          {FINANCIAL_TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={
                  isActive
                    ? "inline-flex items-center gap-2 border-primary border-b-2 pb-3 text-sm font-medium text-primary"
                    : "inline-flex items-center gap-2 border-transparent border-b-2 pb-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                }
              >
                <Icon aria-hidden="true" className="size-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {activeTab === "invoices" ? (
        <InvoicesSection />
      ) : activeTab === "subscription" ? (
        <SubscriptionSection />
      ) : (
        <EarningsSection />
      )}
    </div>
  );
}
