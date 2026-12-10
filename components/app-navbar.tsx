"use client";

import { PanelLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { AnimatedSidebarTrigger } from "@/components/ui/animated-sidebar";
import { cn } from "@/lib/utils";

export interface AppNavbarProps {
  title: string;
  actions?: ReactNode;
  className?: string;
}

export function AppNavbar({ title, actions, className }: AppNavbarProps) {
  return (
    <header
      className={cn(
        "flex h-16 shrink-0 items-center gap-3 border-border border-b px-4",
        className,
      )}
    >
      <AnimatedSidebarTrigger className="text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
        <PanelLeft aria-hidden="true" className="size-4" />
      </AnimatedSidebarTrigger>
      <div className="h-5 w-px bg-border" />
      <p className="truncate text-sm font-medium text-foreground">{title}</p>

      <div className="ml-auto flex items-center gap-2">
        {actions}
        <Link
          href="/"
          className="hidden h-8 items-center rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
        >
          Home
        </Link>
        <ThemeToggle />
      </div>
    </header>
  );
}
