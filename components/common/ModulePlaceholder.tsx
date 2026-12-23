import type { LucideIcon } from "lucide-react";
import { Container } from "./Container";
import { EmptyState } from "./EmptyState";
import { PageHeader } from "./PageHeader";

interface ModulePlaceholderProps {
  title: string;
  description: string;
  icon: LucideIcon;
}

/** Page of a module that is in the menu but not built yet. */
export function ModulePlaceholder({
  title,
  description,
  icon: Icon,
}: ModulePlaceholderProps) {
  return (
    <Container>
      <PageHeader title={title} description={description} />
      <EmptyState
        icon={<Icon className="h-10 w-10" />}
        title={`${title} is coming soon`}
        description="This part of WheelShift is still being built."
      />
    </Container>
  );
}
