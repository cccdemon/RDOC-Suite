import type { ApiError } from "../shared/types";

// Vite's BASE_URL carries the public prefix ("/fp2-test/"); the proxy strips it.
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

let csrf: string | null = null;
export function setCsrf(token: string | null): void {
  csrf = token;
}

export class ApiFailure extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
  ) {
    super(message);
  }
}

export async function api<T>(method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE", path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["content-type"] = "application/json";
  if (method !== "GET" && csrf) headers["x-csrf-token"] = csrf;
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, credentials: "same-origin", body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiFailure("Keine Verbindung zum Server. Prüfe deine Internetverbindung und versuche es noch einmal.", 0, "network");
  }
  const text = await res.text();
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  if (!res.ok) {
    const err = (json as ApiError | null)?.error;
    throw new ApiFailure(err?.message ?? "Das hat nicht geklappt. Bitte noch einmal versuchen.", res.status, err?.code ?? "unknown");
  }
  return json as T;
}

/** `returnTo` is the in-app path (without the public prefix). */
export function discordLoginUrl(returnTo: string): string {
  return `${BASE}/auth/discord/start?returnTo=${encodeURIComponent(returnTo)}`;
}

export function message(e: unknown): string {
  return e instanceof Error ? e.message : "Das hat nicht geklappt. Bitte noch einmal versuchen.";
}
