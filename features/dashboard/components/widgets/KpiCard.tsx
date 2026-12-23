import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { MaybeLink } from "@/components/common/MaybeLink";

interface KpiCardProps {
  label: string;
  /** Already formatted */
  value: string;
  icon: LucideIcon;
  detail?: ReactNode;
  /** The list behind the figure. Not linked for users who may not open it. */
  href?: string;
}

export function KpiCard({
  label,
  value,
  icon: Icon,
  detail,
  href,
}: KpiCardProps) {
  return (
    <Card className="p-0">
      <MaybeLink href={href} className="block rounded-[inherit] p-5">
        <div className="flex items-start justify-between gap-3">
          <span className="text-muted-foreground text-sm">{label}</span>
          <Icon className="text-muted-foreground h-4 w-4 shrink-0" />
        </div>
        <div className="mt-2 text-2xl font-semibold">{value}</div>
        {detail && (
          <div className="text-muted-foreground mt-1 text-xs">{detail}</div>
        )}
      </MaybeLink>
    </Card>
  );
}

export function KpiGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {children}
    </div>
  );
}
