"use client";

import {
  ArrowRight,
  Flame,
  Heart,
  Package,
  Search,
  ShoppingBag,
  ShoppingCart,
  Star,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { useToast } from "@/components/ui/toast";
import {
  ApiError,
  catalogApi,
  dealsApi,
  engagementApi,
  shoppingApi,
} from "@/lib/api";
import type { Category, Deal, Product } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProductsCatalog() {
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  useEffect(() => {
    let cancelled = false;

    async function loadCatalog() {
      const [prodRes, catRes, dealsRes] = await Promise.allSettled([
        catalogApi.listProducts({ limit: 50 }),
        catalogApi.listCategories(),
        dealsApi.listDeals({ limit: 12 }),
      ]);
      if (cancelled) return;

      const productList =
        prodRes.status === "fulfilled" && Array.isArray(prodRes.value.data)
          ? prodRes.value.data
          : [];
      const categoryList =
        catRes.status === "fulfilled" && Array.isArray(catRes.value.data)
          ? catRes.value.data
          : [];
      const dealList =
        dealsRes.status === "fulfilled" &&
        Array.isArray(dealsRes.value.data.deals)
          ? dealsRes.value.data.deals
          : [];
      setProducts(productList);
      setCategories(categoryList);
      setDeals(dealList);
      setLoading(false);
    }

    loadCatalog();
    return () => {
      cancelled = true;
    };
  }, [toast]);

  const categoryNames = useMemo(() => {
    if (categories.length > 0) return categories.map((c) => c.name);
    const names = new Set<string>();
    for (const p of products) {
      if (p.category?.name) names.add(p.category.name);
    }
    return Array.from(names);
  }, [categories, products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === "ALL" ||
        product.category?.name === selectedCategory;
      const matchesSearch =
        !q ||
        product.name.toLowerCase().includes(q) ||
        (product.description?.toLowerCase().includes(q) ?? false) ||
        (product.brand?.name.toLowerCase().includes(q) ?? false);
      return matchesCategory && matchesSearch;
    });
  }, [products, search, selectedCategory]);

  const handleAddToCart = async (product: Product) => {
    const firstVariant = product.variants?.[0];
    if (!firstVariant) {
      toast.info("Unavailable", "No active variant available for this product.");
      return;
    }
    try {
      await shoppingApi.addCartItem({
        variantId: firstVariant.id,
        quantity: 1,
      });
      toast.success("Added to cart", product.name);
    } catch (err) {
      toast.error(
        "Cart error",
        err instanceof ApiError
          ? err.message
          : "Sign in to add items to your cart.",
      );
    }
  };

  const handleFavorite = async (product: Product) => {
    try {
      await engagementApi.addFavorite(product.id);
      toast.success("Saved to favorites", product.name);
    } catch (err) {
      toast.error(
        "Favorites error",
        err instanceof ApiError ? err.message : "Sign in to save favorites.",
      );
    }
  };

  const bannerProducts = products.slice(0, 3);
  const trendingDeals = deals.slice(0, 5);
  return (
    <div className="flex min-h-svh w-full flex-col bg-muted/30 text-foreground">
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
            <Link
              href="/products"
              className="transition-colors hover:text-foreground"
            >
              Products
            </Link>
            <Link
              href="/auctions"
              className="transition-colors hover:text-foreground"
            >
              Auctions
            </Link>
            <Link
              href="/valuable-products"
              className="transition-colors hover:text-foreground"
            >
              Valuable
            </Link>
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
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
            >
              <span>Get started</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-8 px-4 py-6 sm:px-6">
        <div className="space-y-3">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="flex w-full max-w-2xl items-center overflow-hidden rounded-xl border border-border bg-background/80 focus-within:border-primary focus-within:ring-2 focus-within:ring-ring"
          >
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search deals, stores, products..."
              className="h-10 min-w-0 flex-1 bg-transparent px-4 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <button
              type="submit"
              aria-label="Search"
              className="grid h-10 w-12 shrink-0 place-items-center bg-[#f5b81d] text-[#11213e] transition-opacity hover:opacity-90"
            >
              <Search aria-hidden="true" className="size-4" />
            </button>
          </form>

          <div className="flex items-center gap-5 overflow-x-auto rounded-xl border border-border bg-background/60 px-4 py-3 text-xs font-medium text-muted-foreground">
            <button
              type="button"
              onClick={() => setSelectedCategory("ALL")}
              className={cn(
                "shrink-0 transition-colors hover:text-foreground",
                selectedCategory === "ALL" && "font-semibold text-foreground",
              )}
            >
              All Categories
            </button>
            <a
              href="#trending-deals"
              className="shrink-0 transition-colors hover:text-foreground"
            >
              Today&apos;s Deals
            </a>
            {categoryNames.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  "shrink-0 transition-colors hover:text-foreground",
                  selectedCategory === cat && "font-semibold text-primary",
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Hero Promo Banner (#11213E + #f5b81d) */}
        <section className="relative overflow-hidden rounded-2xl bg-[#11213e] p-6 text-white shadow-sm sm:p-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-72 w-80 rotate-12 rounded-3xl bg-[#f5b81d]"
          />

          <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12">
            <div className="flex items-center gap-5 lg:col-span-6">
              <div className="hidden size-20 shrink-0 place-items-center rounded-2xl bg-[#f5b81d] text-[#11213e] shadow-md sm:grid">
                <span className="text-3xl font-extrabold">%</span>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#f5b81d]">
                  Souma Marketplace
                </p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  EXCLUSIVE ONLINE DEALS
                </h1>
                <p className="mt-1 text-sm font-medium text-white/80">
                  Discover verified flash offers, store pickups &amp; top brands
                </p>
                <a
                  href="#recommended"
                  className="mt-4 inline-flex h-9 items-center rounded-xl bg-[#f5b81d] px-5 text-xs font-bold text-[#11213e] transition-opacity hover:opacity-90"
                >
                  Shop Now
                </a>
              </div>
            </div>

            {bannerProducts.length > 0 ? (
              <div className="grid grid-cols-3 gap-3 lg:col-span-6">
                {bannerProducts.map((p) => {
                  const img =
                    p.images?.find((i) => i.isPrimary)?.url ?? p.images?.[0]?.url;
                  const price = p.variants?.[0]?.basePrice;
                  return (
                    <div
                      key={p.id}
                      className="rounded-xl bg-white p-2.5 text-slate-900 shadow-sm"
                    >
                      <div className="relative flex h-20 items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                        {img ? (
                          <img
                            src={img}
                            alt={p.name}
                            className="size-full rounded-lg object-cover"
                          />
                        ) : (
                          <Package className="size-6 text-slate-400" />
                        )}
                      </div>
                      <p className="mt-2 truncate text-[11px] font-medium">
                        {p.name}
                      </p>
                      <p className="font-mono text-xs font-bold">
                        {price !== undefined
                          ? `${price.toLocaleString()} DZD`
                          : "Offer"}
                      </p>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        </section>

        {/* Trending Deals of the Day + Side Promo Card */}
        <section id="trending-deals" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-foreground">
              <Zap aria-hidden="true" className="size-4 text-[#f5b81d]" />
              <span>Trending Deals of the Day</span>
            </h2>
            <Link
              href="/auctions"
              className="text-xs font-semibold text-primary hover:underline"
            >
              View Auctions (المزاد) →
            </Link>
          </div>

          <div className="grid gap-4 lg:grid-cols-6">
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:col-span-5 xl:grid-cols-5">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-60 animate-pulse rounded-2xl border border-border bg-card"
                  />
                ))
              ) : trendingDeals.length === 0 ? (
                <div className="col-span-full rounded-2xl border border-border bg-card p-8 text-center text-xs text-muted-foreground">
                  No active flash deals right now. Browse all products below.
                </div>
              ) : (
                trendingDeals.map((deal) => {
                  return (
                    <article
                      key={deal.id}
                      className="flex flex-col justify-between rounded-2xl border border-border bg-card p-3.5 transition-shadow hover:shadow-md"
                    >
                      <div>
                        <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-xl bg-muted/50">
                          <Flame
                            aria-hidden="true"
                            className="size-8 text-[#f5b81d]"
                          />
                          {deal.discountPercent ? (
                            <span className="absolute right-2 top-2 rounded-md bg-[#f5b81d] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#11213e]">
                              -{deal.discountPercent}%
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-3 line-clamp-2 text-xs font-semibold text-foreground">
                          {deal.title}
                        </h3>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {deal.store?.name ?? deal.type}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between border-border border-t pt-2.5 text-[11px]">
                        <span className="inline-flex items-center gap-0.5 text-[#f5b81d]">
                          <Star className="size-3 fill-current" />
                          <span className="font-medium text-foreground">Deal</span>
                        </span>
                        <span className="text-muted-foreground">
                          Ends {new Date(deal.endDate).toLocaleDateString()}
                        </span>
                      </div>
                    </article>
                  );
                })
              )}
            </div>

            {/* Right Navy Vertical Promo Card */}
            <aside className="flex flex-col items-center justify-between rounded-2xl bg-[#11213e] p-5 text-center text-white">
              <div className="flex items-center gap-1.5 text-sm font-bold">
                <img
                  src="/souma-icon.svg"
                  alt="Souma"
                  className="size-5 rounded"
                />
                <span>souma</span>
              </div>

              <div className="my-4 grid size-16 place-items-center rounded-2xl bg-[#f5b81d] text-[#11213e]">
                <ShoppingBag aria-hidden="true" className="size-8" />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wide">
                  Exclusive Online Deals
                </p>
                <p className="mt-0.5 text-[11px] text-white/75">
                  Limited-time store offers
                </p>
                <Link
                  href="/valuable-products"
                  className="mt-3 inline-flex h-8 w-full items-center justify-center rounded-xl bg-[#f5b81d] px-3 text-xs font-bold text-[#11213e]"
                >
                  Shop Now
                </Link>
              </div>
            </aside>
          </div>
        </section>

        {/* Recommended For You / All Products */}
        <section id="recommended" className="space-y-4 pb-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">
              Recommended For You ({filteredProducts.length})
            </h2>
            {selectedCategory !== "ALL" ? (
              <button
                type="button"
                onClick={() => setSelectedCategory("ALL")}
                className="text-xs font-medium text-primary hover:underline"
              >
                Clear filter
              </button>
            ) : null}
          </div>

          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-2xl border border-border bg-card"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-border bg-card p-10 text-center">
              <Package
                aria-hidden="true"
                className="mx-auto size-8 text-muted-foreground"
              />
              <p className="mt-2 text-sm font-medium text-foreground">
                No products found
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {products.length === 0
                  ? "No products have been published yet."
                  : "Try adjusting your search or category filter."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
              {filteredProducts.map((product) => {
                const primaryImage =
                  product.images?.find((img) => img.isPrimary)?.url ??
                  product.images?.[0]?.url;
                const price = product.variants?.[0]?.basePrice;

                return (
                  <article
                    key={product.id}
                    className="flex flex-col justify-between rounded-2xl border border-border bg-card p-3.5 transition-shadow hover:shadow-md"
                  >
                    <div>
                      <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-xl bg-muted/40">
                        {primaryImage ? (
                          <img
                            src={primaryImage}
                            alt={product.name}
                            className="size-full object-cover"
                          />
                        ) : (
                          <Package
                            aria-hidden="true"
                            className="size-8 text-muted-foreground/50"
                          />
                        )}
                        <span className="absolute right-2 top-2 rounded-md bg-background/90 px-1.5 py-0.5 text-[10px] font-bold text-foreground">
                          {product.condition}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleFavorite(product)}
                          aria-label={`Save ${product.name} to favorites`}
                          className={cn(
                            "absolute left-2 top-2 inline-flex size-7 items-center justify-center rounded-full bg-background/85 text-muted-foreground transition-colors hover:text-red-500",
                          )}
                        >
                          <Heart
                            aria-hidden="true"
                            className={cn(
                              "size-3.5",
                            )}
                          />
                        </button>
                      </div>

                      <p className="mt-3 truncate text-[11px] text-muted-foreground">
                        {product.category?.name ?? "Catalog"}
                        {product.brand?.name ? ` · ${product.brand.name}` : ""}
                      </p>
                      <h3 className="mt-0.5 line-clamp-2 text-xs font-semibold text-foreground">
                        {product.name}
                      </h3>
                      <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <p className="font-mono text-sm font-bold text-foreground">
                          {price !== undefined
                            ? `${price.toLocaleString()} DZD`
                            : "Contact store"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAddToCart(product)}
                      className="mt-3 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-xl border border-border bg-background text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      <ShoppingCart aria-hidden="true" className="size-3.5" />
                      <span>Add to Cart</span>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
