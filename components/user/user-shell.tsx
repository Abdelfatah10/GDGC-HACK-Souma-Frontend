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
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  Truck,
  User as UserIcon,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { AppNavbar } from "@/components/app-navbar";
import {
  AppSidebar,
  type SidebarNavGroup,
  type SidebarNavItem,
} from "@/components/app-sidebar";
import { useAuth } from "@/components/auth/auth-provider";
import {
  AnimatedSidebarInset,
  AnimatedSidebarProvider,
} from "@/components/ui/animated-sidebar";

export const USER_ROUTE_MAP: Record<string, string> = {
  Dashboard: "/user",
  "Discover Deals": "/user/deals",
  "Nearby Stores": "/user/stores",
  "My Cart": "/user/cart",
  "My Orders": "/user/orders",
  "My Reservations": "/user/reservations",
  "Track Deliveries": "/user/deliveries",
  Favorites: "/user/favorites",
  Watchlist: "/user/watchlist",
  "Followed Stores": "/user/followed-stores",
  "My Addresses": "/user/addresses",
  "My Reviews": "/user/reviews",
  Notifications: "/user/notifications",
  "Profile & Settings": "/user/settings",
};

const PATH_TO_LABEL = Object.fromEntries(
  Object.entries(USER_ROUTE_MAP).map(([label, path]) => [path, label]),
);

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

export function UserShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();
  const active = PATH_TO_LABEL[pathname] ?? "Dashboard";

  const handleSelect = (label: string) => {
    const target = USER_ROUTE_MAP[label];
    if (target) router.push(target);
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
    <div className="h-svh w-full overflow-hidden bg-background">
      <AnimatedSidebarProvider className="h-svh min-h-0 overflow-hidden bg-background">
        <AppSidebar
          active={active}
          onSelect={handleSelect}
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

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7">
            {children}
          </div>
        </AnimatedSidebarInset>
      </AnimatedSidebarProvider>
    </div>
  );
}
