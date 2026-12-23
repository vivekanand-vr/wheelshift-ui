"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { UploadedFile } from "@/components/common";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { VehicleKind } from "@/lib/constants/vehicles";
import { cn } from "@/lib/utils";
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
  const step = (by: number) =>
    setSelected((index + by + photos.length) % photos.length);

  if (photos.length === 0) {
    return <VehiclePhoto kind={kind} className="aspect-[4/3] w-full" />;
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Open ${alt}`}
        className="focus-visible:ring-ring/50 block w-full cursor-zoom-in rounded-md outline-none focus-visible:ring-[3px]"
      >
        <VehiclePhoto
          kind={kind}
          url={photos[index].url}
          alt={alt}
          className="aspect-[4/3] w-full"
        />
      </button>

      {photos.length > 1 && (
        <div className="flex gap-2 overflow-x-auto p-1">
          {photos.map((photo, position) => (
            <button
              key={photo.fileId}
              type="button"
              aria-label={`Show photo ${position + 1}`}
              aria-current={position === index}
              onClick={() => setSelected(position)}
              className={cn(
                "shrink-0 cursor-pointer rounded-md outline-none focus-visible:ring-[3px]",
                position === index && "ring-primary-600 ring-2"
              )}
            >
              <VehiclePhoto kind={kind} url={photo.url} className="h-12 w-16" />
            </button>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-w-[95vw] sm:max-w-5xl"
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") step(-1);
            if (event.key === "ArrowRight") step(1);
          }}
        >
          <DialogTitle>{name}</DialogTitle>
          <DialogDescription>
            Photo {index + 1} of {photos.length}
          </DialogDescription>
          {/* Signed URLs expire, so the image optimiser must not cache them */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photos[index].url}
            alt={alt}
            className="mx-auto max-h-[75vh] object-contain"
          />
          {photos.length > 1 && (
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                size="icon"
                aria-label="Previous photo"
                onClick={() => step(-1)}
              >
                <ChevronLeft />
              </Button>
              <Button
                variant="outline"
                size="icon"
                aria-label="Next photo"
                onClick={() => step(1)}
              >
                <ChevronRight />
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
