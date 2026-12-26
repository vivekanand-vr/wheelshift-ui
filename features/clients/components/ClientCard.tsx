"use client";

import { MaybeLink, SectionCard } from "@/components/common";
import { useClient } from "../api";
import { ContactButtons } from "./ContactButtons";

interface ClientCardProps {
  id: number;
  name?: string;
  email?: string;
}

/** The client on the page of a lead, a reservation or a sale */
export function ClientCard({ id, name, email }: ClientCardProps) {
  const { data: client } = useClient(id);
  return (
    <SectionCard title="Client">
      <MaybeLink
        href={`/clients/${id}`}
        className="-mx-2 -my-1 rounded-md px-2 py-1"
      >
        <p className="font-medium">{name}</p>
        <p className="text-muted-foreground text-sm break-all">
          {[client?.phone, email].filter(Boolean).join(", ")}
        </p>
      </MaybeLink>
      <div className="flex flex-wrap gap-2">
        <ContactButtons phone={client?.phone} email={email} />
      </div>
    </SectionCard>
  );
}
