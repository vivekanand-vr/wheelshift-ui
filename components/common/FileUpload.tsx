"use client";

import { useId, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileText, Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFileDetails } from "@/hooks/useFileDetails";
import { api, getApiErrorMessage, unwrap } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ApiResponse, Dto, DtoWith } from "@/types";

type FileType = Dto<"FileTypeInfoResponse">;

export interface UploadedFile {
  fileId: string;
  url?: string;
  name?: string;
}

interface FileUploadProps {
  label: string;
  kind: "images" | "documents";
  value: UploadedFile[];
  /** The full new list. Submit its `fileId`s with the form. */
  onChange: (files: UploadedFile[]) => void;
  multiple?: boolean;
  /** The first photo is the main one; the others can take its place */
  firstIsMain?: boolean;
  disabled?: boolean;
  /** Lets the form wait: saving during an upload would lose the file */
  onUploadingChange?: (uploading: boolean) => void;
}

const KIND_TYPES = {
  images: ["IMAGE"],
  documents: ["PDF", "DOCUMENT", "EXCEL", "CSV", "IMAGE"],
};

const UPLOAD_TIMEOUT = 120_000;

const uploadFile = async (file: File): Promise<UploadedFile> => {
  const body = new FormData();
  body.append("file", file);
  const saved = unwrap(
    await api.post<ApiResponse<DtoWith<"FileMetadataResponse", "fileId">>>(
      "/files/upload",
      body,
      {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: UPLOAD_TIMEOUT,
      }
    )
  );
  return { fileId: saved.fileId, url: saved.publicUrl, name: file.name };
};

/** Why a file cannot be uploaded, or undefined when it can. */
export function checkFile(
  file: Pick<File, "name" | "size">,
  types: FileType[]
): string | undefined {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const type = types.find((t) => t.allowedExtensions?.includes(extension));
  if (!type) return `${file.name}: this file type is not accepted`;
  if (type.maxSizeBytes && file.size > type.maxSizeBytes) {
    const limit = Math.floor(type.maxSizeBytes / 1024 / 1024);
    return `${file.name}: larger than ${limit} MB`;
  }
}

/** Uploads files at once and hands their ids to the form. */
export function FileUpload({
  label,
  kind,
  value,
  onChange,
  multiple = false,
  firstIsMain = false,
  disabled = false,
  onUploadingChange,
}: FileUploadProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  const { data: allTypes } = useQuery({
    queryKey: ["meta", "file-types"],
    queryFn: async () =>
      unwrap(await api.get<ApiResponse<FileType[]>>("/meta/file-types")),
    staleTime: Infinity,
  });
  // A saved record gives only ids; photos speak for themselves
  const { data: details } = useFileDetails(
    kind === "documents"
      ? value.filter((file) => !file.name).map((file) => file.fileId)
      : []
  );
  const nameOf = (file: UploadedFile) =>
    file.name ??
    details?.find(({ fileId }) => fileId === file.fileId)?.originalFilename;
  const types = allTypes?.filter((t) => KIND_TYPES[kind].includes(t.type!));
  const extensions = types?.flatMap((t) => t.allowedExtensions ?? []) ?? [];

  const handleFiles = async (files: File[]) => {
    const problems: string[] = [];
    const uploaded: UploadedFile[] = [];
    setUploading(true);
    onUploadingChange?.(true);

    for (const file of files) {
      const problem = types && checkFile(file, types);
      if (problem) {
        problems.push(problem);
        continue;
      }
      try {
        uploaded.push(await uploadFile(file));
      } catch (error) {
        const reason = getApiErrorMessage(error, "upload failed");
        problems.push(`${file.name}: ${reason}`);
      }
    }

    setUploading(false);
    setErrors(problems);
    if (uploaded.length > 0) {
      onChange(multiple ? [...value, ...uploaded] : uploaded.slice(-1));
    }
    onUploadingChange?.(false);
  };

  return (
    <div className="space-y-2">
      {value.length > 0 && (
        <ul
          className={cn(
            kind === "images" ? "flex flex-wrap gap-3" : "space-y-2"
          )}
        >
          {value.map((file, index) => (
            <li
              key={file.fileId}
              className={cn(
                "relative rounded-lg border",
                kind === "images"
                  ? "h-24 w-24 overflow-hidden"
                  : "flex items-center gap-2 py-1 pr-10 pl-3"
              )}
            >
              {kind === "images" ? (
                // Signed URLs expire, so the image optimiser must not cache them
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={file.url}
                  alt={file.name ?? label}
                  className="h-full w-full object-cover"
                />
              ) : (
                <>
                  <FileText className="text-muted-foreground h-4 w-4 shrink-0" />
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noreferrer"
                    className="truncate py-1 text-sm hover:underline"
                  >
                    {nameOf(file) ?? "Document"}
                  </a>
                </>
              )}
              <Button
                type="button"
                variant="secondary"
                size="icon-sm"
                className="absolute top-1 right-1 size-6"
                disabled={disabled}
                aria-label={`Remove ${nameOf(file) ?? "file"}`}
                onClick={() =>
                  onChange(value.filter((f) => f.fileId !== file.fileId))
                }
              >
                <X className="size-3.5" />
              </Button>
              {firstIsMain &&
                (index === 0 ? (
                  <span className="bg-background/90 absolute inset-x-0 bottom-0 py-0.5 text-center text-xs font-medium">
                    Main photo
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() =>
                      onChange([
                        file,
                        ...value.filter((f) => f.fileId !== file.fileId),
                      ])
                    }
                    className="bg-background/90 hover:bg-accent absolute inset-x-0 bottom-0 cursor-pointer py-0.5 text-center text-xs"
                  >
                    Make main
                  </button>
                ))}
            </li>
          ))}
        </ul>
      )}

      <input
        ref={input}
        id={id}
        type="file"
        className="sr-only"
        tabIndex={-1}
        aria-label={label}
        multiple={multiple}
        accept={extensions.map((extension) => `.${extension}`).join(",")}
        disabled={disabled || uploading}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = ""; // the same file may be chosen again
          if (files.length > 0) void handleFiles(files);
        }}
      />
      <Button
        type="button"
        variant="outline"
        disabled={disabled || uploading}
        onClick={() => input.current?.click()}
      >
        {uploading ? <Loader2 className="animate-spin" /> : <Upload />}
        {uploading ? "Uploading…" : label}
      </Button>

      {errors.map((error) => (
        <p key={error} role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ))}
    </div>
  );
}
