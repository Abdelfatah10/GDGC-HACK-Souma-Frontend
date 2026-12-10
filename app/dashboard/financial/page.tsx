"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FinancialHubSection } from "@/components/dashboard/financial-settings-sections";

function FinancialContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "earnings";
  return <FinancialHubSection initialTab={tab} />;
}

export default function DashboardFinancialPage() {
  return (
    <Suspense>
      <FinancialContent />
    </Suspense>
  );
}
