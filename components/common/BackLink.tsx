import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** Leads from a record back to its list */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="text-muted-foreground hover:text-link focus-visible:ring-ring/50 mb-3 inline-flex items-center gap-1.5 rounded-sm text-sm font-medium transition-colors outline-none focus-visible:ring-[3px]"
    >
      <ArrowLeft className="size-4" />
      {label}
    </Link>
  );
}
