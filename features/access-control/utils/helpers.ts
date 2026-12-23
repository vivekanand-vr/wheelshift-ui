import type { SubjectType, AccessLevel, Permission } from "../types";

const formatResourceName = (resource: string) =>
  resource
    .replace(/[_-]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const groupPermissionsByResource = (permissions: Permission[]) =>
  permissions.reduce<Record<string, Permission[]>>((groups, permission) => {
    (groups[permission.resource] ??= []).push(permission);
    return groups;
  }, {});

function formatDateTime(date: string | Date): string {
  const dateObj = new Date(date);

  const day = dateObj.getDate();
  const suffix = getDaySuffix(day);
  const month = dateObj.toLocaleString("en-US", { month: "long" });
  const year = dateObj.getFullYear();
  const time = dateObj.toLocaleString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return `${day}${suffix} ${month} ${year} at ${time}`;
}

function getDaySuffix(day: number): string {
  if (day >= 11 && day <= 13) return "th";
  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}

const getAccessColor = (level: AccessLevel) => {
  switch (level) {
    case "READ":
      return "text-blue-600";
    case "WRITE":
      return "text-orange-600";
    case "ADMIN":
      return "text-red-600";
    default:
      return "text-gray-600";
  }
};

const getSubjectColor = (type: SubjectType) => {
  switch (type) {
    case "EMPLOYEE":
      return "text-blue-600";
    case "ROLE":
      return "text-purple-600";
    default:
      return "text-gray-600";
  }
};

// Written out in full so that Tailwind generates the classes
const ICON_BACKGROUNDS: Record<string, string> = {
  amber: "bg-amber-500/10 ring-1 ring-amber-500/20",
  blue: "bg-blue-500/10 ring-1 ring-blue-500/20",
  cyan: "bg-cyan-500/10 ring-1 ring-cyan-500/20",
  emerald: "bg-emerald-500/10 ring-1 ring-emerald-500/20",
  green: "bg-green-500/10 ring-1 ring-green-500/20",
  indigo: "bg-indigo-500/10 ring-1 ring-indigo-500/20",
  orange: "bg-orange-500/10 ring-1 ring-orange-500/20",
  pink: "bg-pink-500/10 ring-1 ring-pink-500/20",
  purple: "bg-purple-500/10 ring-1 ring-purple-500/20",
  red: "bg-red-500/10 ring-1 ring-red-500/20",
  rose: "bg-rose-500/10 ring-1 ring-rose-500/20",
  slate: "bg-slate-500/10 ring-1 ring-slate-500/20",
  teal: "bg-teal-500/10 ring-1 ring-teal-500/20",
  violet: "bg-violet-500/10 ring-1 ring-violet-500/20",
  yellow: "bg-yellow-500/10 ring-1 ring-yellow-500/20",
};

/**
 * Get the tile background that matches an icon color
 * @param color - Icon color classes (e.g., "text-purple-600 dark:text-purple-400")
 * @returns Tailwind CSS classes for background and ring
 */
const getIconBackground = (color: string): string => {
  const name = color.match(/text-([a-z]+)-/)?.[1] ?? "";
  return ICON_BACKGROUNDS[name] ?? "bg-gray-500/10 ring-1 ring-gray-500/20";
};

export {
  formatResourceName,
  groupPermissionsByResource,
  formatDateTime,
  getAccessColor,
  getSubjectColor,
  getIconBackground,
  getDaySuffix,
};
