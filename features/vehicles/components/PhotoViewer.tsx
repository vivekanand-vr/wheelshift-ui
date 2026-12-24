"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { UploadedFile } from "@/components/common";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

interface PhotoViewerProps {
  name: string;
  photos: UploadedFile[];
  index: number;
  onSelect: (index: number) => void;
  onClose: () => void;
}

/** Photos at full size, one at a time; the arrow keys work too. */
export function PhotoViewer({
  name,
  photos,
  index,
  onSelect,
  onClose,
}: PhotoViewerProps) {
  const step = (by: number) =>
    onSelect((index + by + photos.length) % photos.length);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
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
          alt={`${name}, photo ${index + 1} of ${photos.length}`}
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
  );
}
