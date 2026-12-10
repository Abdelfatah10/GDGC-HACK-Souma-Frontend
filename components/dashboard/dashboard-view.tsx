"use client";

import {
  DashboardOverviewSection,
  InventorySection,
  MyStoresSection,
  ProductsSection,
  StockMovementsSection,
} from "./business-sections";
import {
  DeliveryIntegrationsSection,
  EarningsSection,
  EmployeesSection,
  InvoicesSection,
  NotificationsSection,
  SettingsSection,
  SubscriptionSection,
} from "./financial-settings-sections";
import {
  AiInsightsSection,
  AnalyticsSection,
  ChatAssistantSection,
  CustomersSection,
  ReviewsSection,
} from "./relations-intelligence-sections";
import {
  CampaignsSection,
  CouponsSection,
  DealsSection,
  OrdersSection,
  ReservationsSection,
  ShipmentsSection,
} from "./sales-sections";

export function DashboardView({
  active,
  onNavigate,
}: {
  active: string;
  onNavigate: (section: string) => void;
}) {
  switch (active) {
    case "Dashboard":
      return <DashboardOverviewSection onNavigate={onNavigate} />;
    case "My Stores":
      return <MyStoresSection />;
    case "Products":
      return <ProductsSection />;
    case "Inventory":
      return <InventorySection />;
    case "Stock Movements":
      return <StockMovementsSection />;
    case "Deals":
      return <DealsSection />;
    case "Campaigns":
      return <CampaignsSection />;
    case "Coupons":
      return <CouponsSection />;
    case "Orders":
      return <OrdersSection />;
    case "Reservations":
      return <ReservationsSection />;
    case "Shipments":
      return <ShipmentsSection />;
    case "Customers":
      return <CustomersSection />;
    case "Reviews":
      return <ReviewsSection />;
    case "AI Assistant / Chat":
      return <ChatAssistantSection />;
    case "Analytics":
      return <AnalyticsSection />;
    case "AI Insights":
      return <AiInsightsSection />;
    case "Earnings & Commissions":
      return <EarningsSection />;
    case "Invoices":
      return <InvoicesSection />;
    case "Subscription & Plan":
      return <SubscriptionSection />;
    case "Employees":
      return <EmployeesSection />;
    case "Delivery Integrations":
      return <DeliveryIntegrationsSection />;
    case "Notifications":
      return <NotificationsSection />;
    case "Settings":
      return <SettingsSection />;
    default:
      return <DashboardOverviewSection onNavigate={onNavigate} />;
  }
}

