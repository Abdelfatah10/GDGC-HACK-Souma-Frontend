"use client";

import { Plus } from "lucide-react";
import { DataCard, SectionHeader, StatusBadge } from "./dashboard-shared";

export function DealsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Deals"
        description="Create flash sales, clearance offers, and bundle promotions."
        action={
          <button
            type="button"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground"
          >
            <Plus aria-hidden="true" className="size-3.5" />
            <span>New Deal</span>
          </button>
        }
      />
      <DataCard title="Managed Deals" subtitle="Active, scheduled, and draft offers">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-border border-b text-xs text-muted-foreground">
                <th className="px-5 py-3 font-medium">Title</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Discount</th>
                <th className="px-5 py-3 font-medium">Ends</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { title: "Weekend Flash Tech", type: "FLASH_SALE", disc: "-30%", ends: "In 18h", status: "ACTIVE", tone: "success" as const },
                { title: "Winter Overstock Drop", type: "OVERSTOCK", disc: "-45%", ends: "In 4d", status: "ACTIVE", tone: "success" as const },
                { title: "Back to School Bundle", type: "BUNDLE", disc: "-20%", ends: "Pending", status: "PENDING_REVIEW", tone: "warning" as const },
              ].map((d) => (
                <tr key={d.title} className="hover:bg-muted/30">
                  <td className="px-5 py-3 font-medium text-foreground">{d.title}</td>
                  <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{d.type}</td>
                  <td className="px-5 py-3 text-xs font-semibold text-primary">{d.disc}</td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{d.ends}</td>
                  <td className="px-5 py-3">
                    <StatusBadge label={d.status} tone={d.tone} />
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

export function CampaignsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Campaigns"
        description="Coordinate multi-deal marketing campaigns and scheduled launches."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { title: "Summer Electronics Push", deals: 6, status: "ACTIVE", tone: "success" as const },
          { title: "Ramadan Special Offers", deals: 12, status: "SCHEDULED", tone: "primary" as const },
          { title: "Spring Clearance", deals: 4, status: "COMPLETED", tone: "neutral" as const },
        ].map((c) => (
          <div key={c.title} className="rounded-2xl border border-border bg-card p-5">
            <StatusBadge label={c.status} tone={c.tone} />
            <h3 className="mt-3 text-base font-semibold text-foreground">{c.title}</h3>
            <p className="mt-1 text-xs text-muted-foreground">{c.deals} linked deals</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CouponsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Coupons"
        description="Promo codes, minimum order rules, and redemption limits."
      />
      <DataCard title="Active Promo Codes" subtitle="Track usage and expiration">
        <div className="divide-y divide-border px-5">
          {[
            { code: "WELCOME15", discount: "15% off", used: "142 / 500", active: true },
            { code: "VIP2000", discount: "2,000 DZD off", used: "38 / 100", active: true },
            { code: "FLASH10", discount: "10% off", used: "200 / 200", active: false },
          ].map((c) => (
            <div key={c.code} className="flex items-center justify-between gap-3 py-3.5 text-sm">
              <div>
                <p className="font-mono text-xs font-semibold text-foreground">{c.code}</p>
                <p className="text-xs text-muted-foreground">{c.discount}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{c.used} used</span>
                <StatusBadge
                  label={c.active ? "Active" : "Exhausted"}
                  tone={c.active ? "success" : "neutral"}
                />
              </div>
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}

export function OrdersSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Orders"
        description="Process customer orders, fulfillment methods, and payment statuses."
      />
      <DataCard title="Store Orders" subtitle="Latest orders across all branches">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-border border-b text-xs text-muted-foreground">
                <th className="px-5 py-3 font-medium">Order ID</th>
                <th className="px-5 py-3 font-medium">Fulfillment</th>
                <th className="px-5 py-3 font-medium">Payment</th>
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { id: "ORD-9421", method: "PICKUP", payment: "PAID", total: "12,400 DZD", status: "READY_FOR_PICKUP", tone: "primary" as const },
                { id: "ORD-9420", method: "DELIVERY", payment: "CASH_ON_DELIVERY", total: "6,800 DZD", status: "SHIPPED", tone: "warning" as const },
                { id: "ORD-9419", method: "DELIVERY", payment: "PAID", total: "19,200 DZD", status: "DELIVERED", tone: "success" as const },
              ].map((o) => (
                <tr key={o.id} className="hover:bg-muted/30">
                  <td className="px-5 py-3 font-mono text-xs font-medium text-foreground">{o.id}</td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{o.method}</td>
                  <td className="px-5 py-3 text-xs text-muted-foreground">{o.payment}</td>
                  <td className="px-5 py-3 font-mono text-xs text-foreground">{o.total}</td>
                  <td className="px-5 py-3">
                    <StatusBadge label={o.status} tone={o.tone} />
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

export function ReservationsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Reservations"
        description="In-store pickup holds and expiration timers."
      />
      <DataCard title="Active Reservations" subtitle="Items held at store branches">
        <div className="divide-y divide-border px-5">
          {[
            { id: "RES-310", item: "Wireless ANC Headphones", expires: "Expires in 3h", status: "READY", tone: "success" as const },
            { id: "RES-309", item: "Smart Fitness Watch Pro", expires: "Expires in 9h", status: "CONFIRMED", tone: "primary" as const },
            { id: "RES-308", item: "Leather Backpack", expires: "Expired", status: "EXPIRED", tone: "neutral" as const },
          ].map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-3 py-3.5 text-sm">
              <div>
                <p className="font-medium text-foreground">{r.item}</p>
                <p className="text-xs text-muted-foreground">{r.id} · {r.expires}</p>
              </div>
              <StatusBadge label={r.status} tone={r.tone} />
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}

export function ShipmentsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Shipments"
        description="Track courier labels, in-transit parcels, and delivery statuses."
      />
      <DataCard title="Recent Shipments" subtitle="Synced with delivery providers">
        <div className="divide-y divide-border px-5">
          {[
            { tracking: "TRK-882104", carrier: "Yalidine", dest: "Oran", status: "IN_TRANSIT", tone: "primary" as const },
            { tracking: "TRK-882099", carrier: "ZR Express", dest: "Blida", status: "DELIVERED", tone: "success" as const },
            { tracking: "TRK-882085", carrier: "Yalidine", dest: "Setif", status: "LABEL_CREATED", tone: "warning" as const },
          ].map((s) => (
            <div key={s.tracking} className="flex items-center justify-between gap-3 py-3.5 text-sm">
              <div>
                <p className="font-mono text-xs font-medium text-foreground">{s.tracking}</p>
                <p className="text-xs text-muted-foreground">{s.carrier} · {s.dest}</p>
              </div>
              <StatusBadge label={s.status} tone={s.tone} />
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}

