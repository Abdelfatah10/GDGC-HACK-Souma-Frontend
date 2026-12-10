"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { VerifyEmailContent } from "./verify-email-content";

function VerifyEmailQueryContent() {
  const searchParams = useSearchParams();
  return (
    <VerifyEmailContent
      initialEmail={searchParams.get("email") ?? ""}
      initialToken={searchParams.get("token") ?? ""}
    />
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailQueryContent />
    </Suspense>
  );
}
