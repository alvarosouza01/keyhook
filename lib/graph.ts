import { env } from "./env";
import { logEvent } from "./db";

const base = () => `https://graph.facebook.com/${env.graphVersion}`;

export async function graph(path: string, opts: { method?: string; token?: string; body?: unknown; query?: Record<string, string> } = {}) {
  const url = new URL(base() + path);
  for (const [k, v] of Object.entries(opts.query ?? {})) url.searchParams.set(k, v);
  if (opts.token) url.searchParams.set("access_token", opts.token);
  const res = await fetch(url, {
    method: opts.method ?? "GET",
    headers: opts.body ? { "Content-Type": "application/json" } : undefined,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  const safePath = path.split("?")[0];
  if (!res.ok) await logEvent("graph_error", { path: safePath, status: res.status, error: json });
  return { ok: res.ok, status: res.status, json };
}
