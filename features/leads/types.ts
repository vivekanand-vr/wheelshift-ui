import type { DtoWith } from "@/types";

/** The API calls it an inquiry */
export type Lead = DtoWith<"InquiryResponse", "id" | "clientId">;
export type LeadStatus = NonNullable<Lead["status"]>;
export type LeadScore = DtoWith<"LeadScoreResponse", "inquiryId">;
