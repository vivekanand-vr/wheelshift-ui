import type { components } from "./generated/api";

type Schemas = components["schemas"];

/**
 * A backend DTO, generated from the OpenAPI spec (`npm run generate:types`).
 * The API leaves empty fields out and the spec does not say which are always
 * present, so every field is optional. Use `DtoWith` where one is guaranteed.
 */
export type Dto<K extends keyof Schemas> = Schemas[K];

/** `Dto`, with the named fields always present. */
export type DtoWith<
  K extends keyof Schemas,
  F extends keyof Schemas[K],
> = Schemas[K] & Required<Pick<Schemas[K], F>>;

/** One page of any list endpoint. Pages count from 0. */
export interface Page<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
