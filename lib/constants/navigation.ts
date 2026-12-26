import {
  ArrowLeftRight,
  Bike,
  BookOpen,
  Calendar,
  CalendarCheck,
  Car,
  ClipboardCheck,
  Contact,
  FileText,
  Handshake,
  LayoutDashboard,
  MailOpen,
  MessageSquare,
  ScrollText,
  ShieldUser,
  Users,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import { hasPermission, type PermissionCode } from "@/lib/rbac/permissions";

export interface NavigationItem {
  title: string;
  href: string;
  icon: LucideIcon;
  /** Needed to see the item and to open its page. None: every signed-in user. */
  permission?: PermissionCode;
}

export interface NavigationGroup {
  title?: string;
  items: NavigationItem[];
}

export const navigationGroups: NavigationGroup[] = [
  {
    items: [{ title: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Inventory",
    items: [
      { title: "Cars", href: "/cars", icon: Car, permission: "cars:read" },
      {
        title: "Motorcycles",
        href: "/motorcycles",
        icon: Bike,
        permission: "motorcycles:read",
      },
      {
        title: "Inspections",
        href: "/inspections",
        icon: ClipboardCheck,
        permission: "inspections:read",
      },
      {
        title: "Locations",
        href: "/locations",
        icon: Warehouse,
        permission: "storage:read",
      },
      {
        title: "Vehicle models",
        href: "/vehicle-models",
        icon: BookOpen,
        permission: "vehicle-models:read",
      },
    ],
  },
  {
    title: "Customers",
    items: [
      {
        title: "Leads",
        href: "/leads",
        icon: MessageSquare,
        permission: "inquiries:read",
      },
      {
        title: "Clients",
        href: "/clients",
        icon: Contact,
        permission: "clients:read",
      },
    ],
  },
  {
    title: "Sales",
    items: [
      {
        title: "Reservations",
        href: "/reservations",
        icon: CalendarCheck,
        permission: "reservations:read",
      },
      {
        title: "Sales",
        href: "/sales",
        icon: Handshake,
        permission: "sales:read",
      },
    ],
  },
  {
    title: "Finance",
    items: [
      {
        title: "Transactions",
        href: "/transactions",
        icon: ArrowLeftRight,
        permission: "transactions:read",
      },
    ],
  },
  {
    title: "Work",
    items: [
      {
        title: "Tasks",
        href: "/tasks",
        icon: FileText,
        permission: "tasks:read",
      },
      {
        title: "Calendar",
        href: "/calendar",
        icon: Calendar,
        permission: "events:read",
      },
    ],
  },
  {
    title: "Admin",
    items: [
      {
        title: "Employees",
        href: "/employees",
        icon: Users,
        permission: "employees:read",
      },
      {
        title: "Roles and permissions",
        href: "/access-control",
        icon: ShieldUser,
        permission: "rbac:read",
      },
      {
        title: "Audit log",
        href: "/audit-log",
        icon: ScrollText,
        permission: "audit-logs:read",
      },
      {
        title: "Notification templates",
        href: "/settings/templates",
        icon: MailOpen,
        permission: "notification-templates:read",
      },
    ],
  },
];

const allowed = (item: NavigationItem, held?: readonly string[]) =>
  !item.permission || hasPermission(held, item.permission);

/** The menu for a user: items they may not open, and empty groups, are gone. */
export function getNavigation(held?: readonly string[]): NavigationGroup[] {
  return navigationGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => allowed(item, held)),
    }))
    .filter((group) => group.items.length > 0);
}

export const isWithin = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

/** Whether the user may open a page: that of a menu item, or one below it */
export function canOpen(
  pathname: string,
  held: readonly string[] | undefined
): boolean {
  return navigationGroups
    .flatMap((group) => group.items)
    .filter((item) => isWithin(pathname, item.href))
    .every((item) => allowed(item, held));
}

/** Pages that everybody reaches from the header, not from the menu */
const PERSONAL_PAGES: Record<string, string> = {
  "/profile": "Profile",
  "/notifications": "Notifications",
  "/settings/notifications": "Notification settings",
};

/** Where a page is: its group in the menu, if it has one, and its section */
export function placeOf(pathname: string): { group?: string; title?: string } {
  for (const { title: group, items } of navigationGroups) {
    const item = items.find(({ href }) => isWithin(pathname, href));
    if (item) return { group, title: item.title };
  }
  return { group: "Account", title: PERSONAL_PAGES[pathname] };
}

/**
 * Pages of records that can be shared with somebody whose role does not open
 * them. Only the API knows the shares, so it decides.
 */
export const isShareable = (pathname: string) =>
  /^\/(cars|clients|leads|reservations|sales|transactions)\/\d+(\/edit)?$/.test(
    pathname
  );
