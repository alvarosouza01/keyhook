import { createClient } from "@supabase/supabase-js";
import { env } from "./env";

export const db = () =>
  createClient(env.supabaseUrl, env.supabaseKey, { auth: { persistSession: false } });

export async function logEvent(kind: string, payload: unknown) {
  try {
    await db().from("events").insert({ kind, payload });
  } catch (e) {
    console.error("logEvent", e);
  }
}

export async function getSetting(key: string): Promise<string | null> {
  const { data } = await db().from("settings").select("value").eq("key", key).maybeSingle();
  return data?.value ?? null;
}

export async function setSetting(key: string, value: string) {
  await db().from("settings").upsert({ key, value, updated_at: new Date().toISOString() });
}
