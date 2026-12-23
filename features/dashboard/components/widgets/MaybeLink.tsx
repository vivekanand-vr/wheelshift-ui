"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { canOpen } from "@/lib/constants/navigation";
import { useAppSelector } from "@/lib/redux/store";
import { cn } from "@/lib/utils";

interface MaybeLinkProps {
  href?: string;
  className?: string;
  children: ReactNode;
}

/** A link for users who may open the page, plain content for the others. */
export function MaybeLink({ href, className, children }: MaybeLinkProps) {
  const held = useAppSelector((state) => state.auth.user?.permissions);

  return href && canOpen(href.split("?")[0], held) ? (
    <Link
      href={href}
      className={cn(
        "hover:bg-accent focus-visible:ring-ring/50 transition-colors outline-none focus-visible:ring-[3px]",
        className
      )}
    >
      {children}
    </Link>
  ) : (
    <div className={className}>{children}</div>
  );
}
