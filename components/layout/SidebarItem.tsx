"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Typography } from "@/components/ui/typography";
import { isWithin, type NavigationItem } from "@/lib/constants/navigation";
import { cn } from "@/lib/utils";

interface SidebarItemProps {
  item: NavigationItem;
  collapsed?: boolean;
}

export function SidebarItem({ item, collapsed }: SidebarItemProps) {
  const isActive = isWithin(usePathname(), item.href);

  return (
    <Link
      href={item.href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-3 py-2 transition-all",
        "hover:bg-sidebar-accent dark:hover:bg-neutral-800",
        isActive
          ? "bg-primary-50 text-primary-700 dark:text-primary-400 dark:bg-neutral-800"
          : "text-sidebar-foreground dark:text-neutral-300",
        collapsed && "justify-center"
      )}
      title={collapsed ? item.title : undefined}
      aria-label={collapsed ? item.title : undefined}
      aria-current={isActive ? "page" : undefined}
    >
      <item.icon className="h-5 w-5 shrink-0" />
      {!collapsed && (
        <Typography
          as="span"
          variant="small"
          className="flex-1 truncate py-0.5 text-inherit"
        >
          {item.title}
        </Typography>
      )}
    </Link>
  );
}
