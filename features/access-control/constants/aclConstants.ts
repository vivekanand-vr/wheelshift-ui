import {
  LucideIcon,
  Eye,
  Edit,
  Shield,
  User,
  Users,
  Car,
  MessageSquare,
  Calendar,
  ShoppingCart,
  Receipt,
} from "lucide-react";
import { AccessLevel, ResourceType, SubjectType } from "../types";

const RESOURCE_TYPES: ResourceType[] = [
  "CAR",
  "CLIENT",
  "INQUIRY",
  "RESERVATION",
  "SALE",
  "TRANSACTION",
];

const RESOURCE_TYPE_ICONS: Record<ResourceType, LucideIcon> = {
  CAR: Car,
  CLIENT: Users,
  INQUIRY: MessageSquare,
  RESERVATION: Calendar,
  SALE: ShoppingCart,
  TRANSACTION: Receipt,
};

const SUBJECT_TYPES: SubjectType[] = ["EMPLOYEE", "ROLE"];
const ACCESS_LEVELS: AccessLevel[] = ["READ", "WRITE", "ADMIN"];

const ACCESS_LEVEL_ICONS: Record<AccessLevel, LucideIcon> = {
  READ: Eye,
  WRITE: Edit,
  ADMIN: Shield,
};

const ACCESS_LEVEL_DESCRIPTIONS: Record<AccessLevel, string> = {
  READ: "View only access",
  WRITE: "View and modify access",
  ADMIN: "Full control including ACL management",
};

const SUBJECT_TYPE_ICONS: Record<SubjectType, LucideIcon> = {
  EMPLOYEE: User,
  ROLE: Users,
};

const SUBJECT_TYPE_DESCRIPTIONS: Record<SubjectType, string> = {
  EMPLOYEE: "Grant access to a specific employee",
  ROLE: "Grant access to all employees with a role",
};

export {
  RESOURCE_TYPES,
  RESOURCE_TYPE_ICONS,
  SUBJECT_TYPES,
  ACCESS_LEVELS,
  ACCESS_LEVEL_ICONS,
  ACCESS_LEVEL_DESCRIPTIONS,
  SUBJECT_TYPE_ICONS,
  SUBJECT_TYPE_DESCRIPTIONS,
};
