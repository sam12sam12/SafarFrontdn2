import axios, { AxiosError } from "axios";
import Constants from "expo-constants";

import { getBearerToken } from "@/lib/auth/getBearerToken";
import { useSessionStore } from "@/Stores/useSessionStore";

/** Where the API lives. `EXPO_PUBLIC_API_URL` wins (a real device on another
 * network, a deployed API); otherwise it follows the Expo dev server's host so a
 * phone on the same Wi-Fi reaches the laptop, and falls back to loopback. */
function resolveBaseUrl() {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) return configured.replace(/\/+$/, "");

  const host = Constants.expoConfig?.hostUri?.split(":")[0];
  if (host) return `http://${host}:3000`;

  return "http://127.0.0.1:3000";
}

export const API_BASE_URL = resolveBaseUrl();

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  timeout: 15_000,
});

/** Which portal the request belongs to. The route wins over the stored role:
 * a reload or a deep link lands on /owner or /driver without going through the
 * passenger profile's portal switch, and otherwise every request would keep
 * acting as the previous portal's account (owner bookings/stats came back
 * empty). */
function activeRole() {
  if (typeof window !== "undefined") {
    const { pathname } = window.location;
    if (pathname.startsWith("/owner")) return "owner";
    if (pathname.startsWith("/driver")) return "driver";
  }
  return useSessionStore.getState().role;
}

api.interceptors.request.use(async (config) => {
  // A real Google session always wins: the backend prefers it over the demo
  // header. The header stays for the owner/driver portals, which are still
  // entered with the seeded accounts rather than a sign-in.
  const token = await getBearerToken();
  if (token) config.headers.set("Authorization", `Bearer ${token}`);

  config.headers.set("x-safar-role", activeRole());
  return config;
});

type Envelope<T> = { success: boolean; data: T; message?: string };

/** Absolute URL for a path the API returned (e.g. a driver photo). */
export function absoluteUrl(path?: string | null) {
  if (!path) return undefined;
  if (path.startsWith("http")) return path;
  return `${API_BASE_URL}${path}`;
}

export async function getData<T>(
  url: string,
  params?: Record<string, unknown>,
): Promise<T> {
  const response = await api.get<Envelope<T>>(url, { params });
  return response.data.data;
}

export async function postData<T>(url: string, body?: unknown): Promise<T> {
  const response = await api.post<Envelope<T>>(url, body ?? {});
  return response.data.data;
}

export async function patchData<T>(url: string, body?: unknown): Promise<T> {
  const response = await api.patch<Envelope<T>>(url, body ?? {});
  return response.data.data;
}

export async function deleteData<T>(url: string): Promise<T> {
  const response = await api.delete<Envelope<T>>(url);
  return response.data.data;
}

/** The message the API sent (`{ success: false, message }`), so a screen can
 * show "Seat 02 was just taken" instead of axios's generic failure. */
export function apiErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const payload = error.response?.data as { message?: string } | undefined;
    return payload?.message ?? error.message;
  }
  return error instanceof Error ? error.message : "Something went wrong";
}
