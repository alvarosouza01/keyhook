import { createHash } from "crypto";
import { cookies } from "next/headers";
import { env } from "./env";

export const adminCookieValue = () =>
  createHash("sha256").update(env.adminPassword + ":" + env.appSecret).digest("hex");

export async function isAdmin() {
  if (!env.adminPassword) return false;
  const c = (await cookies()).get("admin")?.value;
  return c === adminCookieValue();
}
