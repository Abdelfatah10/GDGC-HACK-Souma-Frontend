"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { ResetPasswordForm } from "./reset-password-form";

function ResetPasswordContent() {
  const searchParams = useSearchParams();
  return <ResetPasswordForm initialToken={searchParams.get("token") ?? ""} />;
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordContent />
    </Suspense>
  );
}
