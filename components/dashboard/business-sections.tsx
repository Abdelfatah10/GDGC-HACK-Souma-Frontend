"use client";

import {
  ArrowDownRight,
  ArrowUpRight,
  Boxes,
  DollarSign,
  Package,
  Plus,
  ShoppingBag,
  Store,
  Tag,
} from "lucide-react";
import { useState } from "react";
import {
  DataCard,
  SectionHeader,
  StatGrid,
  StatusBadge,
} from "./dashboard-shared";

export function DashboardOverviewSection({
  onNavigate,
}: {
  onNavigate: (section: string) => void;
}) {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Merchant Overview"
        description="Real-time snapshot of your stores, deals, inventory, and orders."
        action={
          <button
            type="button"
            onClick={() => onNavigate("Deals")}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Plus aria-hidden="true" className="size-3.5" />
            <span>Create Deal</span>
          </button>
        }
      />

      <StatGrid
        stats={[
          {
            label: "Gross Revenue",
            value: "1,248,500 DZD",
            delta: "+14.2% vs last month",
            icon: DollarSign,
          },
          {
            label: "Active Orders",
            value: "42",
            delta: "8 ready for pickup",
            icon: ShoppingBag,
          },
          {
            label: "Live Deals",
            value: "11",
            delta: "3 ending in 24h",
            icon: Tag,
          },
          {
            label: "Low Stock Alerts",
            value: "5",
            delta: "Across 2 branches",
            icon: Boxes,
          },
        ]}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <DataCard
          title="Recent Orders"
          subtitle="Latest customer orders across your branches"
          action={
            <button
              type="button"
              onClick={() => onNavigate("Orders")}
              className="text-xs font-medium text-primary hover:underline"
            >
              View all
            </button>
          }
        >
          <div className="divide-y divide-border px-5">
            {[
              { id: "ORD-9421", customer: "Yasmine K.", total: "12,400 DZD", status: "Ready for pickup" },
              { id: "ORD-9420", customer: "Amine B.", total: "6,800 DZD", status: "Shipped" },
              { id: "ORD-9419", customer: "Sara M.", total: "19,200 DZD", status: "Confirmed" },
            ].map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-foreground">{order.id}</p>
                  <p className="text-xs text-muted-foreground">{order.customer}</p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge label={order.status} tone="primary" />
                  <span className="font-mono text-xs font-medium text-foreground">
                    {order.total}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </DataCard>

        <DataCard
          title="Top Performing Deals"
          subtitle="Ranked by conversion and views"
          action={
            <button
              type="button"
              onClick={() => onNavigate("Analytics")}
              className="text-xs font-medium text-primary hover:underline"
            >
              Open analytics
            </button>
          }
        >
          <div className="divide-y divide-border px-5">
            {[
              { title: "Weekend Flash Tech -30%", views: "1,840 views", conv: "6.4%" },
              { title: "Summer Clearance Bundle", views: "1,120 views", conv: "4.9%" },
              { title: "Early Bird Accessories", views: "890 views", conv: "5.2%" },
            ].map((deal) => (
              <div
                key={deal.title}
                className="flex items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-foreground">{deal.title}</p>
                  <p className="text-xs text-muted-foreground">{deal.views}</p>
                </div>
                <StatusBadge label={`${deal.conv} conv.`} tone="success" />
              </div>
            ))}
          </div>
        </DataCard>
      </div>
    </div>
  );
}

export function MyStoresSection() {
  const [stores] = useState([
    { name: "Souma Flagship", commune: "Alger Centre", branches: 2, status: "ACTIVE" },
    { name: "Souma Express", commune: "Oran", branches: 1, status: "ACTIVE" },
    { name: "Souma Outlet", commune: "Constantine", branches: 1, status: "INACTIVE" },
  ]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My Stores"
        description="Manage your storefronts, branches, and opening hours."
        action={
          <button
            type="button"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground"
          >
            <Plus aria-hidden="true" className="size-3.5" />
            <span>Add Store</span>
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stores.map((store) => (
          <div
            key={store.name}
            className="rounded-2xl border border-border bg-card p-5"
          >
            <div className="flex items-start justify-between">
              <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <Store aria-hidden="true" className="size-5" />
              </span>
              <StatusBadge
                label={store.status}
                tone={store.status === "ACTIVE" ? "success" : "neutral"}
              />
            </div>
            <h3 className="mt-4 text-base font-semibold text-foreground">
              {store.name}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              {store.commune} · {store.branches} branch(es)
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProductsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Products"
        description="Catalog items, variants, and pricing linked to your inventory."
        action={
          <button
            type="button"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground"
          >
            <Package aria-hidden="true" className="size-3.5" />
            <span>New Product</span>
          </button>
        }
      />

      <DataCard title="Product Catalog" subtitle="Active SKUs and base prices">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-border border-b text-xs text-muted-foreground">
                <th className="px-5 py-3 font-medium">Product</th>
                <th className="px-5 py-3 font-medium">Category</th>
                <th className="px-5 py-3 font-medium">Variants</th>
                <th className="px-5 py-3 font-medium">Base Price</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { name: "Wireless ANC Headphones", cat: "Electronics", vars: 3, price: "14,500 DZD", status: "ACTIVE" },
                { name: "Minimalist Leather Backpack", cat: "Accessories", vars: 2, price: "8,900 DZD", status: "ACTIVE" },
                { name: "Smart Fitness Watch Pro", cat: "Wearables", vars: 4, price: "19,200 DZD", status: "ACTIVE" },
                { name: "USB-C Fast Charger 65W", cat: "Electronics", vars: 1, price: "3,400 DZD", status: "INACTIVE" },
              ].map((p) => (
                <tr key={p.name} className="hover:bg-muted/30">
                  <td className="px-5 py-3 font-medium text-foreground">{p.name}</td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{p.cat}</td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{p.vars}</td>
                  <td className="px-5 py-3 font-mono text-xs text-foreground">{p.price}</td>
                  <td className="px-5 py-3">
                    <StatusBadge
                      label={p.status}
                      tone={p.status === "ACTIVE" ? "success" : "neutral"}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataCard>
    </div>
  );
}

export function InventorySection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Inventory"
        description="Track stock levels, reserved quantities, and reorder thresholds per branch."
      />
      <DataCard title="Branch Stock Levels" subtitle="Live quantities across branches">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-border border-b text-xs text-muted-foreground">
                <th className="px-5 py-3 font-medium">SKU</th>
                <th className="px-5 py-3 font-medium">Branch</th>
                <th className="px-5 py-3 font-medium">Available</th>
                <th className="px-5 py-3 font-medium">Reserved</th>
                <th className="px-5 py-3 font-medium">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { sku: "ANC-HP-BLK", branch: "Alger Centre", qty: 34, res: 4, tone: "success" as const, health: "In Stock" },
                { sku: "LTH-BP-BRN", branch: "Alger Centre", qty: 5, res: 2, tone: "warning" as const, health: "Low Stock" },
                { sku: "SFW-PRO-SLV", branch: "Oran", qty: 0, res: 0, tone: "danger" as const, health: "Out of Stock" },
              ].map((row) => (
                <tr key={row.sku} className="hover:bg-muted/30">
                  <td className="px-5 py-3 font-mono text-xs font-medium text-foreground">{row.sku}</td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{row.branch}</td>
                  <td className="px-5 py-3 text-xs text-foreground">{row.qty}</td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{row.res}</td>
                  <td className="px-5 py-3">
                    <StatusBadge label={row.health} tone={row.tone} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataCard>
    </div>
  );
}

export function StockMovementsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Stock Movements"
        description="Audit trail of purchases, sales, transfers, reservations, and adjustments."
      />
      <DataCard title="Recent Movements" subtitle="Chronological inventory ledger">
        <div className="divide-y divide-border px-5">
          {[
            { type: "SALE", sku: "ANC-HP-BLK", delta: -2, branch: "Alger Centre", time: "12m ago" },
            { type: "TRANSFER_IN", sku: "LTH-BP-BRN", delta: 10, branch: "Oran", time: "2h ago" },
            { type: "RESERVED", sku: "SFW-PRO-SLV", delta: -1, branch: "Alger Centre", time: "4h ago" },
            { type: "PURCHASE", sku: "USB-C-65W", delta: 50, branch: "Alger Centre", time: "1d ago" },
          ].map((m, i) => (
            <div key={i} className="flex items-center justify-between gap-3 py-3 text-sm">
              <div className="flex items-center gap-3">
                <span className="grid size-8 place-items-center rounded-xl bg-muted text-foreground">
                  {m.delta > 0 ? (
                    <ArrowUpRight className="size-4 text-emerald-500" />
                  ) : (
                    <ArrowDownRight className="size-4 text-amber-500" />
                  )}
                </span>
                <div>
                  <p className="font-mono text-xs font-medium text-foreground">{m.sku}</p>
                  <p className="text-xs text-muted-foreground">
                    {m.type} · {m.branch}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono text-xs font-semibold text-foreground">
                  {m.delta > 0 ? `+${m.delta}` : m.delta}
                </p>
                <p className="text-[11px] text-muted-foreground">{m.time}</p>
              </div>
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}

