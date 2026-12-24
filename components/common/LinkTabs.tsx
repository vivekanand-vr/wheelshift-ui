import Link from "next/link";
import { cn } from "@/lib/utils";

interface LinkTabsProps {
  label: string;
  tabs: { href: string; label: string; active: boolean }[];
}

/** Looks like tabs, but each one is an address that can be shared. */
export function LinkTabs({ label, tabs }: LinkTabsProps) {
  return (
    <nav
      aria-label={label}
      className="bg-muted inline-flex h-9 w-fit items-center rounded-lg p-[3px]"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className={cn(
            "focus-visible:ring-ring/50 inline-flex h-full items-center rounded-md border border-transparent px-4 text-sm font-medium whitespace-nowrap outline-none focus-visible:ring-[3px]",
            tab.active
              ? "bg-background dark:border-input dark:bg-input/30 shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
