"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Typography } from "@/components/ui/typography";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { isWithin, type NavigationItem } from "@/lib/constants/navigation";

interface SidebarItemProps {
  item: NavigationItem;
  collapsed?: boolean;
}

export function SidebarItem({ item, collapsed }: SidebarItemProps) {
  const pathname = usePathname();
  const isActive = isWithin(pathname, item.href);
  const hasChildren = item.children && item.children.length > 0;

  // Default to open if any child is active
  const hasActiveChild =
    hasChildren &&
    item.children?.some((child) => isWithin(pathname, child.href));

  const [isManuallyOpen, setIsManuallyOpen] = useState(false);
  const isOpen = hasActiveChild || isManuallyOpen;

  const handleClick = () => {
    if (hasChildren) {
      // Keep sections with an active child open; otherwise allow manual toggle
      if (!hasActiveChild) {
        setIsManuallyOpen((prev) => !prev);
      }
    }
  };

  const ItemContent = (
    <>
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <item.icon className={cn("h-5 w-5 shrink-0", collapsed && "mx-auto")} />
        {!collapsed && (
          <>
            <Typography
              as="span"
              variant="small"
              className="flex-1 truncate py-0.5 text-inherit"
            >
              {item.title}
            </Typography>
            {hasChildren && (
              <div className="ml-auto">
                {isOpen ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );

  if (hasChildren) {
    // When collapsed, show a dropdown menu
    if (collapsed) {
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                "flex w-full items-center justify-center gap-3 rounded-lg px-3 py-2 transition-all",
                "hover:bg-sidebar-accent dark:hover:bg-neutral-800",
                isActive && "bg-sidebar-accent dark:bg-neutral-800"
              )}
              title={item.title}
            >
              <item.icon className="h-5 w-5 shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="right"
            align="start"
            className="w-48 dark:bg-neutral-950"
          >
            {item.children?.map((child) => {
              const ChildIcon = child.icon;
              const isChildActive = isWithin(pathname, child.href);
              return (
                <DropdownMenuItem key={child.href} asChild>
                  <Link
                    href={child.href}
                    className={cn(
                      "flex items-center gap-2",
                      isChildActive && "bg-accent"
                    )}
                  >
                    <ChildIcon className="h-4 w-4" />
                    <span>{child.title}</span>
                  </Link>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    }

    // When expanded, show inline nested list
    return (
      <div>
        <button
          onClick={handleClick}
          aria-expanded={isOpen}
          className={cn(
            "flex w-full items-start gap-3 rounded-lg px-3 py-2 text-left transition-all",
            "hover:bg-sidebar-accent dark:hover:bg-neutral-800",
            isActive && "bg-sidebar-accent dark:bg-neutral-800"
          )}
        >
          {ItemContent}
        </button>
        {isOpen && (
          <div className="mt-1 ml-4 space-y-1 border-l-2 border-neutral-200 pl-4 dark:border-neutral-800">
            {item.children?.map((child) => (
              <SidebarItem
                key={child.href}
                item={child}
                collapsed={collapsed}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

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
      aria-current={isActive ? "page" : undefined}
    >
      {ItemContent}
    </Link>
  );
}
