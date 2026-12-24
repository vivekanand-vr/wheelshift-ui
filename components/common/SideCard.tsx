import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

interface SideCardProps {
  title: string;
  children: ReactNode;
}

/** A titled card, for example beside the main part of a detail page */
export function SideCard({ title, children }: SideCardProps) {
  return (
    <Card className="gap-3 p-5">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </Card>
  );
}
