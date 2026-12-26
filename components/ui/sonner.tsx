"use client";

import type { ReactNode } from "react";
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { TONES, type Tone } from "@/lib/constants/status";
import { useTheme } from "@/lib/theme/hooks";
import { cn } from "@/lib/utils";

const Icon = ({ tone, children }: { tone: Tone; children: ReactNode }) => (
  <span
    className={cn(
      "flex size-8 items-center justify-center rounded-full [&_svg]:size-4",
      TONES[tone].badge
    )}
  >
    {children}
  </span>
);

/** Every message of the app: the colour of its icon tells how it went. */
const Toaster = (props: ToasterProps) => {
  const { mode } = useTheme();

  return (
    <Sonner
      theme={mode}
      position="bottom-right"
      gap={10}
      icons={{
        success: (
          <Icon tone="success">
            <CircleCheckIcon />
          </Icon>
        ),
        info: (
          <Icon tone="info">
            <InfoIcon />
          </Icon>
        ),
        warning: (
          <Icon tone="warning">
            <TriangleAlertIcon />
          </Icon>
        ),
        error: (
          <Icon tone="danger">
            <OctagonXIcon />
          </Icon>
        ),
        loading: (
          <Icon tone="neutral">
            <Loader2Icon className="animate-spin" />
          </Icon>
        ),
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "bg-popover text-popover-foreground flex w-(--width) items-center gap-3 rounded-xl border p-3.5 font-sans shadow-lg",
          content: "min-w-0 flex-1",
          title: "text-sm leading-5 font-medium break-words",
          description:
            "text-muted-foreground mt-0.5 line-clamp-3 text-sm leading-5 break-words",
          actionButton:
            "bg-primary text-primary-foreground hover:bg-primary/90 h-8 shrink-0 cursor-pointer rounded-md px-3 text-sm font-medium transition-colors",
          cancelButton:
            "text-muted-foreground hover:bg-accent h-8 shrink-0 cursor-pointer rounded-md px-3 text-sm font-medium transition-colors",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
