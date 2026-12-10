"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { OrdersHubSection } from "@/components/dashboard/sales-sections";

function OrdersContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "orders";
  return <OrdersHubSection initialTab={tab} />;
}

export default function DashboardOrdersPage() {
  return (
    <Suspense>
      <OrdersContent />
    </Suspense>
  );
}
