"use client";

import { useState } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Brand } from "./Brand";
import { SidebarNav } from "./SidebarNav";

/** On a phone the header has the menu instead: see MobileMenu. */
export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        // Lines and scrollbars inside belong to the dark surface as well
        "border-sidebar-border bg-sidebar text-sidebar-foreground hidden shrink-0 flex-col border-r transition-[width] duration-200 [--border:var(--sidebar-border)] md:flex",
        collapsed ? "w-16" : "w-60"
      )}
    >
      <div
        className={cn(
          "border-sidebar-border flex shrink-0 items-center border-b",
          collapsed ? "flex-col gap-2 py-3" : "h-14 justify-between px-4"
        )}
      >
        <Brand compact={collapsed} className="text-white" />
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setCollapsed(!collapsed)}
          className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring"
          aria-label={collapsed ? "Expand menu" : "Collapse menu"}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </Button>
      </div>
      <ScrollArea className="min-h-0 flex-1 px-3">
        <SidebarNav collapsed={collapsed} />
      </ScrollArea>
    </aside>
  );
}
