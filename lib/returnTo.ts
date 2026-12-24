const HOME = "/dashboard";

/** The login page; signing in leads back to the page that is open now. */
export function loginPath(): string {
  const { pathname, search } = window.location;
  const here = pathname + search;
  return ["/", HOME].includes(here) || pathname.startsWith("/login")
    ? "/login"
    : `/login?next=${encodeURIComponent(here)}`;
}

/** Where to go after signing in. Never to another site, whatever the link says. */
export function pageAfterLogin(search: string): string {
  const next = new URLSearchParams(search).get("next");
  if (!next) return HOME;
  try {
    const base = "http://app.invalid";
    const url = new URL(next, base);
    const isOurs = url.origin === base && !url.pathname.startsWith("//");
    if (!isOurs || url.pathname.startsWith("/login")) return HOME;
    return url.pathname + url.search;
  } catch {
    return HOME;
  }
}
