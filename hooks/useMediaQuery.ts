"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Below the `md` breakpoint of Tailwind */
export const PHONE = "(max-width: 767px)";

/** For layouts that differ in more than their classes */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query]
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}
