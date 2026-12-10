"use client";

import { LogOut, Maximize2, Minimize2, PanelLeft } from "lucide-react";
import Link from "next/link";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { LanguageToggle } from "@/components/language-toggle";
import { NotificationsPopover } from "@/components/notifications-popover";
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
  user: userProp,
}: AppNavbarProps) {
  const { user: authUser, logout } = useAuth();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);

  const resolvedName = userProp?.name ?? authUser?.fullName ?? "Guest";
  const resolvedAvatar = userProp?.avatar ?? authUser?.avatar ?? null;
  const resolvedInitials =
    userProp?.initials ??
    (authUser
      ? resolvedName
          .split(" ")
          .map((part) => part[0])
          .join("")
          .slice(0, 2)
          .toUpperCase()
      : "?");
  const accountHref =
    authUser?.role === "ADMIN"
      ? "/admin"
      : authUser?.role === "MERCHANT"
        ? "/dashboard"
        : "/user";

  useEffect(() => {
    const syncFullscreen = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    syncFullscreen();
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () =>
      document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  useEffect(() => {
    if (!accountMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (!accountMenuRef.current?.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
        accountButtonRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [accountMenuOpen]);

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
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/12 text-primary">
          <span className="size-2.5 rounded-sm bg-primary" />
        </span>
        {title !== "Dashboard" ? (
          <p className="truncate text-sm font-semibold tracking-tight text-foreground">
            {title}
          </p>
        ) : null}
      </div>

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
        <NotificationsPopover />
        <LanguageToggle />
        <ThemeToggle />
        <div ref={accountMenuRef} className="relative">
          <button
            ref={accountButtonRef}
            type="button"
            onClick={() => setAccountMenuOpen((open) => !open)}
            aria-haspopup="menu"
            aria-expanded={accountMenuOpen}
            aria-label={`${resolvedName} account menu`}
            title={resolvedName}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {resolvedAvatar ? (
              <img
                src={resolvedAvatar}
                alt=""
                className="size-8 rounded-full object-cover ring-1 ring-border"
              />
            ) : (
              <span
                aria-hidden="true"
                className="grid size-8 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary ring-1 ring-primary/20"
              >
                {resolvedInitials || "AS"}
              </span>
            )}
          </button>
          {accountMenuOpen ? (
            <div
              role="menu"
              aria-label="Account options"
              className="absolute right-0 top-12 z-50 w-56 overflow-hidden rounded-2xl border border-border bg-card shadow-lg"
            >
              <div className="border-border border-b px-4 py-3">
                <p className="truncate text-xs font-semibold text-foreground">
                  {resolvedName}
                </p>
                {authUser?.email ? (
                  <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                    {authUser.email}
                  </p>
                ) : null}
              </div>
              <Link
                href={accountHref}
                role="menuitem"
                onClick={() => setAccountMenuOpen(false)}
                className="block px-4 py-2.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted"
              >
                My account
              </Link>
              {authUser ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    void logout();
                  }}
                  className="flex w-full items-center gap-2 border-border border-t px-4 py-2.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-muted"
                >
                  <LogOut aria-hidden="true" className="size-3.5" />
                  <span>Sign out</span>
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
