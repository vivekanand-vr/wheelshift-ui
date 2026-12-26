import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { MaybeLink } from "@/components/common/MaybeLink";
import { Card } from "@/components/ui/card";
import { TONES, type Tone } from "@/lib/constants/status";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  /** Already formatted */
  value: string;
  icon: LucideIcon;
  /** Colour of the icon; plain without one */
  tone?: Tone;
  detail?: ReactNode;
  /** The list behind the figure. Not linked for users who may not open it. */
  href?: string;
}

export function KpiCard({
  label,
  value,
  icon: Icon,
  tone,
  detail,
  href,
}: KpiCardProps) {
  return (
    <Card className="py-0 transition-shadow has-[a:hover]:shadow-md">
      <MaybeLink
        href={href}
        className="flex h-full items-start justify-between gap-3 rounded-[inherit] p-5"
      >
        <div className="min-w-0">
          <div className="text-muted-foreground text-sm font-medium">
            {label}
          </div>
          <div className="mt-1.5 text-2xl font-semibold tracking-tight tabular-nums">
            {value}
          </div>
          {detail && (
            <div className="text-muted-foreground mt-1 text-xs">{detail}</div>
          )}
        </div>
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-lg",
            tone ? TONES[tone].badge : "bg-accent text-link"
          )}
        >
          <Icon className="size-5" aria-hidden />
        </span>
      </MaybeLink>
    </Card>
  );
}

export function KpiGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {children}
    </div>
  );
}
