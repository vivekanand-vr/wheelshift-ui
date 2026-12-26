"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

/**
 * `segmented` switches between views of the same thing, `line` between the
 * parts of a record. LinkTabs looks like the first one.
 */
const tabsListVariants = cva("group/tabs flex items-center", {
  variants: {
    variant: {
      segmented:
        "bg-secondary text-secondary-foreground h-9 w-fit justify-center rounded-lg p-[3px]",
      line: "text-muted-foreground w-full gap-6 border-b",
    },
  },
  defaultVariants: { variant: "segmented" },
});

function TabsList({
  className,
  variant = "segmented",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  );
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "hover:text-foreground focus-visible:ring-ring/50 inline-flex cursor-pointer items-center justify-center gap-1.5 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        "group-data-[variant=segmented]/tabs:data-[state=active]:bg-card group-data-[variant=segmented]/tabs:h-full group-data-[variant=segmented]/tabs:flex-1 group-data-[variant=segmented]/tabs:rounded-md group-data-[variant=segmented]/tabs:px-4 group-data-[variant=segmented]/tabs:data-[state=active]:shadow-xs",
        "group-data-[variant=line]/tabs:data-[state=active]:border-primary group-data-[variant=line]/tabs:-mb-px group-data-[variant=line]/tabs:h-10 group-data-[variant=line]/tabs:rounded-t-sm group-data-[variant=line]/tabs:border-b-2 group-data-[variant=line]/tabs:border-transparent",
        "data-[state=active]:text-link",
        className
      )}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
