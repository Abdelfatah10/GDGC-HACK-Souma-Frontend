"use client";

import {
  Bell,
  Bookmark,
  CalendarClock,
  CheckCircle2,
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
import { ApiError, locationsApi, usersApi } from "@/lib/api";
import type {
  Address,
  NotificationPreference,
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

const DEMO_USER: User = {
  id: "demo-user-id",
  fullName: "Ava Stone",
  email: "ava@souma.app",
  phone: "+213555012345",
  avatar: null,
  authProvider: "LOCAL",
  role: "USER",
  status: "ACTIVE",
  emailVerifiedAt: new Date().toISOString(),
  phoneVerifiedAt: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const DEMO_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    userId: "demo-user-id",
    label: "Home",
    fullName: "Ava Stone",
    phone: "+213555012345",
    communeId: 1601,
    street: "12 Rue Didouche Mourad",
    postalCode: "16000",
    latitude: null,
    longitude: null,
    isDefault: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const DEMO_PREFS: NotificationPreference = {
  id: "pref-1",
  userId: "demo-user-id",
  pushEnabled: true,
  emailEnabled: true,
  dealsEnabled: true,
  priceDropsEnabled: true,
  orderUpdatesEnabled: true,
  aiRecommendationsEnabled: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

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
  const [active, setActive] = useState("Dashboard");
  const [user, setUser] = useState<User>(DEMO_USER);
  const [addresses, setAddresses] = useState<Address[]>(DEMO_ADDRESSES);
  const [prefs, setPrefs] = useState<NotificationPreference>(DEMO_PREFS);
  const [wilayas, setWilayas] = useState<Wilaya[]>([]);
  const [isDemoMode, setIsDemoMode] = useState(false);

  // Profile form state
  const [fullName, setFullName] = useState(DEMO_USER.fullName);
  const [avatar, setAvatar] = useState("");
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // New address form state
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState("");
  const [addrFullName, setAddrFullName] = useState(DEMO_USER.fullName);
  const [addrPhone, setAddrPhone] = useState(DEMO_USER.phone ?? "");
  const [addrCommuneId, setAddrCommuneId] = useState("1601");
  const [addrStreet, setAddrStreet] = useState("");
  const [addrPostalCode, setAddrPostalCode] = useState("");
  const [addrErr, setAddrErr] = useState<string | null>(null);

  const [prefsMsg, setPrefsMsg] = useState<string | null>(null);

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
        setAddresses(addrRes.data);
        setPrefs(prefRes.data);
        setIsDemoMode(false);
      } catch {
        if (!cancelled) setIsDemoMode(true);
      }

      try {
        const wilayasRes = await locationsApi.listWilayas();
        if (!cancelled) setWilayas(wilayasRes.data);
      } catch {
        // Optional when backend is offline
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSaveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProfileMsg(null);
    setProfileErr(null);

    const parsed = profileUpdateSchema.safeParse({
      fullName: fullName.trim() || undefined,
      avatar: avatar.trim() ? avatar.trim() : null,
    });

    if (!parsed.success) {
      setProfileErr(parsed.error.issues[0]?.message ?? "Invalid profile data.");
      return;
    }

    setSavingProfile(true);
    try {
      if (isDemoMode) {
        setUser((prev) => ({
          ...prev,
          fullName: parsed.data.fullName ?? prev.fullName,
          avatar:
            parsed.data.avatar !== undefined ? parsed.data.avatar : prev.avatar,
        }));
        setProfileMsg("Profile updated (demo mode).");
      } else {
        const res = await usersApi.updateMe(parsed.data);
        setUser(res.data.user);
        setProfileMsg("Profile updated.");
      }
    } catch (err) {
      setProfileErr(
        err instanceof ApiError ? err.message : "Failed to update profile.",
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAddrErr(null);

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
      setAddrErr(parsed.error.issues[0]?.message ?? "Invalid address.");
      return;
    }

    try {
      if (isDemoMode) {
        const newAddr: Address = {
          id: `addr-${Date.now()}`,
          userId: user.id,
          label: parsed.data.label ?? null,
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
          communeId: parsed.data.communeId,
          street: parsed.data.street ?? null,
          postalCode: parsed.data.postalCode ?? null,
          latitude: null,
          longitude: null,
          isDefault: Boolean(parsed.data.isDefault),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        setAddresses((prev) => [...prev, newAddr]);
      } else {
        const res = await usersApi.createAddress(parsed.data);
        setAddresses((prev) => [...prev, res.data]);
      }

      setShowAddAddress(false);
      setAddrLabel("");
      setAddrStreet("");
      setAddrPostalCode("");
    } catch (err) {
      setAddrErr(
        err instanceof ApiError ? err.message : "Failed to add address.",
      );
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    if (isDemoMode) {
      setAddresses((prev) => prev.filter((a) => a.id !== addressId));
      return;
    }
    try {
      await usersApi.deleteAddress(addressId);
      setAddresses((prev) => prev.filter((a) => a.id !== addressId));
    } catch {
      // Keep UI consistent if request fails
    }
  };

  const handleTogglePref = async (
    key: (typeof PREF_LABELS)[number]["key"],
  ) => {
    const nextValue = !prefs[key];
    const parsed = notificationPreferencesSchema.safeParse({
      [key]: nextValue,
    });
    if (!parsed.success) return;

    setPrefs((prev) => ({ ...prev, [key]: nextValue }));
    setPrefsMsg(null);

    if (isDemoMode) {
      setPrefsMsg("Preferences saved (demo mode).");
      return;
    }

    try {
      const res = await usersApi.updateNotificationPreferences(parsed.data);
      setPrefs(res.data);
      setPrefsMsg("Preferences saved.");
    } catch {
      setPrefs((prev) => ({ ...prev, [key]: !nextValue }));
    }
  };

  const initials = user.fullName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="w-full p-2 sm:p-4">
      <AnimatedSidebarProvider className="h-[calc(100svh-1rem)] min-h-0 overflow-hidden rounded-2xl border border-foreground/[0.08] bg-background sm:h-[calc(100svh-2rem)]">
        <AppSidebar
          active={active}
          onSelect={setActive}
          workspaceName="User Dashboard"
          quickItems={USER_QUICK_ITEMS}
          groups={USER_GROUPS}
          className="h-full min-h-0"
          user={{
            initials: initials || "US",
            name: user.fullName,
            email: user.email ?? user.phone ?? "user@souma.app",
          }}
        />

        <AnimatedSidebarInset className="h-full min-h-0 bg-background">
          <AppNavbar
            title={active}
            actions={
              <Link
                href="/dashboard"
                className="hidden h-8 items-center rounded-lg border border-border px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted sm:inline-flex"
              >
                Merchant View
              </Link>
            }
          />

          <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain p-4 sm:p-6">
            {isDemoMode ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/50 px-4 py-2.5 text-xs text-muted-foreground">
                <span>
                  Showing local preview data. Sign in with the Backend API
                  running to sync live account data.
                </span>
                <Link
                  href="/login"
                  className="font-medium text-foreground underline-offset-4 hover:underline"
                >
                  Sign in
                </Link>
              </div>
            ) : null}

            {active === "Profile & Settings" ? (
              <section className="max-w-2xl space-y-6">
                <div className="rounded-2xl border border-border bg-background p-5 sm:p-6">
                  <div className="flex items-center gap-4 border-border border-b pb-5">
                    <div className="grid size-14 shrink-0 place-items-center rounded-full bg-[#d5ff66] text-base font-semibold text-[#172000]">
                      {initials || "US"}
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

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-xl border border-border bg-muted/30 p-3">
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Email
                        </p>
                        <p className="mt-1 truncate text-sm font-medium text-foreground">
                          {user.email ?? "Not set"}
                        </p>
                      </div>
                      <div className="rounded-xl border border-border bg-muted/30 p-3">
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                          Phone
                        </p>
                        <p className="mt-1 truncate text-sm font-medium text-foreground">
                          {user.phone ?? "Not set"}
                        </p>
                      </div>
                    </div>

                    {profileErr ? (
                      <p className="text-xs text-red-500">{profileErr}</p>
                    ) : null}
                    {profileMsg ? (
                      <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 aria-hidden="true" className="size-3.5" />
                        <span>{profileMsg}</span>
                      </p>
                    ) : null}

                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="mt-1 inline-flex h-10 w-fit items-center justify-center rounded-xl bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      {savingProfile ? "Saving..." : "Save changes"}
                    </button>
                  </form>
                </div>

                <div className="space-y-4 rounded-2xl border border-border bg-background p-5 sm:p-6">
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Security &amp; Verification
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Manage your password and email verification.
                    </p>
                  </div>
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
                      Manage delivery addresses ({wilayas.length || 58} wilayas
                      supported).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddAddress((v) => !v)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-foreground px-3.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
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
                      placeholder="Label (e.g. Home, Office)"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <input
                      type="text"
                      placeholder="Recipient full name"
                      required
                      value={addrFullName}
                      onChange={(e) => setAddrFullName(e.target.value)}
                      className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <input
                      type="text"
                      placeholder="Phone (+213...)"
                      required
                      value={addrPhone}
                      onChange={(e) => setAddrPhone(e.target.value)}
                      className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <input
                      type="number"
                      placeholder="Commune ID (e.g. 1601)"
                      required
                      value={addrCommuneId}
                      onChange={(e) => setAddrCommuneId(e.target.value)}
                      className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    <input
                      type="text"
                      placeholder="Street address"
                      value={addrStreet}
                      onChange={(e) => setAddrStreet(e.target.value)}
                      className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring sm:col-span-2"
                    />
                    <input
                      type="text"
                      placeholder="Postal code"
                      value={addrPostalCode}
                      onChange={(e) => setAddrPostalCode(e.target.value)}
                      className="h-9 rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    />
                    {addrErr ? (
                      <p className="text-xs text-red-500 sm:col-span-2">
                        {addrErr}
                      </p>
                    ) : null}
                    <div className="flex gap-2 sm:col-span-2">
                      <button
                        type="submit"
                        className="h-9 rounded-xl bg-foreground px-4 text-xs font-medium text-background"
                      >
                        Save address
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddAddress(false)}
                        className="h-9 rounded-xl border border-border px-4 text-xs font-medium text-foreground hover:bg-muted"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : null}

                <div className="grid gap-3 sm:grid-cols-2">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="flex flex-col justify-between rounded-2xl border border-border bg-background p-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {addr.label || "Address"}
                          </span>
                          {addr.isDefault ? (
                            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-foreground">
                              Default
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1.5 text-xs text-foreground">
                          {addr.fullName} · {addr.phone}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {addr.street || "No street"} (Commune #{addr.communeId}
                          {addr.postalCode ? `, ${addr.postalCode}` : ""})
                        </p>
                      </div>

                      <div className="mt-4 flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr.id)}
                          aria-label="Delete address"
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-red-500"
                        >
                          <Trash2 aria-hidden="true" className="size-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : active === "Notifications" ? (
              <section className="max-w-2xl rounded-2xl border border-border bg-background p-5 sm:p-6">
                <div className="flex items-center justify-between border-border border-b pb-4">
                  <div>
                    <h2 className="text-base font-semibold text-foreground">
                      Notification Preferences
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Choose which updates you want to receive.
                    </p>
                  </div>
                  {prefsMsg ? (
                    <span className="text-xs text-emerald-600 dark:text-emerald-400">
                      {prefsMsg}
                    </span>
                  ) : null}
                </div>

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
                          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border border-transparent transition-colors",
                          prefs[key] ? "bg-foreground" : "bg-muted",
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
              </section>
            ) : (
              <section className="space-y-4">
                <div className="rounded-2xl border border-border bg-background p-5 sm:p-6">
                  <p className="text-xs font-medium text-muted-foreground">
                    Welcome back, {user.fullName}
                  </p>
                  <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                    {active}
                  </h2>
                  <p className="mt-1.5 max-w-lg text-sm text-muted-foreground">
                    Browse deals, manage your orders, reservations, and
                    collections from one place.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: "Active Orders", value: "2" },
                    { label: "Reservations", value: "1" },
                    { label: "Favorites", value: "8" },
                    { label: "Saved Addresses", value: String(addresses.length) },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-border bg-background p-4"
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
