/**
 * The five tones. `badge` is a soft fill with its text, `dot` a small full mark.
 * Colour always comes with a text label.
 */
export const TONES = {
  neutral: {
    badge: "bg-secondary text-secondary-foreground",
    dot: "bg-muted-foreground",
  },
  info: { badge: "bg-info-soft text-info", dot: "bg-info" },
  success: { badge: "bg-success-soft text-success", dot: "bg-success" },
  warning: { badge: "bg-warning-soft text-warning", dot: "bg-warning" },
  danger: {
    badge: "bg-destructive-soft text-destructive",
    dot: "bg-destructive",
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
