import Link from "next/link";
import { ArrowLeft } from "lucide-react";

/** Leads from a record back to its list */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="text-muted-foreground hover:text-foreground mb-3 inline-flex items-center gap-1.5 text-sm"
    >
      <ArrowLeft className="h-4 w-4" />
      {label}
    </Link>
  );
}
