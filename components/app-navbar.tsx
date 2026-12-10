"use client";

import { Maximize2, Minimize2, PanelLeft } from "lucide-react";
import Link from "next/link";
import { type ReactNode, useCallback, useEffect, useState } from "react";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { AnimatedSidebarTrigger } from "@/components/ui/animated-sidebar";
import { cn } from "@/lib/utils";

export interface AppNavbarProps {
  title: string;
  actions?: ReactNode;
  className?: string;
  user?: {
    initials?: string;
    name?: string;
    avatar?: string | null;
  };
}

export function AppNavbar({
  title,
  actions,
  className,
  user = { initials: "AS", name: "Ava Stone" },
}: AppNavbarProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    syncFullscreen();
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () =>
      document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen is blocked by browser permissions
    }
  }, []);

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

      <div className="ml-auto flex items-center gap-1.5">
        {actions}
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? "Exit full screen" : "Enter full screen"}
          title={isFullscreen ? "Exit full screen" : "Enter full screen"}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {isFullscreen ? (
            <Minimize2 aria-hidden="true" className="size-4" />
          ) : (
            <Maximize2 aria-hidden="true" className="size-4" />
          )}
        </button>
        <LanguageToggle />
        <ThemeToggle />
        <Link
          href="/user"
          aria-label={user.name ? `${user.name} account` : "User account"}
          title={user.name ?? "User account"}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.name ?? "User avatar"}
              className="size-8 rounded-full object-cover ring-1 ring-border"
            />
          ) : (
            <span className="grid size-8 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary ring-1 ring-primary/20">
              {user.initials ?? "AS"}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
