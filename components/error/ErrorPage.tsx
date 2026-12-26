import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TONES, type Tone } from "@/lib/constants/status";
import { cn } from "@/lib/utils";

export interface ErrorAction {
  label: string;
  onClick: () => void;
}

interface ErrorPageProps {
  code: number;
  icon: LucideIcon;
  tone: Tone;
  title: string;
  description: string;
  detail?: ReactNode;
  /** The first one is the main one; those that are not offered are left out */
  actions: (ErrorAction | false | undefined)[];
}

/** What all error pages look like */
export function ErrorPage({
  code,
  icon: Icon,
  tone,
  title,
  description,
  detail,
  actions,
}: ErrorPageProps) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center p-6">
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <div
          className={cn(
            "flex size-14 items-center justify-center rounded-2xl",
            TONES[tone].badge
          )}
        >
          <Icon className="size-7" aria-hidden />
        </div>
        <p className="text-muted-foreground mt-6 text-sm font-medium">
          Error {code}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="text-muted-foreground mt-2 text-sm leading-6">
          {description}
        </p>
        {detail}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {actions
            .filter((action) => !!action)
            .map(({ label, onClick }, index) => (
              <Button
                key={label}
                variant={index === 0 ? "default" : "outline"}
                onClick={onClick}
              >
                {label}
              </Button>
            ))}
        </div>
      </div>
    </div>
  );
}
