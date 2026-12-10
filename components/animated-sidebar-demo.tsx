"use client";

import {
  ArrowLeftRight,
  BarChart3,
  Bell,
  Boxes,
  CalendarClock,
  CreditCard,
  FileText,
  LayoutGrid,
  Megaphone,
  MessageSquare,
  Package,
  Settings,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Tag,
  Ticket,
  Truck,
  UserCog,
  Users,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { AppNavbar } from "@/components/app-navbar";
import {
  AppSidebar,
  type SidebarNavGroup,
  type SidebarNavItem,
} from "@/components/app-sidebar";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import {
  AnimatedSidebarInset,
  AnimatedSidebarProvider,
} from "@/components/ui/animated-sidebar";

const DASHBOARD_QUICK_ITEMS: SidebarNavItem[] = [
  { label: "Dashboard", icon: LayoutGrid },
];

const DASHBOARD_GROUPS: SidebarNavGroup[] = [
  {
    label: "BUSINESS MANAGEMENT",
    items: [
      { label: "My Stores", icon: Store },
      { label: "Products", icon: Package },
      { label: "Inventory", icon: Boxes },
      { label: "Stock Movements", icon: ArrowLeftRight },
    ],
  },
  {
    label: "SALES",
    items: [
      { label: "Deals", icon: Tag },
      { label: "Campaigns", icon: Megaphone },
      { label: "Coupons", icon: Ticket },
      { label: "Orders", icon: ShoppingBag },
      { label: "Reservations", icon: CalendarClock },
      { label: "Shipments", icon: Truck },
    ],
  },
  {
    label: "CUSTOMER RELATIONS",
    items: [
      { label: "Customers", icon: Users },
      { label: "Reviews", icon: Star },
      { label: "AI Assistant / Chat", icon: MessageSquare },
    ],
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
    items: [
      { label: "Earnings & Commissions", icon: Wallet },
      { label: "Invoices", icon: FileText },
      { label: "Subscription & Plan", icon: CreditCard },
    ],
  },
  {
    label: "SETTINGS",
    items: [
      { label: "Employees", icon: UserCog },
      { label: "Delivery Integrations", icon: Truck },
      { label: "Notifications", icon: Bell },
      { label: "Settings", icon: Settings },
    ],
  },
];

export default function AnimatedSidebarPreview() {
  const [active, setActive] = useState("Dashboard");

  return (
    <div className="h-svh w-full">
      <AnimatedSidebarProvider className="h-svh min-h-0 overflow-hidden bg-background">
        <AppSidebar
          active={active}
          onSelect={setActive}
          quickItems={DASHBOARD_QUICK_ITEMS}
          groups={DASHBOARD_GROUPS}
          className="h-full min-h-0"
        />

        <AnimatedSidebarInset className="h-full min-h-0 bg-background">
          <AppNavbar title={active} />

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-7">
            <DashboardView active={active} onNavigate={setActive} />
          </div>
        </AnimatedSidebarInset>
      </AnimatedSidebarProvider>
    </div>
  );
}
