import Link from "next/link";
import { cn } from "@/lib/utils";

interface LinkTabsProps {
  label: string;
  tabs: { href: string; label: string; active: boolean }[];
}

/** Looks like segmented tabs, but each one is an address that can be shared. */
export function LinkTabs({ label, tabs }: LinkTabsProps) {
  return (
    <nav
      aria-label={label}
      className="bg-secondary flex h-9 w-fit max-w-full shrink-0 items-center overflow-x-auto rounded-lg p-[3px]"
    >
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          aria-current={tab.active ? "page" : undefined}
          className={cn(
            "focus-visible:ring-ring/50 inline-flex h-full items-center rounded-md px-4 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px]",
            tab.active
              ? "bg-card text-link shadow-xs"
              : "text-secondary-foreground hover:text-foreground"
          )}
        >
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
