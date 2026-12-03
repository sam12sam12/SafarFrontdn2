import { authClient } from "./authClient";

/** better-auth's client doesn't auto-attach the session to a separately built
 * axios instance. The stored value is a cookie string like
 * `__Secure-better-auth.session_token=<token>; ...`; this pulls the token out
 * so it can be sent as `Authorization: Bearer <token>` (the backend has the
 * `bearer()` plugin). One place knows how to parse that string. */
export async function getBearerToken(): Promise<string | undefined> {
  try {
    const cookie = await authClient.getCookie();
    const token = cookie
      ?.split(";")
      .map((part) => part.trim())
      .find((part) => part.includes("session_token="))
      ?.split("session_token=")[1];

    return token ? decodeURIComponent(token) : undefined;
  } catch {
    return undefined;
  }
}
