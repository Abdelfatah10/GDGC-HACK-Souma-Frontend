"use client";

import {
  Bell,
  Bookmark,
  CalendarClock,
  Compass,
  Heart,
  LayoutGrid,
  MapPin,
  PackageCheck,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  Trash2,
  Truck,
  User as UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AppNavbar } from "@/components/app-navbar";
import {
  AppSidebar,
  type SidebarNavGroup,
  type SidebarNavItem,
} from "@/components/app-sidebar";
import {
  AnimatedSidebarInset,
  AnimatedSidebarProvider,
} from "@/components/ui/animated-sidebar";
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
  User,
  Wilaya,
} from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  createAddressSchema,
  notificationPreferencesSchema,
  profileUpdateSchema,
} from "@/lib/validators";

const USER_QUICK_ITEMS: SidebarNavItem[] = [];

const USER_GROUPS: SidebarNavGroup[] = [
  {
    label: "Overview",
    items: [
      { label: "Dashboard", icon: LayoutGrid },
      { label: "Discover Deals", icon: Compass },
      { label: "Nearby Stores", icon: Store },
    ],
  },
  {
    label: "Shopping",
    items: [
      { label: "My Cart", icon: ShoppingCart },
      { label: "My Orders", icon: ShoppingBag },
      { label: "My Reservations", icon: CalendarClock },
      { label: "Track Deliveries", icon: Truck },
    ],
  },
  {
    label: "My Collections",
    items: [
      { label: "Favorites", icon: Heart },
      { label: "Watchlist", icon: Bookmark },
      { label: "Followed Stores", icon: PackageCheck },
    ],
  },
  {
    label: "Account",
    items: [
      { label: "My Addresses", icon: MapPin },
      { label: "My Reviews", icon: Star },
      { label: "Notifications", icon: Bell },
      { label: "Profile & Settings", icon: UserIcon },
    ],
  },
];

const PREF_LABELS: Array<{
  key: keyof Pick<
    NotificationPreference,
    | "pushEnabled"
    | "emailEnabled"
    | "dealsEnabled"
    | "priceDropsEnabled"
    | "orderUpdatesEnabled"
    | "aiRecommendationsEnabled"
  >;
  title: string;
  description: string;
}> = [
  {
    key: "pushEnabled",
    title: "Push notifications",
    description: "Receive real-time alerts in your browser or mobile app.",
  },
  {
    key: "emailEnabled",
    title: "Email notifications",
    description: "Get account activity and order summaries via email.",
  },
  {
    key: "dealsEnabled",
    title: "New deals",
    description: "Be notified when followed stores publish new deals.",
  },
  {
    key: "priceDropsEnabled",
    title: "Price drops",
    description: "Alerts when items on your watchlist drop in price.",
  },
  {
    key: "orderUpdatesEnabled",
    title: "Order & reservation updates",
    description: "Status changes for pickups, deliveries, and refunds.",
  },
  {
    key: "aiRecommendationsEnabled",
    title: "AI recommendations",
    description: "Personalized deal suggestions based on your preferences.",
  },
];

export function UserAccount() {
  const { toast } = useToast();
  const [active, setActive] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [prefs, setPrefs] = useState<NotificationPreference | null>(null);
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);

  // Live collections & shopping state
  const [deals, setDeals] = useState<Deal[]>([]);
  const [cart, setCart] = useState<Cart | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [favorites, setFavorites] = useState<Record<string, unknown>[]>([]);
  const [watchlists, setWatchlists] = useState<Record<string, unknown>[]>([]);
  const [followedStores, setFollowedStores] = useState<Record<string, unknown>[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Profile form state
  const [fullName, setFullName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // New address form state
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState("");
  const [addrFullName, setAddrFullName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrCommuneId, setAddrCommuneId] = useState("1601");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrPostalCode, setAddrPostalCode] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [meRes, addrRes, prefRes] = await Promise.all([
          usersApi.getMe(),
          usersApi.listAddresses(),
          usersApi.getNotificationPreferences(),
        ]);
        if (cancelled) return;
        setUser(meRes.data.user);
        setFullName(meRes.data.user.fullName);
        setAvatar(meRes.data.user.avatar ?? "");
        setAddrFullName(meRes.data.user.fullName);
        setAddrPhone(meRes.data.user.phone ?? "");
        setAddresses(Array.isArray(addrRes.data) ? addrRes.data : []);
        setPrefs(prefRes.data);
        setAuthError(null);

        // Fetch secondary user resources in background
        Promise.allSettled([
          dealsApi.listDeals({ limit: 12 }),
          shoppingApi.getCart(),
          shoppingApi.listOrders({ limit: 20 }),
          shoppingApi.listReservations({ limit: 20 }),
          engagementApi.listFavorites(),
          engagementApi.listWatchlists(),
          engagementApi.listFollowedStores(),
          engagementApi.listOwnReviews(),
          engagementApi.listNotifications({ limit: 20 }),
          locationsApi.listWilayas(),
        ]).then((results) => {
          if (cancelled) return;
          if (
            results[0].status === "fulfilled" &&
            Array.isArray(results[0].value.data.deals)
          )
            setDeals(results[0].value.data.deals);
          if (results[1].status === "fulfilled") setCart(results[1].value.data);
          if (results[2].status === "fulfilled" && Array.isArray(results[2].value.data))
            setOrders(results[2].value.data);
          if (results[3].status === "fulfilled" && Array.isArray(results[3].value.data))
            setReservations(results[3].value.data);
          if (results[4].status === "fulfilled" && Array.isArray(results[4].value.data))
            setFavorites(results[4].value.data);
          if (results[5].status === "fulfilled" && Array.isArray(results[5].value.data))
            setWatchlists(results[5].value.data);
          if (results[6].status === "fulfilled" && Array.isArray(results[6].value.data))
            setFollowedStores(results[6].value.data);
          if (results[7].status === "fulfilled" && Array.isArray(results[7].value.data))
            setReviews(results[7].value.data);
          if (results[8].status === "fulfilled" && Array.isArray(results[8].value.data))
            setNotifications(results[8].value.data);
          if (results[9].status === "fulfilled" && Array.isArray(results[9].value.data))
            setWilayas(results[9].value.data);
        });
      } catch (err) {
        if (!cancelled) {
          setAuthError(
            err instanceof ApiError
              ? err.message
              : "Sign in to load your account.",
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
  }, []);

  const handleSaveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = profileUpdateSchema.safeParse({
      fullName: fullName.trim() || undefined,
      avatar: avatar.trim() ? avatar.trim() : null,
    });

    if (!parsed.success) {
      toast.error(
        "Profile error",
        parsed.error.issues[0]?.message ?? "Invalid profile data.",
      );
      return;
    }

    setSavingProfile(true);
    try {
      const res = await usersApi.updateMe(parsed.data);
      setUser(res.data.user);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(
        "Update failed",
        err instanceof ApiError ? err.message : "Failed to update profile.",
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = createAddressSchema.safeParse({
      label: addrLabel.trim() || null,
      fullName: addrFullName,
      phone: addrPhone,
      communeId: Number(addrCommuneId),
      street: addrStreet.trim() || null,
      postalCode: addrPostalCode.trim() || null,
      isDefault: addresses.length === 0,
    });

    if (!parsed.success) {
      toast.error(
        "Address error",
        parsed.error.issues[0]?.message ?? "Invalid address.",
      );
      return;
    }

    try {
      const res = await usersApi.createAddress(parsed.data);
      setAddresses((prev) => [...prev, res.data]);
      toast.success("Address added");
      setShowAddAddress(false);
      setAddrLabel("");
      setAddrStreet("");
      setAddrPostalCode("");
    } catch (err) {
      toast.error(
        "Address error",
        err instanceof ApiError ? err.message : "Failed to add address.",
      );
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    try {
      await usersApi.deleteAddress(addressId);
      setAddresses((prev) => prev.filter((a) => a.id !== addressId));
      toast.success("Address removed");
    } catch (err) {
      toast.error(
        "Delete failed",
        err instanceof ApiError ? err.message : "Failed to delete address.",
      );
    }
  };

  const handleTogglePref = async (
    key: (typeof PREF_LABELS)[number]["key"],
  ) => {
    if (!prefs) return;
    const nextValue = !prefs[key];
    const parsed = notificationPreferencesSchema.safeParse({
      [key]: nextValue,
    });
    if (!parsed.success) return;

    setPrefs((prev) => (prev ? { ...prev, [key]: nextValue } : prev));

    try {
      const res = await usersApi.updateNotificationPreferences(parsed.data);
      setPrefs(res.data);
      toast.success("Preferences saved");
    } catch (err) {
      setPrefs((prev) => (prev ? { ...prev, [key]: !nextValue } : prev));
      toast.error(
        "Update failed",
        err instanceof ApiError ? err.message : "Failed to save preference.",
      );
    }
  };

  const displayName = user?.fullName ?? "Guest";
  const initials = user
    ? displayName
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  return (
    <div className="w-full p-2 sm:p-4">
      <AnimatedSidebarProvider className="h-[calc(100svh-1rem)] min-h-0 overflow-hidden rounded-2xl border border-border bg-background sm:h-[calc(100svh-2rem)]">
        <AppSidebar
          active={active}
          onSelect={setActive}
          workspaceName="User Dashboard"
          quickItems={USER_QUICK_ITEMS}
          groups={USER_GROUPS}
          className="h-full min-h-0"
          user={{
            initials,
            name: displayName,
            email: user?.email ?? user?.phone ?? "Not signed in",
          }}
        />

        <AnimatedSidebarInset className="h-full min-h-0 bg-background">
          <AppNavbar title={active} />

          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain p-4 sm:p-6">
            {loading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-28 animate-pulse rounded-2xl border border-border bg-muted/40"
                  />
                ))}
              </div>
            ) : authError || !user ? (
              <div className="max-w-lg rounded-2xl border border-border bg-card p-6">
                <h2 className="text-base font-semibold text-foreground">
                  Sign in required
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {authError || "Please sign in to access your user dashboard."}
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
            ) : active === "Profile & Settings" ? (
              <section className="max-w-2xl space-y-6">
                <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                  <div className="flex items-center gap-4 border-border border-b pb-5">
                    <div className="grid size-14 shrink-0 place-items-center rounded-full bg-primary/15 text-base font-semibold text-primary">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <h2 className="truncate text-lg font-semibold text-foreground">
                        {user.fullName}
                      </h2>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email ?? user.phone} · Role: {user.role}
                      </p>
                    </div>
                  </div>

                  <form
                    onSubmit={handleSaveProfile}
                    className="mt-5 flex flex-col gap-4"
                  >
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="user-fullname"
                        className="text-sm font-medium text-foreground"
                      >
                        Full name
                      </label>
                      <input
                        id="user-fullname"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        required
                        className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="user-avatar"
                        className="text-sm font-medium text-foreground"
                      >
                        Avatar URL
                      </label>
                      <input
                        id="user-avatar"
                        type="url"
                        placeholder="https://example.com/avatar.png"
                        value={avatar}
                        onChange={(e) => setAvatar(e.target.value)}
                        className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="mt-1 inline-flex h-10 w-fit items-center justify-center rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      {savingProfile ? "Saving..." : "Save changes"}
                    </button>
                  </form>
                </div>

                <div className="space-y-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
                  <h2 className="text-base font-semibold text-foreground">
                    Security &amp; Verification
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href="/reset-password"
                      className="inline-flex h-9 items-center rounded-xl border border-border px-4 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      Change password
                    </Link>
                    <Link
                      href="/verify-email"
                      className="inline-flex h-9 items-center rounded-xl border border-border px-4 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                    >
                      Verify email
                    </Link>
                  </div>
                </div>
              </section>
            ) : active === "My Addresses" ? (
              <section className="max-w-3xl space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      My Addresses
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {wilayas.length} wilayas available.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddAddress((v) => !v)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 text-xs font-medium text-primary-foreground"
                  >
                    <Plus aria-hidden="true" className="size-3.5" />
                    <span>Add address</span>
                  </button>
                </div>

                {showAddAddress ? (
                  <form
                    onSubmit={handleAddAddress}
                    className="grid gap-3 rounded-2xl border border-border bg-muted/20 p-4 sm:grid-cols-2"
                  >
                    <input
                      type="text"
                      placeholder="Label (e.g. Home)"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      className="h-9 rounded-xl border border-border bg-background px-3 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Recipient full name"
                      required
                      value={addrFullName}
                      onChange={(e) => setAddrFullName(e.target.value)}
                      className="h-9 rounded-xl border border-border bg-background px-3 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Phone (+213...)"
                      required
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      className="h-9 rounded-xl border border-border bg-background px-3 text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Commune ID"
                      required
                      value={addrCommuneId}
                      onChange={(e) => setAddrCommuneId(e.target.value)}
                      className="h-9 rounded-xl border border-border bg-background px-3 text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Street address"
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      className="h-9 rounded-xl border border-border bg-background px-3 text-xs sm:col-span-2"
                    />
                    <input
                      type="text"
                      placeholder="Postal code"
                      value={addrPostalCode}
                      onChange={(e) => setAddrPostalCode(e.target.value)}
                      className="h-9 rounded-xl border border-border bg-background px-3 text-xs"
                    />
                    <div className="flex gap-2 sm:col-span-2">
                      <button
                        type="submit"
                        className="h-9 rounded-xl bg-primary px-4 text-xs font-medium text-primary-foreground"
                      >
                        Save address
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddAddress(false)}
                        className="h-9 rounded-xl border border-border px-4 text-xs font-medium hover:bg-muted"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : null}

                {addresses.length === 0 ? (
                  <p className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground">
                    No saved addresses yet.
                  </p>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="flex flex-col justify-between rounded-2xl border border-border bg-card p-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-foreground">
                              {addr.label || "Address"}
                            </span>
                            {addr.isDefault ? (
                              <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium">
                                Default
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1.5 text-xs text-foreground">
                            {addr.fullName} · {addr.phone}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {addr.street || "No street"} (Commune #{addr.communeId})
                          </p>
                        </div>

                        <div className="mt-4 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-red-500"
                          >
                            <Trash2 aria-hidden="true" className="size-3.5" />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : active === "Notifications" ? (
              <section className="max-w-2xl space-y-6">
                {prefs ? (
                  <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                    <h2 className="border-border border-b pb-4 text-base font-semibold text-foreground">
                      Notification Preferences
                    </h2>
                    <div className="divide-y divide-border">
                      {PREF_LABELS.map(({ key, title, description }) => (
                        <div
                          key={key}
                          className="flex items-center justify-between gap-4 py-4 last:pb-0"
                        >
                          <div>
                            <p className="text-sm font-medium text-foreground">
                              {title}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {description}
                            </p>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={prefs[key]}
                            onClick={() => handleTogglePref(key)}
                            className={cn(
                              "relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors",
                              prefs[key] ? "bg-primary" : "bg-muted",
                            )}
                          >
                            <span
                              className={cn(
                                "pointer-events-none inline-block size-5 rounded-full bg-background shadow-sm transition-transform",
                                prefs[key] ? "translate-x-5" : "translate-x-0.5",
                              )}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                <div className="rounded-2xl border border-border bg-card p-5">
                  <h3 className="text-sm font-semibold text-foreground">
                    Recent Notifications ({notifications.length})
                  </h3>
                  {notifications.length === 0 ? (
                    <p className="mt-2 text-xs text-muted-foreground">
                      No notifications yet.
                    </p>
                  ) : (
                    <div className="mt-3 divide-y divide-border">
                      {notifications.map((n) => (
                        <div key={n.id} className="py-2.5 text-xs">
                          <p className="font-medium text-foreground">{n.title}</p>
                          <p className="text-muted-foreground">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            ) : active === "My Orders" ? (
              <section className="space-y-4">
                <h2 className="text-base font-semibold text-foreground">
                  My Orders ({orders.length})
                </h2>
                {orders.length === 0 ? (
                  <p className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground">
                    You have no orders yet.
                  </p>
                ) : (
                  <div className="divide-y divide-border rounded-2xl border border-border bg-card px-5">
                    {orders.map((o) => (
                      <div key={o.id} className="flex items-center justify-between py-3.5 text-xs">
                        <div>
                          <p className="font-mono font-medium text-foreground">{o.id}</p>
                          <p className="text-muted-foreground">
                            {o.fulfillmentMethod} · {o.paymentMethod}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-semibold text-foreground">
                            {o.totalAmount.toLocaleString()} DZD
                          </p>
                          <p className="text-muted-foreground">{o.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : active === "My Cart" ? (
              <section className="space-y-4">
                <h2 className="text-base font-semibold text-foreground">
                  My Cart ({cart?.items?.length ?? 0} items)
                </h2>
                {!cart || cart.items.length === 0 ? (
                  <p className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground">
                    Your cart is empty.
                  </p>
                ) : (
                  <div className="divide-y divide-border rounded-2xl border border-border bg-card px-5">
                    {cart.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between py-3.5 text-xs">
                        <span className="font-mono text-foreground">{item.variantId}</span>
                        <span className="text-muted-foreground">Qty: {item.quantity}</span>
                        <span className="font-mono font-medium text-foreground">
                          {item.unitPrice.toLocaleString()} DZD
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : active === "My Reservations" ? (
              <section className="space-y-4">
                <h2 className="text-base font-semibold text-foreground">
                  My Reservations ({reservations.length})
                </h2>
                {reservations.length === 0 ? (
                  <p className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground">
                    No reservations found.
                  </p>
                ) : (
                  <div className="divide-y divide-border rounded-2xl border border-border bg-card px-5">
                    {reservations.map((r) => (
                      <div key={r.id} className="flex items-center justify-between py-3.5 text-xs">
                        <span className="font-mono text-foreground">{r.id}</span>
                        <span className="text-muted-foreground">{r.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : active === "Discover Deals" ? (
              <section className="space-y-4">
                <h2 className="text-base font-semibold text-foreground">
                  Discover Deals ({deals.length})
                </h2>
                {deals.length === 0 ? (
                  <p className="rounded-2xl border border-border bg-card p-6 text-xs text-muted-foreground">
                    No active deals right now.
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {deals.map((d) => (
                      <div key={d.id} className="rounded-2xl border border-border bg-card p-4">
                        <p className="text-xs font-medium text-primary">{d.type}</p>
                        <h3 className="mt-1 text-sm font-semibold text-foreground">{d.title}</h3>
                        <p className="mt-1 text-xs text-muted-foreground">{d.status}</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ) : (
              <section className="space-y-4">
                <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                  <p className="text-xs font-medium text-muted-foreground">
                    Welcome back, {user.fullName}
                  </p>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                    {active}
                  </h2>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: "Orders", value: String(orders.length) },
                    { label: "Reservations", value: String(reservations.length) },
                    { label: "Favorites", value: String(favorites.length) },
                    { label: "Watchlist", value: String(watchlists.length) },
                    { label: "Followed Stores", value: String(followedStores.length) },
                    { label: "Reviews", value: String(reviews.length) },
                    { label: "Saved Addresses", value: String(addresses.length) },
                    { label: "Notifications", value: String(notifications.length) },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-border bg-card p-4"
                    >
                      <p className="text-xs text-muted-foreground">
                        {stat.label}
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-foreground">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        </AnimatedSidebarInset>
      </AnimatedSidebarProvider>
    </div>
  );
}
