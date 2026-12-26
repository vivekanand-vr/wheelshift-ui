"use client";

import { getNavigation } from "@/lib/constants/navigation";
import { useAppSelector } from "@/lib/redux/store";
import { cn } from "@/lib/utils";
import { SidebarItem } from "./SidebarItem";

interface SidebarNavProps {
  collapsed?: boolean;
  /** For the menu of a phone, which closes */
  onNavigate?: () => void;
}

/** The menu of the signed-in user, beside the page or in a drawer */
export function SidebarNav({ collapsed, onNavigate }: SidebarNavProps) {
  const user = useAppSelector((state) => state.auth.user);

  return (
    <nav aria-label="Main" className="py-4">
      {getNavigation(user?.permissions).map((group, index) => (
        <div
          key={group.title ?? "main"}
          className={cn(
            index > 0 && "mt-4",
            index > 0 && collapsed && "border-sidebar-border border-t pt-4"
          )}
        >
          {group.title && !collapsed && (
            <h2 className="text-sidebar-muted mb-1 px-3 text-xs font-medium">
              {group.title}
            </h2>
          )}
          <div className="space-y-0.5">
            {group.items.map((item) => (
              <SidebarItem
                key={item.href}
                item={item}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        </div>
      ))}
    </nav>
  );
}
