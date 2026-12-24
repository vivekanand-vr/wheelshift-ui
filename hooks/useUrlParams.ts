"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/**
 * Reads the URL parameters of the page and changes some of them; an empty
 * value removes one. Whatever lives there can be reloaded, shared and
 * returned to.
 */
export function useUrlParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /** The address with the given changes */
  const hrefWith = useCallback(
    (changes: Record<string, string | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      const search = next.toString();
      return search ? `${pathname}?${search}` : pathname;
    },
    [pathname, searchParams]
  );

  const update = useCallback(
    (changes: Record<string, string | undefined>) =>
      router.replace(hrefWith(changes), { scroll: false }),
    [router, hrefWith]
  );

  return { searchParams, hrefWith, update };
}

/** The record that is open in a side panel, for example `?task=12` */
export function useOpenRecord(key: string) {
  const { searchParams, update } = useUrlParams();
  return {
    id: Number(searchParams.get(key)) || undefined,
    open: (id: number) => update({ [key]: String(id) }),
    close: () => update({ [key]: undefined }),
  };
}
