import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { KpiGrid } from "./widgets/KpiCard";
import { WidgetGrid } from "./widgets/Widget";

/** Shaped like the dashboards: a row of figures, then cards. */
export function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-hidden>
      <KpiGrid>
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index} className="gap-3 p-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-20" />
          </Card>
        ))}
      </KpiGrid>
      <WidgetGrid>
        {Array.from({ length: 4 }, (_, index) => (
          <Card key={index} className="gap-4 p-5">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-40 w-full" />
          </Card>
        ))}
      </WidgetGrid>
    </div>
  );
}
