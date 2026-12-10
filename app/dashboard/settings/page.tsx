"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { SettingsHubSection } from "@/components/dashboard/financial-settings-sections";

function SettingsContent() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") ?? "settings";
  return <SettingsHubSection initialTab={tab} />;
}

export default function DashboardSettingsPage() {
  return (
    <Suspense>
      <SettingsContent />
    </Suspense>
  );
}
