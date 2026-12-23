"use client";

import { FileText } from "lucide-react";
import { useFileDetails } from "@/hooks/useFileDetails";
import { formatDate } from "@/lib/format";
import type { UploadedFile } from "./FileUpload";

const megabytes = (bytes = 0) =>
  bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

/** Saved files to open: name, size and date. Place it in a card. */
export function FileList({ files }: { files: UploadedFile[] }) {
  const { data: details } = useFileDetails(files.map((f) => f.fileId));
  return (
    <div className="divide-y">
      {files.map((file, index) => {
        const detail = details?.find(({ fileId }) => fileId === file.fileId);
        return (
          <a
            key={file.fileId}
            href={file.url}
            target="_blank"
            rel="noreferrer"
            className="hover:bg-accent flex items-center gap-3 px-5 py-3"
          >
            <FileText className="text-muted-foreground h-5 w-5 shrink-0" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">
              {detail?.originalFilename ?? `Document ${index + 1}`}
            </span>
            {detail && (
              <span className="text-muted-foreground text-xs">
                {megabytes(detail.fileSize)}, {formatDate(detail.createdAt)}
              </span>
            )}
          </a>
        );
      })}
    </div>
  );
}
