"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export const DEFAULT_PAGE_SIZE = 20;

/** Sort as the API takes it: "sellingPrice,desc" */
export type Sort = `${string},${"asc" | "desc"}`;

/**
 * Paging, sorting and filters of a list screen, kept in the URL so that a list
 * can be reloaded, shared and returned to. `page` counts from 0, like the API.
 *
 * `query` holds the ready-made request parameters. Use it as the `params` of
 * the request and in the query key.
 */
export function useListParams<F extends string>(
  filterKeys: readonly F[],
  pageSize = DEFAULT_PAGE_SIZE
) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const keys = filterKeys.join(",");

  const state = useMemo(() => {
    const filters: Partial<Record<F, string>> = {};
    for (const key of keys.split(",").filter(Boolean) as F[]) {
      const value = searchParams.get(key);
      if (value) filters[key] = value;
    }
    const sort = (searchParams.get("sort") ?? undefined) as Sort | undefined;
    // The URL counts from 1, as people do
    const page = Math.max(0, (Number(searchParams.get("page")) || 1) - 1);
    return {
      page,
      sort,
      filters,
      query: { ...filters, page, size: pageSize, ...(sort && { sort }) },
    };
  }, [searchParams, keys, pageSize]);

  const update = useCallback(
    (changes: Record<string, string | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      const search = next.toString();
      router.replace(search ? `${pathname}?${search}` : pathname, {
        scroll: false,
      });
    },
    [router, pathname, searchParams]
  );

  const setPage = useCallback(
    (page: number) => update({ page: page > 0 ? String(page + 1) : undefined }),
    [update]
  );
  // A different order or filter starts again at the first page
  const setSort = useCallback(
    (sort: Sort | undefined) => update({ sort, page: undefined }),
    [update]
  );
  const setFilters = useCallback(
    (changes: Partial<Record<F, string | undefined>>) =>
      update({ ...changes, page: undefined }),
    [update]
  );
  const clearFilters = useCallback(
    () =>
      update({
        page: undefined,
        ...Object.fromEntries(keys.split(",").map((key) => [key, undefined])),
      }),
    [update, keys]
  );

  return {
    ...state,
    hasFilters: Object.keys(state.filters).length > 0,
    setPage,
    setSort,
    setFilters,
    clearFilters,
  };
}

export type ListParams<F extends string = string> = ReturnType<
  typeof useListParams<F>
>;
