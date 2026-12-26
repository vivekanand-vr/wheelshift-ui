import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandProps {
  /** Only the logo, without the name */
  compact?: boolean;
  className?: string;
}

/**
 * The WS logo with the name. The browser tab has its own files with the same
 * letters: app/icon.svg, app/favicon.ico and app/apple-icon.png.
 */
export function Brand({ compact, className }: BrandProps) {
  return (
    <span className={cn("group/brand flex items-center gap-2.5", className)}>
      <span className="relative size-9 shrink-0 overflow-hidden rounded-[9px] shadow-md">
        <Image
          src="/logo.svg"
          alt={compact ? "WheelShift" : ""}
          width={36}
          height={36}
          loading="eager"
        />
        {/* A glint that crosses the logo when it appears and on hover */}
        <span
          aria-hidden
          className="absolute inset-0 translate-x-[150%] -skew-x-12 bg-linear-to-r from-transparent via-white/60 to-transparent transition-transform duration-1000 ease-out group-hover/brand:-translate-x-[150%] motion-reduce:hidden starting:-translate-x-[150%]"
        />
      </span>
      {!compact && (
        <span className="text-lg font-semibold tracking-tight">WheelShift</span>
      )}
    </span>
  );
}
