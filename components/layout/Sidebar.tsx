"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Typography } from "@/components/ui/typography";
import { getNavigation } from "@/lib/constants/navigation";
import { enumLabel, getInitials } from "@/lib/format";
import { useAppSelector } from "@/lib/redux/store";
import { cn } from "@/lib/utils";
import { SidebarItem } from "./SidebarItem";

export function Sidebar() {
  const user = useAppSelector((state) => state.auth.user);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "border-border bg-sidebar flex shrink-0 flex-col border-r transition-all duration-300 dark:bg-neutral-950",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Logo/Brand */}
      <div className="border-border flex h-16 items-center justify-between border-b px-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="bg-primary-600 flex h-8 w-8 items-center justify-center rounded-lg text-white">
              <Zap className="h-5 w-5" />
            </div>
            <Typography variant="large" className="font-bold">
              WheelShift
            </Typography>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setCollapsed(!collapsed)}
          className={cn(collapsed && "mx-auto")}
          aria-label={collapsed ? "Expand menu" : "Collapse menu"}
        >
          {collapsed ? <ChevronRight /> : <ChevronLeft />}
        </Button>
      </div>

      {/* Navigation */}
      <ScrollArea className="min-h-0 flex-1 px-3">
        <nav aria-label="Main" className="py-4">
          {getNavigation(user?.permissions).map((group, index) => (
            <div
              key={group.title ?? "main"}
              className={cn(
                index > 0 && "mt-4",
                index > 0 && collapsed && "border-border border-t pt-4"
              )}
            >
              {group.title && !collapsed && (
                <Typography
                  as="h2"
                  variant="extraSmall"
                  className="text-muted-foreground mb-1 px-3 tracking-wider uppercase"
                >
                  {group.title}
                </Typography>
              )}
              <div className="space-y-1">
                {group.items.map((item) => (
                  <SidebarItem
                    key={item.href}
                    item={item}
                    collapsed={collapsed}
                  />
                ))}
              </div>
            </div>
          ))}
        </nav>
      </ScrollArea>

      {/* User Info */}
      {!collapsed && user && (
        <div className="border-border border-t p-4">
          <div className="flex items-center gap-3">
            <div className="bg-primary-100 dark:bg-primary-900 text-primary-700 dark:text-primary-300 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
              {getInitials(user.name)}
            </div>
            <div className="min-w-0 flex-1">
              <Typography variant="small" as="p" className="truncate">
                {user.name}
              </Typography>
              <Typography variant="muted" className="truncate text-xs">
                {user.roles.map(enumLabel).join(", ")}
              </Typography>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
