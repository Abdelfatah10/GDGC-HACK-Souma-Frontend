"use client";

import {
  BarChart3,
  Eye,
  MousePointerClick,
  Send,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useToast } from "@/components/ui/toast";
import {
  aiApi,
  analyticsApi,
  ApiError,
  chatApi,
  engagementApi,
  merchantsApi,
  shoppingApi,
} from "@/lib/api";
import type { ChatMessage, Order, Review } from "@/lib/types";
import {
  DataCard,
  SectionHeader,
  StatGrid,
  StatusBadge,
} from "./dashboard-shared";

export function CustomersSection() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    shoppingApi
      .listOrders({ limit: 30 })
      .then((res) =>
        setOrders(Array.isArray(res.data) ? res.data : []),
      )
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Customers"
        description="Customers derived from your store orders."
      />
      <DataCard title={`Customer Orders (${orders.length})`}>
        {loading ? (
          <div className="p-5 text-xs text-muted-foreground">Loading...</div>
        ) : orders.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">No customer orders yet.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {orders.map((o) => (
              <div key={o.id} className="flex items-center justify-between py-3.5 text-sm">
                <div>
                  <p className="font-mono text-xs font-medium text-foreground">{o.userId}</p>
                  <p className="text-xs text-muted-foreground">{o.status}</p>
                </div>
                <span className="font-mono text-xs font-medium text-foreground">
                  {o.totalAmount.toLocaleString()} DZD
                </span>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function ReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    merchantsApi
      .listStores()
      .then(async (res) => {
        const firstStore = res.data?.[0];
        if (!firstStore) return;
        const revRes = await engagementApi.listStoreReviews(firstStore.id);
        setReviews(Array.isArray(revRes.data) ? revRes.data : []);
      })
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Reviews"
        description="Customer ratings and feedback on your stores."
      />
      {loading ? (
        <p className="text-xs text-muted-foreground">Loading...</p>
      ) : reviews.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground">
          No store reviews yet.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <p className="font-mono text-xs font-semibold text-foreground">{r.userId}</p>
                <div className="flex items-center gap-1 text-amber-500">
                  <Star className="size-3.5 fill-current" />
                  <span className="text-xs font-medium text-foreground">{r.rating}.0</span>
                </div>
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {r.comment || "No comment"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ChatAssistantSection() {
  const { toast } = useToast();
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    chatApi
      .listConversations({ limit: 1 })
      .then(async (res) => {
        const conv = res.data?.[0];
        if (!conv) return;
        setConversationId(conv.id);
        const msgRes = await chatApi.listMessages(conv.id, { limit: 50 });
        setMessages(Array.isArray(msgRes.data) ? msgRes.data : []);
      })
      .catch(() => setMessages([]));
  }, []);

  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const text = input.trim();
    setSending(true);

    try {
      let convId = conversationId;
      if (!convId) {
        const created = await chatApi.createConversation({ title: "Merchant Chat" });
        convId = created.data.id;
        setConversationId(convId);
      }
      const res = await chatApi.sendMessage(convId, { content: text });
      setMessages((prev) => [...prev, res.data]);
      setInput("");
    } catch (err) {
      toast.error(
        "Chat error",
        err instanceof ApiError ? err.message : "Sign in to use AI Chat.",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-full flex-col space-y-4">
      <SectionHeader
        title="AI Assistant / Chat"
        description="Connected to /api/v1/chat/conversations."
      />
      <div className="flex flex-1 flex-col justify-between rounded-2xl border border-border bg-card p-4">
        <div className="space-y-3 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Start a conversation with Souma AI Assistant.
            </p>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={
                  m.role === "USER"
                    ? "ml-auto max-w-md rounded-2xl bg-primary px-4 py-2.5 text-xs text-primary-foreground"
                    : "max-w-md rounded-2xl bg-muted px-4 py-2.5 text-xs text-foreground"
                }
              >
                {m.content}
              </div>
            ))
          )}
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
            disabled={sending}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground disabled:opacity-50"
          >
            <Send className="size-3.5" />
            <span>{sending ? "..." : "Send"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}

export function AnalyticsSection() {
  const [data, setData] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    analyticsApi
      .getMerchantDashboard()
      .then((res) => setData(res.data))
      .catch(() => setData(null));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Analytics"
        description="Deal views, click-through rates, and conversion funnel."
      />
      <StatGrid
        stats={[
          { label: "Deal Views", value: String(data?.totalViews ?? 0), icon: Eye },
          { label: "Deal Clicks", value: String(data?.totalClicks ?? 0), icon: MousePointerClick },
          { label: "Total Orders", value: String(data?.totalOrders ?? 0), icon: TrendingUp },
          {
            label: "Total Revenue",
            value: `${Number(data?.totalRevenue ?? 0).toLocaleString()} DZD`,
            icon: BarChart3,
          },
        ]}
      />
    </div>
  );
}

export function AiInsightsSection() {
  const [recommendations, setRecommendations] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    merchantsApi
      .listStores()
      .then(async (res) => {
        const firstStore = res.data?.[0];
        if (!firstStore) return;
        const recRes = await aiApi.listRecommendations(firstStore.id);
        setRecommendations(Array.isArray(recRes.data) ? recRes.data : []);
      })
      .catch(() => setRecommendations([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="AI Insights"
        description="Automated price suggestions, demand forecasts, and stock clearance recommendations."
      />
      {loading ? (
        <p className="text-xs text-muted-foreground">Loading...</p>
      ) : recommendations.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground">
          No AI recommendations generated yet.
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {recommendations.map((item, idx) => (
            <div
              key={String(item.id ?? idx)}
              className="rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                  <Sparkles className="size-3.5" />
                  {String(item.type ?? "RECOMMENDATION")}
                </span>
                <StatusBadge label={String(item.status ?? "PENDING")} tone="warning" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-foreground">
                {String(item.title ?? "AI Recommendation")}
              </h3>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {String(item.description ?? "")}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const CUSTOMERS_TABS = [
  { id: "customers", label: "Customers", icon: Users },
  { id: "reviews", label: "Reviews", icon: Star },
] as const;

export function CustomersHubSection({
  initialTab = "customers",
}: {
  initialTab?: string;
}) {
  const validTab = CUSTOMERS_TABS.some((t) => t.id === initialTab)
    ? initialTab
    : "customers";
  const [activeTab, setActiveTab] = useState(validTab);

  return (
    <div className="space-y-6">
      <div className="border-border border-b">
        <nav
          aria-label="Customer relations sections"
          className="-mb-px flex flex-wrap gap-6"
        >
          {CUSTOMERS_TABS.map(({ id, label, icon: Icon }) => {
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

      {activeTab === "reviews" ? <ReviewsSection /> : <CustomersSection />}
    </div>
  );
}
