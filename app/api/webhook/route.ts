import { createHmac, timingSafeEqual } from "crypto";
import { env } from "@/lib/env";
import { graph } from "@/lib/graph";
import { db, getSetting, logEvent } from "@/lib/db";
import { matchesKeyword } from "@/lib/text";

export async function GET(req: Request) {
  const p = new URL(req.url).searchParams;
  if (p.get("hub.mode") === "subscribe" && env.verifyToken && p.get("hub.verify_token") === env.verifyToken) {
    return new Response(p.get("hub.challenge") ?? "", { status: 200 });
  }
  return new Response("forbidden", { status: 403 });
}

function validSignature(raw: string, header: string | null) {
  if (!header?.startsWith("sha256=") || !env.appSecret) return false;
  const expected = createHmac("sha256", env.appSecret).update(raw).digest("hex");
  const a = Buffer.from(header.slice(7));
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

type Automation = { id: string; keyword: string; message: string; button_title: string; link_url: string; media_id: string | null };

async function handleComment(igId: string, token: string, v: any) {
  if (!v?.id || v.from?.id === igId) return;
  const { data: autos } = await db().from("automations").select("*").eq("active", true);
  const mediaId = v.media?.id ?? null;
  const auto = (autos as Automation[] | null)?.find(
    (a) => (!a.media_id || a.media_id === mediaId) && matchesKeyword(String(v.text ?? ""), a.keyword),
  );
  if (!auto) return;

  // Duplicate protection: comment_id is unique, so the same comment is answered once
  const { data: d, error } = await db().from("deliveries")
    .insert({ automation_id: auto.id, comment_id: v.id, ig_user_id: v.from?.id, username: v.from?.username, media_id: mediaId })
    .select("id").single();
  if (error || !d) return; // already answered

  const link = `${env.appUrl}/l/${d.id}`;
  const title = (auto.button_title || "Open").slice(0, 20);
  let r = await graph(`/${igId}/messages`, {
    method: "POST", token,
    body: { recipient: { comment_id: v.id }, message: { attachment: { type: "template", payload: { template_type: "button", text: auto.message.slice(0, 640), buttons: [{ type: "web_url", url: link, title }] } } } },
  });
  if (!r.ok) {
    r = await graph(`/${igId}/messages`, {
      method: "POST", token,
      body: { recipient: { comment_id: v.id }, message: { text: `${auto.message}\n\n${link}`.slice(0, 1000) } },
    });
  }
  await db().from("deliveries").update({ sent_ok: r.ok }).eq("id", d.id);
  await logEvent(r.ok ? "send_ok" : "send_fail", { automation: auto.id, comment_id: v.id, username: v.from?.username, status: r.status, response: r.json });
}

export async function POST(req: Request) {
  const raw = await req.text();
  if (!validSignature(raw, req.headers.get("x-hub-signature-256"))) {
    await logEvent("webhook_bad_signature", { length: raw.length });
    return new Response("bad signature", { status: 401 });
  }
  const body = JSON.parse(raw);
  await logEvent("webhook", body);
  try {
    const token = await getSetting("ig_token");
    const igId = (await getSetting("ig_user_id")) ;
    if (!token || !igId) return new Response("ok");
    for (const entry of body.entry ?? []) {
      for (const ch of entry.changes ?? []) {
        if (ch.field === "comments") await handleComment(igId, token, ch.value);
      }
    }
  } catch (e) {
    await logEvent("webhook_error", { message: String(e) });
  }
  return new Response("ok");
}
