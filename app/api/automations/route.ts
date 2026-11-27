import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.redirect(new URL("/admin", req.url), 303);
  const f = await req.formData();
  const s = (k: string) => String(f.get(k) ?? "").trim();
  const id = s("id");
  const back = (q = "") => NextResponse.redirect(new URL(`/admin${q}`, req.url), 303);

  if (s("action") === "delete" && id) {
    const { data } = await db().from("automations").select("active").eq("id", id).single();
    if (data?.active) return back(`?error=db&msg=${encodeURIComponent("Pause the automation before deleting it")}`);
    const { error } = await db().from("automations").delete().eq("id", id);
    if (error) return back(`?error=db&msg=${encodeURIComponent(error.message)}`);
    return back("?deleted=1");
  }

  if (s("action") === "toggle" && id) {
    const { data } = await db().from("automations").select("active").eq("id", id).single();
    const { error } = await db().from("automations").update({ active: !data?.active }).eq("id", id);
    if (error) return back(`?error=db&msg=${encodeURIComponent(error.message)}`);
    return back();
  }

  const row = {
    name: s("name"), keyword: s("keyword"), message: s("message"),
    button_title: s("button_title").slice(0, 20) || "Open",
    link_url: s("link_url"), media_id: s("media_id") || null,
  };
  if (!row.name || !row.keyword || !row.message || !/^https?:\/\//.test(row.link_url)) {
    return back(`?error=fields${id ? "&id=" + id : ""}`);
  }
  const { error } = id
    ? await db().from("automations").update(row).eq("id", id)
    : await db().from("automations").insert(row);
  if (error) return back(`?error=db&msg=${encodeURIComponent(error.message)}`);
  return back("?ok=1");
}
