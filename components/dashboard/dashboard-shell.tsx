"use client";

import {
  ArrowLeftRight,
  BarChart3,
  CalendarClock,
  LayoutGrid,
  Megaphone,
  Package,
  Settings,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Tag,
  Ticket,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { AppNavbar } from "@/components/app-navbar";
import {
  AppSidebar,
  type SidebarNavGroup,
  type SidebarNavItem,
} from "@/components/app-sidebar";
import { FloatingChatbot } from "@/components/dashboard/floating-chatbot";
import {
  AnimatedSidebarInset,
  AnimatedSidebarProvider,
} from "@/components/ui/animated-sidebar";

export const DASHBOARD_ROUTE_MAP: Record<string, string> = {
  Dashboard: "/dashboard",
  Products: "/dashboard/products",
  Deals: "/dashboard/deals",
  Orders: "/dashboard/orders",
  Shipments: "/dashboard/shipments",
  Customers: "/dashboard/customers",
  Analytics: "/dashboard/analytics",
  "AI Insights": "/dashboard/ai-insights",
  Financial: "/dashboard/financial",
  Settings: "/dashboard/settings",
};

const PATH_TO_LABEL = Object.fromEntries(
  Object.entries(DASHBOARD_ROUTE_MAP).map(([label, path]) => [path, label]),
);

const DASHBOARD_QUICK_ITEMS: SidebarNavItem[] = [
  { label: "Dashboard", icon: LayoutGrid },
];

const DASHBOARD_GROUPS: SidebarNavGroup[] = [
  {
    label: "BUSINESS MANAGEMENT",
    items: [{ label: "Products", icon: Package }],
  },
  {
    label: "SALES",
    items: [
      { label: "Deals", icon: Tag },
      { label: "Orders", icon: ShoppingBag },
      { label: "Shipments", icon: Truck },
    ],
  },
  {
    label: "CUSTOMER RELATIONS",
    items: [{ label: "Customers", icon: Users }],
  },
  {
    label: "INTELLIGENCE",
    items: [
      { label: "Analytics", icon: BarChart3 },
      { label: "AI Insights", icon: Sparkles },
    ],
  },
  {
    label: "FINANCIAL",
    items: [{ label: "Financial", icon: Wallet }],
  },
  {
    label: "SETTINGS",
    items: [{ label: "Settings", icon: Settings }],
  },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const active = PATH_TO_LABEL[pathname] ?? "Dashboard";

  const handleSelect = (label: string) => {
    const target = DASHBOARD_ROUTE_MAP[label];
    if (target) {
      router.push(target);
    }
  };

  return (
    <div className="marketplace-colors h-svh w-full overflow-hidden bg-muted/30">
      <AnimatedSidebarProvider className="h-svh min-h-0 overflow-hidden bg-background">
        <AppSidebar
          active={active}
          onSelect={handleSelect}
          quickItems={DASHBOARD_QUICK_ITEMS}
          groups={DASHBOARD_GROUPS}
          className="h-full min-h-0"
        />

        <AnimatedSidebarInset className="h-full min-h-0 bg-background">
          <AppNavbar title={active} />

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7">
            {children}
          </div>
        </AnimatedSidebarInset>
      </AnimatedSidebarProvider>
      <FloatingChatbot />
    </div>
  );
}
