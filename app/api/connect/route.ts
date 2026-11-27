import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { env } from "@/lib/env";
import { isAdmin } from "@/lib/auth";

export async function GET(req: Request) {
  if (!(await isAdmin())) return NextResponse.redirect(new URL("/admin", req.url));
  const state = randomBytes(16).toString("hex");
  const u = new URL(`https://www.facebook.com/${env.graphVersion}/dialog/oauth`);
  u.searchParams.set("client_id", env.appId);
  u.searchParams.set("redirect_uri", `${env.appUrl}/api/connect/callback`);
  u.searchParams.set("config_id", env.configId);
  u.searchParams.set("response_type", "code");
  u.searchParams.set("override_default_response_type", "true");
  u.searchParams.set("state", state);
  const res = NextResponse.redirect(u);
  res.cookies.set("oauth_state", state, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 600 });
  return res;
}
