import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { env } from "@/lib/env";
import { isAdmin } from "@/lib/auth";
import { graph } from "@/lib/graph";
import { logEvent, setSetting } from "@/lib/db";

export async function GET(req: Request) {
  const back = (msg: string) => NextResponse.redirect(new URL(`/admin?msg=${encodeURIComponent(msg)}`, req.url));
  if (!(await isAdmin())) return back("sign in first");
  const url = new URL(req.url);
  const state = (await cookies()).get("oauth_state")?.value;
  if (!state || state !== url.searchParams.get("state")) return back("invalid state, try again");
  const code = url.searchParams.get("code");
  if (!code) {
    await logEvent("connect_denied", { error: url.searchParams.get("error"), reason: url.searchParams.get("error_reason") });
    return back("login cancelled or declined");
  }

  const tok = await graph("/oauth/access_token", {
    query: { client_id: env.appId, client_secret: env.appSecret, redirect_uri: `${env.appUrl}/api/connect/callback`, code },
  });
  const token: string | undefined = tok.json?.access_token;
  if (!token) return back("could not exchange the code for a token, see events");
  await logEvent("connect_token_ok", { expires_in: tok.json?.expires_in ?? null, token_type: tok.json?.token_type ?? null });

  const accts = await graph("/me/assigned_instagram_accounts", { token, query: { fields: "id,username" } });
  await logEvent("assigned_instagram_accounts", accts.json);
  const first = accts.json?.data?.[0];
  const igId: string = first?.id ;
  if (!igId) return back("no Instagram account found in the login configuration");

  const me = await graph(`/${igId}`, { token, query: { fields: "id,username" } });
  await logEvent("ig_account", me.json);

  const sub = await graph(`/${igId}/subscribed_apps`, {
    method: "POST", token, query: { subscribed_fields: "comments,messages,messaging_postbacks" },
  });
  await logEvent("subscribed_apps", sub.json);

  await setSetting("ig_token", token);
  await setSetting("ig_user_id", igId);
  await setSetting("ig_username", me.json?.username ?? first?.username ?? "");
  const res = NextResponse.redirect(new URL("/admin?ok=1", req.url));
  res.cookies.delete("oauth_state");
  return res;
}
