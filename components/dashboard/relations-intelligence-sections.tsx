"use client";

import {
  BarChart3,
  Eye,
  MousePointerClick,
  Send,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import {
  DataCard,
  SectionHeader,
  StatGrid,
  StatusBadge,
} from "./dashboard-shared";

export function CustomersSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Customers"
        description="Repeat buyers, store followers, and order history."
      />
      <DataCard title="Top Customers" subtitle="Ordered by total spend">
        <div className="divide-y divide-border px-5">
          {[
            { name: "Yasmine K.", orders: 9, spend: "68,400 DZD" },
            { name: "Amine B.", orders: 6, spend: "44,200 DZD" },
            { name: "Sara M.", orders: 4, spend: "31,900 DZD" },
          ].map((c) => (
            <div key={c.name} className="flex items-center justify-between py-3.5 text-sm">
              <div>
                <p className="font-medium text-foreground">{c.name}</p>
                <p className="text-xs text-muted-foreground">{c.orders} orders</p>
              </div>
              <span className="font-mono text-xs font-medium text-foreground">{c.spend}</span>
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}

export function ReviewsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Reviews"
        description="Customer ratings and feedback on your stores."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { author: "Yasmine K.", rating: 5, text: "Super fast pickup and great deal on headphones." },
          { author: "Amine B.", rating: 4, text: "Packaging was neat and delivery arrived next day." },
        ].map((r) => (
          <div key={r.author} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-foreground">{r.author}</p>
              <div className="flex items-center gap-1 text-amber-500">
                <Star className="size-3.5 fill-current" />
                <span className="text-xs font-medium text-foreground">{r.rating}.0</span>
              </div>
            </div>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">{r.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChatAssistantSection() {
  const [messages, setMessages] = useState([
    {
      role: "ASSISTANT",
      text: "Hi! Ask me to draft a deal description, summarize today's orders, or suggest a discount.",
    },
  ]);
  const [input, setInput] = useState("");

  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input.trim();
    setMessages((prev) => [
      ...prev,
      { role: "USER", text },
      {
        role: "ASSISTANT",
        text: `Suggested action for "${text}": Consider a 15% weekend flash deal on high-stock accessories.`,
      },
    ]);
    setInput("");
  };

  return (
    <div className="flex h-full flex-col space-y-4">
      <SectionHeader
        title="AI Assistant / Chat"
        description="Draft promotions, analyze store performance, and answer customer queries."
      />
      <div className="flex flex-1 flex-col justify-between rounded-2xl border border-border bg-card p-4">
        <div className="space-y-3 overflow-y-auto pr-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={
                m.role === "USER"
                  ? "ml-auto max-w-md rounded-2xl bg-primary px-4 py-2.5 text-xs text-primary-foreground"
                  : "max-w-md rounded-2xl bg-muted px-4 py-2.5 text-xs text-foreground"
              }
            >
              {m.text}
            </div>
          ))}
        </div>
        <form onSubmit={send} className="mt-4 flex gap-2 border-border border-t pt-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask AI assistant..."
            className="h-9 flex-1 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground"
          >
            <Send className="size-3.5" />
            <span>Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function AnalyticsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Analytics"
        description="Deal views, click-through rates, and conversion funnel."
      />
      <StatGrid
        stats={[
          { label: "Deal Views", value: "18,420", delta: "+22% vs last 7d", icon: Eye },
          { label: "Deal Clicks", value: "3,190", delta: "17.3% CTR", icon: MousePointerClick },
          { label: "Conversion Rate", value: "5.4%", delta: "+0.8% improvement", icon: TrendingUp },
          { label: "Avg. Order Value", value: "9,850 DZD", delta: "Across 127 orders", icon: BarChart3 },
        ]}
      />
    </div>
  );
}

export function AiInsightsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="AI Insights"
        description="Automated price suggestions, demand forecasts, and stock clearance recommendations."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {[
          {
            type: "STOCK_CLEARANCE",
            title: "Clear slow-moving Leather Backpacks",
            detail: "Branch Alger Centre has 5 units aging >45 days. Suggested -20% bundle.",
            status: "PENDING",
          },
          {
            type: "DEMAND_INSIGHT",
            title: "Rising demand for 65W USB-C Chargers",
            detail: "Forecast projects +35% demand next week. Consider restocking Oran branch.",
            status: "APPROVED",
          },
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                <Sparkles className="size-3.5" />
                {item.type}
              </span>
              <StatusBadge
                label={item.status}
                tone={item.status === "APPROVED" ? "success" : "warning"}
              />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-foreground">{item.title}</h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{item.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

