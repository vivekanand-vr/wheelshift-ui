"use client";

import { useId, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertTriangle } from "lucide-react";

interface ConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title?: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: "default" | "destructive";
  isLoading?: boolean;
  /** A text to type first, for changes with a wide effect */
  typed?: string;
}

/** The content exists only while the dialog is open, so the text starts empty. */
function Confirmation({
  onClose,
  onConfirm,
  title,
  description,
  confirmText,
  cancelText,
  variant,
  isLoading,
  typed,
}: Omit<ConfirmationDialogProps, "open">) {
  const inputId = useId();
  const [text, setText] = useState("");
  const isTyped =
    !typed || text.trim().toLowerCase() === typed.trim().toLowerCase();

  return (
    <form
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation(); // it may be opened from within a form
        if (isTyped && !isLoading) void onConfirm();
      }}
    >
      <DialogHeader>
        <div className="flex items-center gap-3">
          {variant === "destructive" && (
            <div className="bg-destructive-soft flex size-10 shrink-0 items-center justify-center rounded-full">
              <AlertTriangle className="text-destructive h-5 w-5" />
            </div>
          )}
          <DialogTitle>{title}</DialogTitle>
        </div>
        <DialogDescription className="pt-1">{description}</DialogDescription>
      </DialogHeader>
      {typed && (
        <div className="space-y-2">
          <Label htmlFor={inputId}>Type &quot;{typed}&quot; to confirm</Label>
          <Input
            id={inputId}
            value={text}
            autoComplete="off"
            onChange={(event) => setText(event.target.value)}
          />
        </div>
      )}
      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isLoading}
        >
          {cancelText}
        </Button>
        <Button
          type="submit"
          variant={variant}
          disabled={isLoading || !isTyped}
        >
          {isLoading ? "Please wait…" : confirmText}
        </Button>
      </DialogFooter>
    </form>
  );
}

/**
 * Confirmation dialog component for user actions that require confirmation
 */
export function ConfirmationDialog({
  open,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "destructive",
  isLoading = false,
  ...rest
}: ConfirmationDialogProps) {
  return (
    <Dialog open={open} onOpenChange={rest.onClose}>
      <DialogContent className="sm:max-w-md">
        <Confirmation
          title={title}
          description={description}
          confirmText={confirmText}
          cancelText={cancelText}
          variant={variant}
          isLoading={isLoading}
          {...rest}
        />
      </DialogContent>
    </Dialog>
  );
}
