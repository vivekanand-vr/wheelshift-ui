"use client";

import { RecordFormDialog } from "@/components/common";
import { useSaveClient, type Client } from "../api";
import { CLIENT_FIELDS } from "../fields";

interface ClientFormDialogProps {
  /** The client to edit; without it the dialog adds one */
  client?: Client;
  onSaved?: (client: Client) => void;
  onClose: () => void;
}

export function ClientFormDialog({
  client,
  onSaved,
  onClose,
}: ClientFormDialogProps) {
  const { mutateAsync } = useSaveClient(client?.id);

  return (
    <RecordFormDialog
      onClose={onClose}
      title={client ? "Edit client" : "Add client"}
      description="Contact details and papers of a buyer"
      fields={CLIENT_FIELDS}
      record={client}
      image={{ idField: "profileImageId", urlField: "profileImageUrl" }}
      documents={{
        idField: "documentFileIds",
        urlField: "documentFileUrls",
        title: "ID and address proof",
      }}
      save={async (body) => onSaved?.(await mutateAsync(body))}
      fieldByCode={{ DUPLICATE_RESOURCE: "values.email" }}
    />
  );
}
