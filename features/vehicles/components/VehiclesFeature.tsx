"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Container, LinkTabs, PageHeader } from "@/components/common";
import { Button } from "@/components/ui/button";
import { VEHICLE_KINDS, type VehicleKind } from "@/lib/constants/vehicles";
import { Can } from "@/lib/rbac";
import { VehicleList } from "./VehicleList";

export function VehiclesFeature({ kind }: { kind: VehicleKind }) {
  const { title, nouns, noun, path, write } = VEHICLE_KINDS[kind];
  const addButton = (
    <Can permission={write}>
      <Button asChild>
        <Link href={`${path}/new`}>
          <Plus />
          Add {noun}
        </Link>
      </Button>
    </Can>
  );

  return (
    <Container className="space-y-4">
      <PageHeader
        title={title}
        description={`All ${nouns}: in stock, reserved and sold`}
        actions={addButton}
      />
      <LinkTabs
        label="Kind of vehicle"
        tabs={Object.entries(VEHICLE_KINDS).map(([key, info]) => ({
          href: info.path,
          label: info.title,
          active: key === kind,
        }))}
      />
      <VehicleList kind={kind} addButton={addButton} />
    </Container>
  );
}
