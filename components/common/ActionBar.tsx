"use client";

import type { ReactNode } from "react";
import {
  ArrowRightLeft,
  BadgeCheck,
  Ban,
  CalendarCheck,
  ChevronDown,
  CircleDashed,
  ClipboardCheck,
  Gauge,
  Handshake,
  KeyRound,
  MessageSquarePlus,
  Pencil,
  Trash2,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { enumLabel } from "@/lib/format";

const STATUS_PREFIX = "CHANGE_STATUS:";

/** Every action the API can offer, in the order the buttons appear. */
const ACTION_LABELS = {
  CONVERT_TO_SALE: "Convert to sale",
  CONVERT_TO_RESERVATION: "Convert to reservation",
  CREATE_RESERVATION: "Reserve",
  CREATE_INQUIRY: "New lead",
  CREATE_INSPECTION: "Inspect",
  MARK_DEPOSIT_PAID: "Mark deposit paid",
  MARK_DEPOSIT_UNPAID: "Mark deposit unpaid",
  SCORE_LEAD: "Score lead",
  ASSIGN: "Assign",
  MOVE: "Move",
  EDIT: "Edit",
  RESET_PASSWORD: "Reset password",
  CANCEL: "Cancel",
  DELETE: "Delete",
} as const;

export type RecordAction = keyof typeof ACTION_LABELS;

const ICONS: Record<RecordAction, LucideIcon> = {
  CONVERT_TO_SALE: Handshake,
  CONVERT_TO_RESERVATION: CalendarCheck,
  CREATE_RESERVATION: CalendarCheck,
  CREATE_INQUIRY: MessageSquarePlus,
  CREATE_INSPECTION: ClipboardCheck,
  MARK_DEPOSIT_PAID: BadgeCheck,
  MARK_DEPOSIT_UNPAID: CircleDashed,
  SCORE_LEAD: Gauge,
  ASSIGN: UserPlus,
  MOVE: ArrowRightLeft,
  EDIT: Pencil,
  RESET_PASSWORD: KeyRound,
  CANCEL: Ban,
  DELETE: Trash2,
};

const DESTRUCTIVE: RecordAction[] = ["CANCEL", "DELETE"];

interface ActionBarProps {
  /** `allowedActions` of the record: what this user may do with it now */
  allowedActions: readonly string[] | undefined;
  handlers: Partial<Record<RecordAction, () => void>>;
  onChangeStatus?: (status: string) => void;
  /** Labels that differ for this record, for example "Cancel reservation" */
  labels?: Partial<Record<RecordAction, string>>;
  disabled?: boolean;
  /** Further buttons, for example "Share access" */
  children?: ReactNode;
}

/** The buttons of a detail page: exactly the actions the API allows. */
export function ActionBar({
  allowedActions = [],
  handlers,
  onChangeStatus,
  labels,
  disabled,
  children,
}: ActionBarProps) {
  const actions = (Object.keys(ACTION_LABELS) as RecordAction[]).filter(
    (action) => allowedActions.includes(action) && handlers[action]
  );
  const statuses = onChangeStatus
    ? allowedActions
        .filter((action) => action.startsWith(STATUS_PREFIX))
        .map((action) => action.slice(STATUS_PREFIX.length))
    : [];

  const button = (action: RecordAction, index: number) => {
    const Icon = ICONS[action];
    return (
      <Button
        key={action}
        variant={
          DESTRUCTIVE.includes(action)
            ? "destructive-outline"
            : index === 0
              ? "default"
              : "outline"
        }
        onClick={handlers[action]}
        disabled={disabled}
      >
        <Icon />
        {labels?.[action] ?? ACTION_LABELS[action]}
      </Button>
    );
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {actions.filter((a) => !DESTRUCTIVE.includes(a)).map(button)}
      {statuses.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" disabled={disabled}>
              Change status
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {statuses.map((status) => (
              <DropdownMenuItem
                key={status}
                onClick={() => onChangeStatus?.(status)}
              >
                {enumLabel(status)}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {children}
      {actions.filter((a) => DESTRUCTIVE.includes(a)).map(button)}
    </div>
  );
}
