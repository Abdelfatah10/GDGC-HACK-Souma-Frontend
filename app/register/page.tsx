import { Building2, UserRound } from "lucide-react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";

export default function RegisterPage() {
  return (
    <AuthShell
      title="Choose account type"
      description="Select how you want to use Souma."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-foreground underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <Link
          href="/register/user"
          className="flex items-center gap-3 rounded-xl border border-border p-4 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-dashboard-primary/10 text-dashboard-primary">
            <UserRound aria-hidden="true" className="size-5" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-foreground">
              User account
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              Shop products, follow stores, and manage orders.
            </span>
          </span>
        </Link>

        <Link
          href="/register/merchant"
          className="flex items-center gap-3 rounded-xl border border-border p-4 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-dashboard-accent/20 text-dashboard-primary">
            <Building2 aria-hidden="true" className="size-5" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-foreground">
              Merchant account
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              Register a business to manage stores and sales.
            </span>
          </span>
        </Link>
      </div>
    </AuthShell>
  );
}
