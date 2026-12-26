"use client";

import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface SidePanelProps {
  title: ReactNode;
  description?: ReactNode;
  onClose: () => void;
  children: ReactNode;
}

/** A record beside the list it came from; on a phone it fills the screen. */
export function SidePanel({
  title,
  description,
  onClose,
  children,
}: SidePanelProps) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        // Without a description the panel must not point to one
        {...(!description && { "aria-describedby": undefined })}
        className="bg-card data-[state=open]:slide-in-from-right data-[state=open]:zoom-in-100 top-0 right-0 left-auto h-dvh max-w-full translate-x-0 translate-y-0 content-start gap-5 overflow-y-auto rounded-none border-y-0 border-r-0 sm:max-w-lg"
      >
        <DialogHeader className="-mx-6 border-b px-6 pr-14 pb-4 text-left">
          <DialogTitle className="text-xl leading-tight break-words">
            {title}
          </DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}

/** Label and value lines of a side panel */
export function PanelFacts({
  items,
}: {
  items: { label: string; value: ReactNode }[];
}) {
  return (
    <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-4 gap-y-3 text-sm">
      {items.map(({ label, value }) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="min-w-0 break-words">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
