"use client";

import { Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { DataCard, SectionHeader, StatusBadge } from "@/components/dashboard/dashboard-shared";
import { useToast } from "@/components/ui/toast";
import {
  ApiError,
  dealsApi,
  engagementApi,
  locationsApi,
  shoppingApi,
  usersApi,
} from "@/lib/api";
import type {
  Address,
  Cart,
  Deal,
  Notification,
  NotificationPreference,
  Order,
  Reservation,
  Review,
  Wilaya,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  createAddressSchema,
  notificationPreferencesSchema,
  profileUpdateSchema,
} from "@/lib/validators";

function AuthPrompt() {
  return (
    <div className="max-w-lg rounded-2xl border border-border bg-card p-6">
      <h2 className="text-base font-semibold text-foreground">
        Sign in required
      </h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Please sign in to access your personal dashboard.
      </p>
      <div className="mt-4 flex gap-2">
        <Link
          href="/login"
          className="inline-flex h-9 items-center rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground"
        >
          Sign in
        </Link>
        <Link
          href="/products"
          className="inline-flex h-9 items-center rounded-xl border border-border px-4 text-xs font-medium text-foreground hover:bg-muted"
        >
          Browse products
        </Link>
      </div>
    </div>
  );
}

export function UserOverviewSection() {
  const { user, loading } = useAuth();
  const [counts, setCounts] = useState({
    orders: 0,
    reservations: 0,
    favorites: 0,
    watchlist: 0,
    followedStores: 0,
    reviews: 0,
    addresses: 0,
    notifications: 0,
  });

  useEffect(() => {
    if (!user) return;
    Promise.allSettled([
      shoppingApi.listOrders({ limit: 50 }),
      shoppingApi.listReservations({ limit: 50 }),
      engagementApi.listFavorites(),
      engagementApi.listWatchlists(),
      engagementApi.listFollowedStores(),
      engagementApi.listOwnReviews(),
      usersApi.listAddresses(),
      engagementApi.listNotifications({ limit: 50 }),
    ]).then((res) => {
      setCounts({
        orders: res[0].status === "fulfilled" && Array.isArray(res[0].value.data) ? res[0].value.data.length : 0,
        reservations: res[1].status === "fulfilled" && Array.isArray(res[1].value.data) ? res[1].value.data.length : 0,
        favorites: res[2].status === "fulfilled" && Array.isArray(res[2].value.data) ? res[2].value.data.length : 0,
        watchlist: res[3].status === "fulfilled" && Array.isArray(res[3].value.data) ? res[3].value.data.length : 0,
        followedStores: res[4].status === "fulfilled" && Array.isArray(res[4].value.data) ? res[4].value.data.length : 0,
        reviews: res[5].status === "fulfilled" && Array.isArray(res[5].value.data) ? res[5].value.data.length : 0,
        addresses: res[6].status === "fulfilled" && Array.isArray(res[6].value.data) ? res[6].value.data.length : 0,
        notifications: res[7].status === "fulfilled" && Array.isArray(res[7].value.data) ? res[7].value.data.length : 0,
      });
    });
  }, [user]);

  if (loading) {
    return <div className="h-32 animate-pulse rounded-2xl border border-border bg-muted/40" />;
  }
  if (!user) return <AuthPrompt />;

  return (
    <div className="space-y-6">
      <SectionHeader
        title={`Welcome back, ${user.fullName}`}
        description="Your orders, reservations, collections, and account overview."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Orders", value: counts.orders, href: "/user/orders" },
          { label: "Reservations", value: counts.reservations, href: "/user/reservations" },
          { label: "Favorites", value: counts.favorites, href: "/user/favorites" },
          { label: "Watchlist", value: counts.watchlist, href: "/user/watchlist" },
          { label: "Followed Stores", value: counts.followedStores, href: "/user/followed-stores" },
          { label: "Reviews", value: counts.reviews, href: "/user/reviews" },
          { label: "Saved Addresses", value: counts.addresses, href: "/user/addresses" },
          { label: "Notifications", value: counts.notifications, href: "/user/notifications" },
        ].map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/40"
          >
            <p className="text-xs text-muted-foreground">{item.label}</p>
            <p className="mt-2 text-2xl font-semibold text-foreground">
              {item.value}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function UserDealsSection() {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dealsApi
      .listDeals({ limit: 24 })
      .then((res) =>
        setDeals(Array.isArray(res.data.deals) ? res.data.deals : []),
      )
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Discover Deals"
        description="Active offers and flash discounts across Souma."
      />
      {loading ? (
        <p className="text-xs text-muted-foreground">Loading deals...</p>
      ) : deals.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground">
          No active deals right now.
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {deals.map((d) => (
            <div key={d.id} className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <StatusBadge label={d.type} tone="primary" />
                {d.discountPercent ? (
                  <StatusBadge label={`-${d.discountPercent}%`} tone="success" />
                ) : null}
              </div>
              <h3 className="mt-3 text-sm font-semibold text-foreground">{d.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                {d.description || "Special store offer."}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function UserStoresSection() {
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);

  useEffect(() => {
    locationsApi
      .listWilayas()
      .then((res) => setWilayas(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Nearby Stores"
        description={`Browse verified stores across ${wilayas.length || 58} wilayas.`}
      />
      <DataCard title="Available Regions" subtitle="Select a location in Discover Deals or Products">
        <div className="flex flex-wrap gap-2 p-5">
          {wilayas.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Location directory will appear when connected to the Backend API.
            </p>
          ) : (
            wilayas.slice(0, 18).map((w) => (
              <span
                key={w.id}
                className="rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-foreground"
              >
                {w.id} · {w.name}
              </span>
            ))
          )}
        </div>
      </DataCard>
    </div>
  );
}

export function UserCartSection() {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    let cancelled = false;

    async function loadCart() {
      setLoading(true);
      setError(null);
      setCart(null);
      try {
        if (user) {
          const res = await shoppingApi.getCart();
          if (!cancelled) setCart(res.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load your cart.",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadCart();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user]);

  const cartItemCount =
    cart?.items.reduce((count, item) => count + item.quantity, 0) ?? 0;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My Cart"
        description="Items ready for checkout."
      />
      <DataCard title={`Cart Items (${cartItemCount})`}>
        {loading ? (
          <p className="p-5 text-xs text-muted-foreground">Loading...</p>
        ) : (
          <>
            {error ? (
              <p role="alert" className="border-b border-border px-5 py-3 text-xs text-destructive">
                {error}
              </p>
            ) : null}
            {cart?.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 text-xs"
              >
                <span className="min-w-0 truncate font-mono text-foreground">
                  {item.variantId}
                </span>
                <span className="shrink-0 text-muted-foreground">
                  Qty: {item.quantity}
                </span>
                <span className="shrink-0 font-mono font-semibold text-foreground">
                  {(item.unitPrice * item.quantity).toLocaleString()} DZD
                </span>
              </div>
            ))}
            {cartItemCount === 0 && !error ? (
              <div className="p-5 text-xs text-muted-foreground">
                <p>Your cart is empty.</p>
                <Link
                  href="/products"
                  className="mt-3 inline-flex h-9 items-center rounded-xl bg-primary px-4 font-medium text-primary-foreground"
                >
                  Browse products
                </Link>
              </div>
            ) : null}
          </>
        )}
      </DataCard>
    </div>
  );
}

export function UserOrdersSection() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    shoppingApi
      .listOrders({ limit: 30 })
      .then((res) => setOrders(Array.isArray(res.data) ? res.data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My Orders"
        description="Track your order history and fulfillment status."
      />
      <DataCard title={`Orders (${orders.length})`}>
        {loading ? (
          <p className="p-5 text-xs text-muted-foreground">Loading...</p>
        ) : orders.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">No orders yet.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {orders.map((o) => (
              <div key={o.id} className="flex items-center justify-between py-3.5 text-xs">
                <div>
                  <p className="font-mono font-medium text-foreground">{o.id}</p>
                  <p className="text-muted-foreground">
                    {o.fulfillmentMethod} · {o.paymentMethod}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge label={o.status} tone="primary" />
                  <span className="font-mono font-semibold text-foreground">
                    {o.totalAmount.toLocaleString()} DZD
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function UserReservationsSection() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    shoppingApi
      .listReservations({ limit: 30 })
      .then((res) => setReservations(Array.isArray(res.data) ? res.data : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My Reservations"
        description="Active in-store holds and pickup deadlines."
      />
      <DataCard title={`Reservations (${reservations.length})`}>
        {loading ? (
          <p className="p-5 text-xs text-muted-foreground">Loading...</p>
        ) : reservations.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">No reservations found.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {reservations.map((r) => (
              <div key={r.id} className="flex items-center justify-between py-3.5 text-xs">
                <div>
                  <p className="font-mono font-medium text-foreground">{r.id}</p>
                  <p className="text-muted-foreground">
                    Expires {new Date(r.expiresAt).toLocaleString()}
                  </p>
                </div>
                <StatusBadge label={r.status} tone="primary" />
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function UserDeliveriesSection() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    shoppingApi
      .listOrders({ limit: 20 })
      .then((res) =>
        setOrders(
          Array.isArray(res.data)
            ? res.data.filter((o) => o.fulfillmentMethod === "DELIVERY")
            : [],
        ),
      )
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Track Deliveries"
        description="Follow courier shipments for your delivery orders."
      />
      <DataCard title={`Delivery Orders (${orders.length})`}>
        {orders.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">No delivery orders yet.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {orders.map((o) => (
              <div key={o.id} className="flex items-center justify-between py-3.5 text-xs">
                <span className="font-mono text-foreground">{o.id}</span>
                <StatusBadge label={o.status} tone="primary" />
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function UserFavoritesSection() {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    engagementApi
      .listFavorites()
      .then((res) => setItems(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Favorites"
        description="Products you have saved."
      />
      <DataCard title={`Saved Favorites (${items.length})`}>
        {items.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">No favorite products yet.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {items.map((item, i) => (
              <div key={String(item.id ?? i)} className="py-3 text-xs text-foreground">
                {String(item.productId ?? item.id ?? i)}
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function UserWatchlistSection() {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    engagementApi
      .listWatchlists()
      .then((res) => setItems(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Watchlist"
        description="Price-drop alerts for tracked products and categories."
      />
      <DataCard title={`Watchlist (${items.length})`}>
        {items.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">Your watchlist is empty.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {items.map((item, i) => (
              <div key={String(item.id ?? i)} className="py-3 text-xs text-foreground">
                {String(item.id ?? i)}
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function UserFollowedStoresSection() {
  const [items, setItems] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    engagementApi
      .listFollowedStores()
      .then((res) => setItems(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Followed Stores"
        description="Stores you follow for new deals and restocks."
      />
      <DataCard title={`Followed Stores (${items.length})`}>
        {items.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">Not following any stores yet.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {items.map((item, i) => (
              <div key={String(item.id ?? i)} className="py-3 text-xs text-foreground">
                {String(item.storeId ?? item.id ?? i)}
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function UserAddressesSection() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [label, setLabel] = useState("");
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [communeId, setCommuneId] = useState("1601");
  const [street, setStreet] = useState("");
  const [postalCode, setPostalCode] = useState("");

  useEffect(() => {
    usersApi
      .listAddresses()
      .then((res) => setAddresses(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  }, []);

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = createAddressSchema.safeParse({
      label: label.trim() || null,
      fullName,
      phone,
      communeId: Number(communeId),
      street: street.trim() || null,
      postalCode: postalCode.trim() || null,
      isDefault: addresses.length === 0,
    });
    if (!parsed.success) {
      toast.error("Address error", parsed.error.issues[0]?.message ?? "Invalid address.");
      return;
    }
    try {
      const res = await usersApi.createAddress(parsed.data);
      setAddresses((prev) => [...prev, res.data]);
      toast.success("Address added");
      setShowAdd(false);
      setLabel("");
      setStreet("");
      setPostalCode("");
    } catch (err) {
      toast.error("Address error", err instanceof ApiError ? err.message : "Failed to add address.");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await usersApi.deleteAddress(id);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      toast.success("Address removed");
    } catch (err) {
      toast.error("Delete failed", err instanceof ApiError ? err.message : "Failed to delete address.");
    }
  };

  return (
    <div className="max-w-3xl space-y-4">
      <SectionHeader
        title="My Addresses"
        description="Manage saved delivery addresses."
        action={
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground"
          >
            <Plus aria-hidden="true" className="size-3.5" />
            <span>Add address</span>
          </button>
        }
      />

      {showAdd ? (
        <form onSubmit={handleAdd} className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2">
          <input type="text" placeholder="Label (e.g. Home)" value={label} onChange={(e) => setLabel(e.target.value)} className="h-9 rounded-xl border border-border bg-background px-3 text-xs" />
          <input type="text" placeholder="Full name" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-9 rounded-xl border border-border bg-background px-3 text-xs" />
          <input type="text" placeholder="Phone (+213...)" required value={phone} onChange={(e) => setPhone(e.target.value)} className="h-9 rounded-xl border border-border bg-background px-3 text-xs" />
          <input type="number" placeholder="Commune ID" required value={communeId} onChange={(e) => setCommuneId(e.target.value)} className="h-9 rounded-xl border border-border bg-background px-3 text-xs" />
          <input type="text" placeholder="Street" value={street} onChange={(e) => setStreet(e.target.value)} className="h-9 rounded-xl border border-border bg-background px-3 text-xs sm:col-span-2" />
          <input type="text" placeholder="Postal code" value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="h-9 rounded-xl border border-border bg-background px-3 text-xs" />
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="h-9 rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground">Save</button>
            <button type="button" onClick={() => setShowAdd(false)} className="h-9 rounded-xl border border-border px-4 text-xs font-medium hover:bg-muted">Cancel</button>
          </div>
        </form>
      ) : null}

      {addresses.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground">No saved addresses yet.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {addresses.map((addr) => (
            <div key={addr.id} className="flex flex-col justify-between rounded-2xl border border-border bg-card p-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">{addr.label || "Address"}</span>
                  {addr.isDefault ? <StatusBadge label="Default" tone="primary" /> : null}
                </div>
                <p className="mt-1.5 text-xs text-foreground">{addr.fullName} · {addr.phone}</p>
                <p className="mt-1 text-xs text-muted-foreground">{addr.street || `Commune #${addr.communeId}`}</p>
              </div>
              <div className="mt-4 flex justify-end">
                <button type="button" onClick={() => handleDelete(addr.id)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-red-500">
                  <Trash2 aria-hidden="true" className="size-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function UserReviewsSection() {
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    engagementApi
      .listOwnReviews()
      .then((res) => setReviews(Array.isArray(res.data) ? res.data : []))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <SectionHeader title="My Reviews" description="Reviews you have posted on stores." />
      <DataCard title={`Reviews (${reviews.length})`}>
        {reviews.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">You haven&apos;t posted any reviews yet.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {reviews.map((r) => (
              <div key={r.id} className="py-3.5 text-xs">
                <p className="font-semibold text-foreground">{r.rating}.0 ★</p>
                <p className="mt-1 text-muted-foreground">{r.comment || "No comment"}</p>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function UserNotificationsSection() {
  const { toast } = useToast();
  const [prefs, setPrefs] = useState<NotificationPreference | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    usersApi.getNotificationPreferences().then((res) => setPrefs(res.data)).catch(() => {});
    engagementApi.listNotifications({ limit: 20 }).then((res) => setNotifications(Array.isArray(res.data) ? res.data : [])).catch(() => {});
  }, []);

  const togglePref = async (key: keyof Pick<NotificationPreference, "pushEnabled" | "emailEnabled" | "dealsEnabled" | "priceDropsEnabled" | "orderUpdatesEnabled" | "aiRecommendationsEnabled">) => {
    if (!prefs) return;
    const next = !prefs[key];
    const parsed = notificationPreferencesSchema.safeParse({ [key]: next });
    if (!parsed.success) return;
    setPrefs((p) => (p ? { ...p, [key]: next } : p));
    try {
      const res = await usersApi.updateNotificationPreferences(parsed.data);
      setPrefs(res.data);
      toast.success("Preferences saved");
    } catch (err) {
      setPrefs((p) => (p ? { ...p, [key]: !next } : p));
      toast.error("Update failed", err instanceof ApiError ? err.message : "Failed to save preference.");
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      {prefs ? (
        <DataCard title="Notification Preferences">
          <div className="divide-y divide-border px-5">
            {(["pushEnabled", "emailEnabled", "dealsEnabled", "priceDropsEnabled", "orderUpdatesEnabled", "aiRecommendationsEnabled"] as const).map((key) => (
              <div key={key} className="flex items-center justify-between py-3.5">
                <span className="text-xs font-medium text-foreground">{key}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={prefs[key]}
                  onClick={() => togglePref(key)}
                  className={cn("relative inline-flex h-6 w-11 rounded-full transition-colors", prefs[key] ? "bg-primary" : "bg-muted")}
                >
                  <span className={cn("size-5 rounded-full bg-background shadow-sm transition-transform", prefs[key] ? "translate-x-5" : "translate-x-0.5")} />
                </button>
              </div>
            ))}
          </div>
        </DataCard>
      ) : null}

      <DataCard title={`Recent Notifications (${notifications.length})`}>
        {notifications.length === 0 ? (
          <p className="p-5 text-xs text-muted-foreground">No notifications yet.</p>
        ) : (
          <div className="divide-y divide-border px-5">
            {notifications.map((n) => (
              <div key={n.id} className="py-3 text-xs">
                <p className="font-medium text-foreground">{n.title}</p>
                <p className="text-muted-foreground">{n.message}</p>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}

export function UserSettingsSection() {
  const { user, setUser } = useAuth();
  const { toast } = useToast();
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [avatar, setAvatar] = useState(user?.avatar ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setAvatar(user.avatar ?? "");
    }
  }, [user]);

  if (!user) return <AuthPrompt />;

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = profileUpdateSchema.safeParse({
      fullName: fullName.trim() || undefined,
      avatar: avatar.trim() ? avatar.trim() : null,
    });
    if (!parsed.success) {
      toast.error("Profile error", parsed.error.issues[0]?.message ?? "Invalid profile.");
      return;
    }
    setSaving(true);
    try {
      const res = await usersApi.updateMe(parsed.data);
      setUser(res.data.user);
      toast.success("Profile updated");
    } catch (err) {
      toast.error("Update failed", err instanceof ApiError ? err.message : "Failed to update.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <SectionHeader title="Profile & Settings" description="Update your personal details and security settings." />
      <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="u-name" className="text-xs font-medium text-foreground">Full name</label>
          <input id="u-name" type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-10 rounded-xl border border-border bg-background px-3 text-sm" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="u-avatar" className="text-xs font-medium text-foreground">Avatar URL</label>
          <input id="u-avatar" type="url" value={avatar} onChange={(e) => setAvatar(e.target.value)} className="h-10 rounded-xl border border-border bg-background px-3 text-sm" />
        </div>
        <button type="submit" disabled={saving} className="h-9 rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground">
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>
    </div>
  );
}
