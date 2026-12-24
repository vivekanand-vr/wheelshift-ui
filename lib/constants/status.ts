/** The five status colours. Colour always comes with its text label. */
export const TONES = {
  neutral: {
    badge:
      "bg-neutral-200 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-300",
    dot: "bg-neutral-500",
  },
  info: {
    badge: "bg-blue-200 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    dot: "bg-blue-500",
  },
  success: {
    badge: "bg-green-200 text-green-800 dark:bg-green-900 dark:text-green-300",
    dot: "bg-green-500",
  },
  warning: {
    badge: "bg-amber-200 text-amber-800 dark:bg-amber-900 dark:text-amber-300",
    dot: "bg-amber-500",
  },
  danger: {
    badge: "bg-red-200 text-red-800 dark:bg-red-900 dark:text-red-200",
    dot: "bg-red-500",
  },
} as const;

export type Tone = keyof typeof TONES;

/** Status value → tone. A value means the same wherever it is used. */
const STATUS_TONES: Record<string, Tone> = {
  // Vehicles
  AVAILABLE: "success",
  RESERVED: "info",
  MAINTENANCE: "warning",
  INSPECTION_PENDING: "warning",
  ON_HOLD: "warning",
  TRANSFER_PENDING: "info",
  DAMAGED: "danger",
  // Clients and employees
  ACTIVE: "success",
  SUSPENDED: "danger",
  // Leads, reservations and tasks
  OPEN: "warning",
  IN_PROGRESS: "info",
  RESPONDED: "success",
  PENDING: "warning",
  CONFIRMED: "success",
  FULFILLED: "info",
  CANCELLED: "danger",
  REVIEW: "warning",
  DONE: "success",
  // Ratings of an inspection
  EXCELLENT: "success",
  GOOD: "success",
  FAIR: "warning",
  POOR: "danger",
  // Priorities and severities
  MEDIUM: "warning",
  HIGH: "danger",
  INFO: "info",
  WARN: "warning",
  WARNING: "warning",
  CRITICAL: "danger",
  ERROR: "danger",
};

/** Anything not listed (SOLD, CLOSED, EXPIRED, LOW, …) is neutral. */
export const statusTone = (status: string | undefined): Tone =>
  STATUS_TONES[status ?? ""] ?? "neutral";
