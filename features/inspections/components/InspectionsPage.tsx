import type { ReactNode } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Container, LinkTabs, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { Can } from "@/lib/rbac";

const TABS = {
  queue: {
    href: "/inspections/queue",
    label: "To inspect",
    description:
      "Cars in stock that need an inspection, longest in stock first",
  },
  car: {
    href: "/inspections",
    label: "Cars",
    description: "Past car inspections, latest first",
  },
  motorcycle: {
    href: "/inspections/motorcycles",
    label: "Motorcycles",
    description: "Past motorcycle inspections, latest first",
  },
};

interface InspectionsPageProps {
  tab: keyof typeof TABS;
  children: ReactNode;
}

/** Header and tabs of the three inspection lists */
export function InspectionsPage({ tab, children }: InspectionsPageProps) {
  return (
    <Container className="space-y-4">
      <PageHeader
        title="Inspections"
        description={TABS[tab].description}
        actions={
          <Can permission="inspections:create">
            <Button asChild>
              <Link href="/inspections/new">
                <Plus />
                New inspection
              </Link>
            </Button>
          </Can>
        }
      />
      <LinkTabs
        label="Inspections"
        tabs={Object.entries(TABS).map(([key, { href, label }]) => ({
          href,
          label,
          active: key === tab,
        }))}
      />
      {children}
    </Container>
  );
}
