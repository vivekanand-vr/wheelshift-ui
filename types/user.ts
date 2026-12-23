import type { Dto } from "./api";

export type UserRole = NonNullable<Dto<"AuthResponse">["roles"]>[number];
