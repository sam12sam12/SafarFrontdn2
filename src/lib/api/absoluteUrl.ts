import { API_BASE_URL } from "./baseUrl";

/** Absolute URL for a path the API returned (e.g. a driver photo).
 *
 * Deliberately a leaf module (no axios, no auth) so the response mappers can
 * use it without pulling in the HTTP client — a mapper that reaches into
 * `client.ts` breaks whenever that module is still initialising (a stale
 * bundle or a hot reload leaves the binding undefined, and every screen that
 * maps a driver dies with "undefined is not a function").
 *
 * The argument is `unknown` on purpose: response fields are untrusted, and a
 * malformed one must not take the whole screen down. */
export function absoluteUrl(path?: unknown): string | undefined {
  if (typeof path !== "string" || path.length === 0) return undefined;
  if (path.startsWith("http")) return path;
  return `${API_BASE_URL}${path}`;
}
