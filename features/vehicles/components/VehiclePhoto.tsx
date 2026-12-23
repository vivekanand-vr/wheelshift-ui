import { Bike, Car } from "lucide-react";
import type { VehicleKind } from "@/lib/constants/vehicles";
import { cn } from "@/lib/utils";

interface VehiclePhotoProps {
  kind: VehicleKind;
  url?: string;
  alt?: string;
  className?: string;
}

/** A photo, or an icon in its place */
export function VehiclePhoto({
  kind,
  url,
  alt = "",
  className,
}: VehiclePhotoProps) {
  const Icon = kind === "car" ? Car : Bike;
  return (
    <div
      className={cn(
        "bg-muted text-muted-foreground flex shrink-0 items-center justify-center overflow-hidden rounded-md",
        className
      )}
    >
      {url ? (
        // Signed URLs expire, so the image optimiser must not cache them
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={alt} className="h-full w-full object-cover" />
      ) : (
        <Icon className="h-1/2 max-h-12 w-1/2 max-w-12" aria-hidden />
      )}
    </div>
  );
}
