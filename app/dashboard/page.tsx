"use client";

import { useRouter } from "next/navigation";
import { DashboardOverviewSection } from "@/components/dashboard/business-sections";
import { DASHBOARD_ROUTE_MAP } from "@/components/dashboard/dashboard-shell";

export default function DashboardPage() {
  const router = useRouter();

  return (
    <DashboardOverviewSection
      onNavigate={(section) => {
        const target = DASHBOARD_ROUTE_MAP[section];
        if (target) router.push(target);
      }}
    />
  );
}
