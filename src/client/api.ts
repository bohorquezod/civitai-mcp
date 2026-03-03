/**
 * Base HTTP client for CivitAI API v1.
 * Token is read from CIVITAI_API_TOKEN (set when configuring the MCP).
 */

const API_BASE = "https://civitai.com/api/v1";
const DOWNLOAD_BASE = "https://civitai.com/api/download";

function getToken(): string | undefined {
  return process.env.CIVITAI_API_TOKEN;
}

export function authHeaders(): Record<string, string> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

/**
 * Build query string from a record; skip undefined/null/empty array.
 */
export function buildQuery(params: object): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      if (value.length === 0) continue;
      for (const v of value) {
        search.append(key, String(v));
      }
      continue;
    }
    if (typeof value === "boolean") {
      search.set(key, value ? "true" : "false");
      continue;
    }
    search.set(key, String(value));
  }
  const q = search.toString();
  return q ? `?${q}` : "";
}

export async function get<T>(path: string, params: object = {}): Promise<T> {
  const url = `${API_BASE}${path}${buildQuery(params)}`;
  const res = await fetch(url, { headers: authHeaders(), redirect: "follow" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`CivitAI API error ${res.status}: ${text || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export function downloadUrl(modelVersionId: number, params?: {
  type?: string;
  format?: string;
  size?: string;
  fp?: string;
}): string {
  const token = getToken();
  const search = new URLSearchParams();
  if (params?.type) search.set("type", params.type);
  if (params?.format) search.set("format", params.format);
  if (params?.size) search.set("size", params.size);
  if (params?.fp) search.set("fp", params.fp);
  if (token) search.set("token", token);
  const q = search.toString();
  return `${DOWNLOAD_BASE}/models/${modelVersionId}${q ? `?${q}` : ""}`;
}

export { API_BASE, DOWNLOAD_BASE, getToken };
