import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { adminCookieValue } from "@/lib/auth";

export async function POST(req: Request) {
  const form = await req.formData();
  const ok = env.adminPassword && form.get("password") === env.adminPassword;
  const next = String(form.get("next") ?? "/admin");
  const dest = next.startsWith("/") && !next.startsWith("//") ? next : "/admin";
  const res = NextResponse.redirect(new URL(dest + (ok ? "" : "?error=1"), req.url), 303);
  if (ok) res.cookies.set("admin", adminCookieValue(), { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return res;
}
