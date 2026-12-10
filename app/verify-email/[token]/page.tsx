import { Suspense } from "react";
import { VerifyEmailContent } from "../verify-email-content";

export default function VerifyEmailTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-svh place-items-center text-sm text-muted-foreground">
          Verifying your email...
        </main>
      }
    >
      {params.then(({ token }) => (
        <VerifyEmailContent
          initialEmail=""
          initialToken={token}
          autoVerifyOnly
        />
      ))}
    </Suspense>
  );
}
