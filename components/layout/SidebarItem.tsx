"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isWithin, type NavigationItem } from "@/lib/constants/navigation";
import { cn } from "@/lib/utils";

interface SidebarItemProps {
  item: NavigationItem;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export function SidebarItem({ item, collapsed, onNavigate }: SidebarItemProps) {
  const isActive = isWithin(usePathname(), item.href);

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(
        "focus-visible:ring-sidebar-ring flex h-9 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2",
        isActive
          ? "bg-sidebar-primary text-sidebar-primary-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        collapsed && "justify-center px-0"
      )}
      title={collapsed ? item.title : undefined}
      aria-label={collapsed ? item.title : undefined}
      aria-current={isActive ? "page" : undefined}
    >
      <item.icon className="size-4.5 shrink-0" />
      {!collapsed && <span className="flex-1 truncate">{item.title}</span>}
    </Link>
  );
}
