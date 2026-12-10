"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CustomersHubSection } from "@/components/dashboard/relations-intelligence-sections";

function CustomersContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "customers";
  return <CustomersHubSection initialTab={tab} />;
}

export default function DashboardCustomersPage() {
  return (
    <Suspense>
      <CustomersContent />
    </Suspense>
  );
}
