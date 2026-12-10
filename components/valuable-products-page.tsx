"use client";

import {
  ArrowRight,
  Crown,
  Gavel,
  Gem,
  Package,
  Search,
  Tag,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/components/ui/toast";
import { ApiError, catalogApi } from "@/lib/api";
import type { Product } from "@/lib/types";

function sortByValue(products: Product[]) {
  return [...products].sort(
    (first, second) =>
      (second.variants?.[0]?.basePrice ?? 0) -
      (first.variants?.[0]?.basePrice ?? 0),
  );
}

export function ValuableProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [bidAmounts, setBidAmounts] = useState<Record<string, string>>({});
  const [bidOverrides, setBidOverrides] = useState<Record<string, number>>({});

  useEffect(() => {
    let cancelled = false;

    catalogApi
      .listProducts({ limit: 50 })
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res.data) ? res.data : [];
        setProducts(sortByValue(list));
      })
      .catch((err) => {
        if (!cancelled) {
          setProducts([]);
          toast.error(
            "Load error",
            err instanceof ApiError
              ? err.message
              : "Could not load valuable products.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description?.toLowerCase().includes(q) ?? false) ||
        (p.brand?.name.toLowerCase().includes(q) ?? false),
    );
  }, [products, search]);

  const placeBid = (product: Product) => {
    const price = product.variants?.[0]?.basePrice;
    const currentBid =
      bidOverrides[product.id] ??
      (price ? Math.round((price * 0.7) / 100) * 100 : 0);
    const nextBid = Number(bidAmounts[product.id]);

    if (!Number.isFinite(nextBid) || nextBid <= currentBid) {
      toast.error(
        "Invalid bid",
        `Enter a bid higher than ${currentBid.toLocaleString()} DZD.`,
      );
      return;
    }

    setBidOverrides((current) => ({
      ...current,
      [product.id]: nextBid,
    }));
    setBidAmounts((current) => ({
      ...current,
      [product.id]: "",
    }));
    toast.success(
      "Bid recorded",
      `Your bid of ${nextBid.toLocaleString()} DZD on ${product.name} was recorded locally.`,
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
            <Link href="/auctions" className="transition-colors hover:text-foreground">
              Auctions
            </Link>
            <Link
              href="/valuable-products"
              className="font-medium text-foreground"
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
              <Gem aria-hidden="true" className="size-3.5" />
              Curated High-Value Collection
            </span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Valuable Products
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Premium and high-value catalog items ranked by price and rarity.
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
              placeholder="Search valuable items..."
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
            <Gem
              aria-hidden="true"
              className="mx-auto size-8 text-muted-foreground"
            />
            <h2 className="mt-3 text-base font-semibold text-foreground">
              No valuable products found
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              High-value products will appear here once published.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product, index) => {
              const primaryImage =
                product.images?.find((img) => img.isPrimary)?.url ??
                product.images?.[0]?.url;
              const price = product.variants?.[0]?.basePrice;
              const currentBid =
                bidOverrides[product.id] ??
                (price ? Math.round((price * 0.7) / 100) * 100 : 0);

              return (
                <article
                  key={product.id}
                  className="flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-primary/40"
                >
                  <div>
                    <div className="relative flex h-44 items-center justify-center bg-muted/40">
                      {primaryImage ? (
                        <img
                          src={primaryImage}
                          alt={product.name}
                          className="size-full object-cover"
                        />
                      ) : (
                        <Package
                          aria-hidden="true"
                          className="size-10 text-muted-foreground/60"
                        />
                      )}
                      {index < 3 ? (
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                          <Crown aria-hidden="true" className="size-3" />
                          Top Value
                        </span>
                      ) : null}
                      <span className="absolute right-3 top-3 rounded-full bg-background/90 px-2.5 py-0.5 text-[10px] font-semibold text-foreground ring-1 ring-border">
                        {product.condition}
                      </span>
                    </div>

                    <div className="p-5">
                      <p className="text-[11px] font-medium text-muted-foreground">
                        {product.category?.name ?? "Premium"}
                        {product.brand?.name ? ` · ${product.brand.name}` : ""}
                      </p>
                      <h2 className="mt-1 text-base font-semibold text-foreground">
                        {product.name}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">
                        {product.description || "Verified premium item."}
                      </p>
                    </div>
                  </div>

                  <div className="border-border border-t px-5 py-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                          Current bid
                        </p>
                        <p className="font-mono text-sm font-semibold text-foreground">
                          {currentBid > 0
                            ? `${currentBid.toLocaleString()} DZD`
                            : "Contact store"}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                        <Tag aria-hidden="true" className="size-3" />
                        <span>{product.variants?.length ?? 0} variant(s)</span>
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <input
                        type="number"
                        min={currentBid + 1}
                        placeholder={`> ${currentBid}`}
                        value={bidAmounts[product.id] ?? ""}
                        onChange={(event) =>
                          setBidAmounts((current) => ({
                            ...current,
                            [product.id]: event.target.value,
                          }))
                        }
                        className="h-9 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                      <button
                        type="button"
                        onClick={() => placeBid(product)}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
                      >
                        <Gavel aria-hidden="true" className="size-3.5" />
                        <span>Place Bid</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
