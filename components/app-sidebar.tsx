"use client";

import {
  AnimatedSidebar,
  AnimatedSidebarClose,
  AnimatedSidebarContent,
  AnimatedSidebarFooter,
  AnimatedSidebarGroup,
  AnimatedSidebarGroupContent,
  AnimatedSidebarGroupLabel,
  AnimatedSidebarHeader,
  AnimatedSidebarMenu,
  AnimatedSidebarMenuButton,
  AnimatedSidebarMenuItem,
  AnimatedSidebarMenuSub,
  AnimatedSidebarMenuSubButton,
  AnimatedSidebarMenuSubItem,
  AnimatedSidebarRail,
} from "@/components/ui/animated-sidebar";
import {
  Building2,
  ChevronRight,
  ChevronsUpDown,
  CircleUserRound,
  Command,
  Inbox,
  LayoutGrid,
  ListTodo,
  type LucideIcon,
  NotebookTabs,
  Search,
  Sparkles,
  Target,
  Workflow,
  X,
} from "lucide-react";
import { useState } from "react";

export interface SidebarNavItem {
  label: string;
  icon: LucideIcon;
  badge?: string;
  children?: string[];
}

export interface SidebarNavGroup {
  label: string;
  items: SidebarNavItem[];
}

export const DEFAULT_QUICK_ITEMS: SidebarNavItem[] = [
  { label: "Search", icon: Search },
  { label: "AI Assistant", icon: Sparkles },
  { label: "Inbox", icon: Inbox, badge: "4" },
];

export const DEFAULT_WORKSPACE_ITEMS: SidebarNavItem[] = [
  {
    label: "People",
    icon: CircleUserRound,
    children: ["All people", "Recent activity", "Segments"],
  },
  { label: "Companies", icon: Building2 },
  {
    label: "Opportunities",
    icon: Target,
    children: ["Pipeline", "Forecast", "Closed deals"],
  },
  { label: "Tasks", icon: ListTodo },
  { label: "Notes", icon: NotebookTabs },
  {
    label: "Workflows",
    icon: Workflow,
    children: ["Automations", "Runs", "Templates"],
  },
  { label: "Dashboard", icon: LayoutGrid },
];

export interface AppSidebarProps {
  active: string;
  onSelect: (label: string) => void;
  workspaceName?: string;
  quickItems?: SidebarNavItem[];
  workspaceItems?: SidebarNavItem[];
  groups?: SidebarNavGroup[];
  className?: string;
  user?: {
    initials: string;
    name: string;
    email: string;
  };
}

export function AppSidebar({
  active,
  onSelect,
  workspaceName = "Souma",
  quickItems = DEFAULT_QUICK_ITEMS,
  workspaceItems = DEFAULT_WORKSPACE_ITEMS,
  groups,
  className,
  user = {
    initials: "AS",
    name: "Ava Stone",
    email: "ava@souma.app",
  },
}: AppSidebarProps) {
  const [openSection, setOpenSection] = useState<string | null>(null);
  const resolvedGroups: SidebarNavGroup[] = groups ?? [
    { label: "Workspaces", items: workspaceItems },
  ];

  return (
    <AnimatedSidebar
      ariaLabel={`${workspaceName} workspace`}
      collapsible="icon"
      className={className ?? "min-h-0"}
      panelClassName="h-full border-border bg-sidebar text-sidebar-foreground"
    >
      <AnimatedSidebarHeader className="p-3 pb-2">
        <div className="flex min-h-11 items-center gap-2.5 overflow-hidden rounded-2xl border border-border bg-card px-2.5 py-2 shadow-2xs group-data-[state=collapsed]/sidebar:border-transparent group-data-[state=collapsed]/sidebar:bg-transparent group-data-[state=collapsed]/sidebar:px-1 group-data-[state=collapsed]/sidebar:shadow-none">
          <div className="relative size-7 shrink-0">
            <img
              src="/souma-icon.svg"
              alt="Souma logo"
              className="size-full rounded-lg object-cover"
            />
            <span
              aria-hidden="true"
              className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full bg-emerald-500 ring-2 ring-card"
            />
          </div>
          <button
            type="button"
            className="flex min-w-0 flex-1 items-center gap-2 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-ring group-data-[state=collapsed]/sidebar:hidden"
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold text-foreground">
                {workspaceName}
              </span>
              <span className="block truncate text-[10px] text-emerald-600 dark:text-emerald-400">
                Online
              </span>
            </span>
            <ChevronsUpDown
              aria-hidden="true"
              className="size-3.5 shrink-0 text-muted-foreground"
            />
          </button>
          <AnimatedSidebarClose className="ml-auto text-muted-foreground hover:bg-muted md:hidden">
            <X aria-hidden="true" className="size-4" />
          </AnimatedSidebarClose>
        </div>
      </AnimatedSidebarHeader>

      <AnimatedSidebarContent className="px-2 pt-1">
        {quickItems.length > 0 ? (
          <AnimatedSidebarGroup className="pb-2 group-data-[state=collapsed]/sidebar:pb-0">
            <AnimatedSidebarGroupContent>
              <AnimatedSidebarMenu>
                {quickItems.map(({ label, icon: Icon, badge }) => (
                  <AnimatedSidebarMenuItem key={label}>
                    <AnimatedSidebarMenuButton
                      isActive={active === label}
                      icon={<Icon className="size-4" />}
                      badge={badge}
                      onSelect={() => onSelect(label)}
                    >
                      {label}
                    </AnimatedSidebarMenuButton>
                  </AnimatedSidebarMenuItem>
                ))}
              </AnimatedSidebarMenu>
            </AnimatedSidebarGroupContent>
          </AnimatedSidebarGroup>
        ) : null}

        {resolvedGroups.map((group) => (
          <AnimatedSidebarGroup
            key={group.label}
            className="pt-1 group-data-[state=collapsed]/sidebar:pt-0"
          >
            <AnimatedSidebarGroupLabel>{group.label}</AnimatedSidebarGroupLabel>
            <AnimatedSidebarGroupContent>
              <AnimatedSidebarMenu>
                {group.items.map(({ label, icon: Icon, badge, children }) => (
                  <AnimatedSidebarMenuItem key={label}>
                    <AnimatedSidebarMenuButton
                      isActive={
                        active === label || children?.includes(active) === true
                      }
                      ariaExpanded={
                        children ? openSection === label : undefined
                      }
                      icon={<Icon className="size-4" />}
                      badge={badge}
                      onSelect={() => {
                        setOpenSection((current) => {
                          if (!children) {
                            onSelect(label);
                            return null;
                          }
                          return current === label ? null : label;
                        });
                      }}
                    >
                      {label}
                    </AnimatedSidebarMenuButton>
                    {children ? (
                      <AnimatedSidebarMenuSub open={openSection === label}>
                        {children.map((child) => (
                          <AnimatedSidebarMenuSubItem key={child}>
                            <AnimatedSidebarMenuSubButton
                              isActive={active === child}
                              onSelect={() => onSelect(child)}
                            >
                              {child}
                            </AnimatedSidebarMenuSubButton>
                          </AnimatedSidebarMenuSubItem>
                        ))}
                      </AnimatedSidebarMenuSub>
                    ) : null}
                  </AnimatedSidebarMenuItem>
                ))}
              </AnimatedSidebarMenu>
            </AnimatedSidebarGroupContent>
          </AnimatedSidebarGroup>
        ))}
      </AnimatedSidebarContent>

      <AnimatedSidebarFooter className="gap-3 border-none p-3">
        <button
          type="button"
          className="flex min-h-11 w-full items-center gap-3 overflow-hidden rounded-xl p-1 text-left outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
            {user.initials}
          </span>
          <span className="min-w-0 flex-1 group-data-[state=collapsed]/sidebar:hidden">
            <span className="block truncate text-sm font-medium text-foreground">
              {user.name}
            </span>
            <span className="block truncate text-xs text-muted-foreground">
              {user.email}
            </span>
          </span>
          <ChevronRight
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground group-data-[state=collapsed]/sidebar:hidden"
          />
        </button>
      </AnimatedSidebarFooter>

      <AnimatedSidebarRail />
    </AnimatedSidebar>
  );
}
