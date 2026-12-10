"use client";

import {
  ArrowRight,
  Clock,
  Gavel,
  Package,
  Search,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/components/ui/toast";
import { ApiError, catalogApi, dealsApi } from "@/lib/api";
import type { Deal, Product } from "@/lib/types";

interface AuctionEntry {
  id: string;
  title: string;
  subtitle: string;
  currentBid: number;
  endDate: string;
  imageUrl?: string;
  bidsCount: number;
}

export function AuctionsPage() {
  const { toast } = useToast();
  const [auctions, setAuctions] = useState<AuctionEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [bidAmounts, setBidAmounts] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [dealsRes, prodRes] = await Promise.all([
          dealsApi.listDeals({ limit: 30 }),
          catalogApi.listProducts({ limit: 30 }),
        ]);
        if (cancelled) return;

        const dealList: Deal[] = Array.isArray(dealsRes.data.deals)
          ? dealsRes.data.deals
          : [];
        const prodList: Product[] = Array.isArray(prodRes.data)
          ? prodRes.data
          : [];

        const mappedFromDeals: AuctionEntry[] = dealList.map((d) => ({
          id: d.id,
          title: d.title,
          subtitle: d.store?.name ?? d.type,
          currentBid: d.discountPercent ? d.discountPercent * 500 : 10000,
          endDate: d.endDate,
          bidsCount: 0,
        }));

        const mappedFromProducts: AuctionEntry[] = prodList
          .filter((p) => (p.variants?.[0]?.basePrice ?? 0) > 0)
          .map((p) => ({
            id: p.id,
            title: p.name,
            subtitle: p.category?.name ?? "Special Auction",
            currentBid: p.variants?.[0]?.basePrice ?? 0,
            endDate: new Date(Date.now() + 86400000 * 2).toISOString(),
            imageUrl:
              p.images?.find((img) => img.isPrimary)?.url ??
              p.images?.[0]?.url,
            bidsCount: 0,
          }));

        setAuctions(
          mappedFromDeals.length > 0 ? mappedFromDeals : mappedFromProducts,
        );
      } catch (err) {
        if (!cancelled) {
          setAuctions([]);
          toast.error(
            "Auctions error",
            err instanceof ApiError
              ? err.message
              : "Could not load auction items.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return auctions;
    return auctions.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q),
    );
  }, [auctions, search]);

  const placeBid = (item: AuctionEntry) => {
    const raw = bidAmounts[item.id];
    const nextBid = Number(raw);
    if (!Number.isFinite(nextBid) || nextBid <= item.currentBid) {
      toast.error(
        "Invalid bid",
        `Enter a bid higher than ${item.currentBid.toLocaleString()} DZD.`,
      );
      return;
    }

    setAuctions((prev) =>
      prev.map((a) =>
        a.id === item.id
          ? { ...a, currentBid: nextBid, bidsCount: a.bidsCount + 1 }
          : a,
      ),
    );
    setBidAmounts((prev) => ({ ...prev, [item.id]: "" }));
    toast.success(
      "Bid placed",
      `Your bid of ${nextBid.toLocaleString()} DZD on ${item.title} is recorded.`,
    );
  };

  return (
    <div className="marketplace-colors flex min-h-svh w-full flex-col bg-muted/30 text-foreground">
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
            <Link href="/products" className="transition-colors hover:text-foreground">
              Products
            </Link>
            <Link href="/auctions" className="font-medium text-foreground">
              Auctions
            </Link>
            <Link
              href="/valuable-products"
              className="transition-colors hover:text-foreground"
            >
              Valuable
            </Link>
            {/* <Link href="/dashboard" className="transition-colors hover:text-foreground">
              Dashboard
            </Link> */}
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
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              <span>Get started</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-4 border-border border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Gavel aria-hidden="true" className="size-3.5" />
              Special Auctions
            </span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Souma Auctions
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Bid on special products and limited-edition store lots.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search auction lots..."
              className="h-10 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
          </div>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-64 animate-pulse rounded-2xl border border-border bg-muted/40"
              />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-border bg-card p-10 text-center">
            <Gavel
              aria-hidden="true"
              className="mx-auto size-8 text-muted-foreground"
            />
            <h2 className="mt-3 text-base font-semibold text-foreground">
              {search ? "No auctions match your search" : "No active auctions"}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {search
                ? "Try a different product or category name."
                : "New special auction lots will appear here when published."}
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card"
              >
                <div>
                  <div className="relative flex h-40 items-center justify-center bg-muted/40">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="size-full object-cover"
                      />
                    ) : (
                      <Package
                        aria-hidden="true"
                        className="size-10 text-muted-foreground/60"
                      />
                    )}
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-semibold text-primary-foreground">
                      <Sparkles aria-hidden="true" className="size-3" />
                      Auction
                    </span>
                  </div>

                  <div className="p-5">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      {item.subtitle}
                    </p>
                    <h2 className="mt-1 text-base font-semibold text-foreground">
                      {item.title}
                    </h2>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Current bid</span>
                      <span className="font-mono text-sm font-semibold text-primary">
                        {item.currentBid.toLocaleString()} DZD
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock aria-hidden="true" className="size-3" />
                        Ends {new Date(item.endDate).toLocaleDateString()}
                      </span>
                      <span>{item.bidsCount} bid(s)</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-border border-t p-4">
                  <input
                    type="number"
                    min={item.currentBid + 1}
                    placeholder={`> ${item.currentBid}`}
                    value={bidAmounts[item.id] ?? ""}
                    onChange={(e) =>
                      setBidAmounts((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    className="h-9 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                  <button
                    type="button"
                    onClick={() => placeBid(item)}
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
                  >
                    <Gavel aria-hidden="true" className="size-3.5" />
                    <span>Place Bid</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
