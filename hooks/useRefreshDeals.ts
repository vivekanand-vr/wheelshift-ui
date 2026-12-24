import { useQueryClient, type QueryKey } from "@tanstack/react-query";

/**
 * A reservation or a sale also changes the vehicle, its location, the client,
 * the lead, the ledger and the dashboards, so everything on screen reloads.
 * `gone` is the key of a record that no longer exists.
 */
export function useRefreshDeals() {
  const client = useQueryClient();
  return (gone?: QueryKey) =>
    client.invalidateQueries({
      predicate: ({ queryKey }) =>
        !gone || gone.some((part, index) => queryKey[index] !== part),
    });
}
