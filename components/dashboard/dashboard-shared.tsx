import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeader({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          {title}
        </h2>
        <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export interface KpiStat {
  label: string;
  value: string;
  delta?: string;
  icon: LucideIcon;
}

export function StatGrid({ stats }: { stats: KpiStat[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ label, value, delta, icon: Icon }) => (
        <div
          key={label}
          className="rounded-2xl border border-border bg-card p-5 text-card-foreground"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <span className="grid size-8 place-items-center rounded-xl bg-primary/10 text-primary">
              <Icon aria-hidden="true" className="size-4" />
            </span>
          </div>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          {delta ? (
            <p className="mt-1 text-xs text-muted-foreground">{delta}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

type BadgeTone = "success" | "warning" | "danger" | "neutral" | "primary";

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: BadgeTone;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold tracking-wide",
        tone === "success" &&
          "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
        tone === "warning" &&
          "bg-amber-500/15 text-amber-700 dark:text-amber-400",
        tone === "danger" && "bg-red-500/15 text-red-700 dark:text-red-400",
        tone === "primary" && "bg-primary/12 text-primary",
        tone === "neutral" && "bg-muted text-muted-foreground",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-xs",
          tone === "success" && "bg-emerald-500",
          tone === "warning" && "bg-amber-500",
          tone === "danger" && "bg-red-500",
          tone === "primary" && "bg-primary",
          tone === "neutral" && "bg-muted-foreground/60",
        )}
      />
      <span>{label}</span>
    </span>
  );
}

export function DataCard({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card text-card-foreground">
      <div className="flex flex-col gap-2 border-border border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          {subtitle ? (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

