import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { env } from "@/lib/env";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const fallback = env.appUrl || "https://www.instagram.com/";
  if (!/^[0-9a-f-]{36}$/.test(id)) return NextResponse.redirect(fallback);
  const { data } = await db().from("deliveries").select("clicked_at, automations(link_url)").eq("id", id).maybeSingle();
  const url = (data as any)?.automations?.link_url ?? fallback;
  if (data && !data.clicked_at) await db().from("deliveries").update({ clicked_at: new Date().toISOString() }).eq("id", id);
  return NextResponse.redirect(url);
}
