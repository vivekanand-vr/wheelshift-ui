"use client";

import { useState } from "react";
import { MailOpen, Pencil, Plus, Trash2 } from "lucide-react";
import {
  ConfirmationDialog,
  Container,
  ErrorState,
  PageHeader,
  PanelFacts,
  SidePanel,
} from "@/components/common";
import { DataTable, FilterBar, type Column } from "@/components/data";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useListParams } from "@/hooks/useListParams";
import { useOpenRecord } from "@/hooks/useUrlParams";
import { EMPTY, formatDateTime } from "@/lib/format";
import { Can } from "@/lib/rbac";
import {
  useDeleteTemplate,
  useTemplate,
  useTemplates,
  type Template,
} from "../api";
import { CHANNEL_LABELS, templateName } from "../utils";
import { TemplateFormDialog } from "./TemplateFormDialog";
import { TemplatePreview, TemplateText } from "./TemplateText";

const COLUMNS: Column<Template>[] = [
  {
    key: "name",
    header: "Notification",
    cell: ({ name }) => (
      <span className="font-medium">{templateName(name)}</span>
    ),
  },
  {
    key: "channel",
    header: "Channel",
    cell: ({ channel }) => CHANNEL_LABELS[channel],
  },
  {
    key: "subject",
    header: "Subject",
    className: "hidden sm:table-cell",
    cell: ({ subject }) => subject || EMPTY,
  },
  {
    key: "content",
    header: "Text",
    className: "hidden lg:table-cell",
    cell: ({ content }) => (
      <span className="text-muted-foreground line-clamp-1 max-w-md">
        {content}
      </span>
    ),
  },
  {
    key: "version",
    header: "Version",
    align: "right",
    className: "hidden md:table-cell",
    cell: ({ version }) => version ?? 1,
  },
];

function TemplatePanel({ id, onClose }: { id: number; onClose: () => void }) {
  const { data: template, error, refetch } = useTemplate(id);
  const remove = useDeleteTemplate(id);
  const [dialog, setDialog] = useState<"edit" | "delete">();
  const close = () => setDialog(undefined);

  if (!template) {
    return (
      <SidePanel title="Template" onClose={onClose}>
        {error ? (
          <ErrorState
            error={error}
            noun="this template"
            onRetry={() => refetch()}
          />
        ) : (
          <Skeleton className="h-64" />
        )}
      </SidePanel>
    );
  }

  return (
    <SidePanel title={templateName(template.name)} onClose={onClose}>
      <div className="flex flex-wrap gap-2">
        <Can permission="notification-templates:write">
          <Button variant="outline" onClick={() => setDialog("edit")}>
            <Pencil />
            Edit
          </Button>
        </Can>
        <Can permission="notification-templates:delete">
          <Button
            variant="destructive-outline"
            onClick={() => setDialog("delete")}
          >
            <Trash2 />
            Delete
          </Button>
        </Can>
      </div>
      <PanelFacts
        items={[
          { label: "Channel", value: CHANNEL_LABELS[template.channel] },
          { label: "Version", value: template.version ?? 1 },
          { label: "Changed", value: formatDateTime(template.updatedAt) },
          { label: "Subject", value: template.subject || EMPTY },
        ]}
      />
      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Text</h3>
        <TemplateText content={template.content} />
      </section>
      <TemplatePreview subject={template.subject} content={template.content} />
      {dialog === "edit" && (
        <TemplateFormDialog template={template} onClose={close} />
      )}
      <ConfirmationDialog
        open={dialog === "delete"}
        onClose={close}
        title="Delete this template?"
        description="The version before it is used again. Without any, the notification shows only its name."
        confirmText="Delete template"
        isLoading={remove.isPending}
        onConfirm={async () => {
          try {
            await remove.mutateAsync();
            onClose();
          } catch {
            close(); // the reason is in the toast
          }
        }}
      />
    </SidePanel>
  );
}

export function TemplatesFeature() {
  const params = useListParams(["channel"]);
  const query = useTemplates(params.query);
  const { id, open, close } = useOpenRecord("template");
  const [isAdding, setAdding] = useState(false);

  const addButton = (
    <Can permission="notification-templates:write">
      <Button onClick={() => setAdding(true)}>
        <Plus />
        Add template
      </Button>
    </Can>
  );

  return (
    <Container>
      <PageHeader
        title="Notification templates"
        description="What the messages to employees say"
        actions={addButton}
      />
      <FilterBar
        params={params}
        filters={[
          {
            key: "channel",
            label: "Channel",
            type: "select",
            options: Object.entries(CHANNEL_LABELS).map(([value, label]) => ({
              value,
              label,
            })),
          },
        ]}
      />
      <DataTable
        columns={COLUMNS}
        query={query}
        params={params}
        rowKey={(template) => template.id}
        noun="templates"
        empty={{ icon: <MailOpen />, action: addButton }}
        onRowClick={(template) => open(template.id)}
      />
      {id && <TemplatePanel id={id} onClose={close} />}
      {isAdding && <TemplateFormDialog onClose={() => setAdding(false)} />}
    </Container>
  );
}
