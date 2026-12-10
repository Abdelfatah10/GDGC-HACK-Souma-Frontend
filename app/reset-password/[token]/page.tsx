import { Suspense } from "react";
import { ResetPasswordForm } from "../reset-password-form";

export default function ResetPasswordTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-svh place-items-center text-sm text-muted-foreground">
          Preparing password reset...
        </main>
      }
    >
      {params.then(({ token }) => (
        <ResetPasswordForm initialToken={token} />
      ))}
    </Suspense>
  );
}
