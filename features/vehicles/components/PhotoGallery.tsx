"use client";

import { useState } from "react";
import type { UploadedFile } from "@/components/common";
import type { VehicleKind } from "@/lib/constants/vehicles";
import { cn } from "@/lib/utils";
import { PhotoViewer } from "./PhotoViewer";
import { VehiclePhoto } from "./VehiclePhoto";

interface PhotoGalleryProps {
  kind: VehicleKind;
  name: string;
  photos: UploadedFile[];
}

/** Main photo with thumbnails; a click opens the photo at full size. */
export function PhotoGallery({ kind, name, photos }: PhotoGalleryProps) {
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState(false);
  // Photos may have been removed since the choice
  const index = Math.min(selected, Math.max(0, photos.length - 1));
  const alt = `${name}, photo ${index + 1} of ${photos.length}`;

  if (photos.length === 0) {
    return (
      <VehiclePhoto kind={kind} className="aspect-[4/3] w-full rounded-xl" />
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open ${alt}`}
        className="focus-visible:ring-ring/50 block w-full cursor-zoom-in rounded-xl outline-none focus-visible:ring-[3px]"
      >
        <VehiclePhoto
          kind={kind}
          url={photos[index].url}
          alt={alt}
          className="aspect-[4/3] w-full rounded-xl"
        />
      </button>

      {photos.length > 1 && (
        <div className="flex gap-3 overflow-x-auto p-1">
          {photos.map((photo, position) => (
            <button
              key={photo.fileId}
              type="button"
              aria-label={`Show photo ${position + 1}`}
              aria-current={position === index}
              onClick={() => setSelected(position)}
              className={cn(
                "shrink-0 cursor-pointer rounded-md outline-none focus-visible:ring-[3px]",
                position === index &&
                  "ring-primary ring-offset-card ring-2 ring-offset-2"
              )}
            >
              <VehiclePhoto kind={kind} url={photo.url} className="h-12 w-16" />
            </button>
          ))}
        </div>
      )}

      {open && (
        <PhotoViewer
          name={name}
          photos={photos}
          index={index}
          onSelect={setSelected}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
