import { isAdmin } from "@/lib/auth";
import { db, getSetting } from "@/lib/db";
import { Editor, Login, recentMedia } from "@/lib/ui";

export default async function EditAutomation({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await isAdmin())) return <Login next={`/admin/${id}`} />;
  const isNew = id === "new";
  const [res, media, account] = await Promise.all([
    isNew ? Promise.resolve({ data: null }) : db().from("automations").select("*").eq("id", id).maybeSingle(),
    recentMedia(),
    getSetting("ig_username"),
  ]);
  const a = (res as any).data;
  return (
    <main className="wrap">
      <p><a className="mono" href="/admin">← Automations</a></p>
      <header className="head"><div><h1>{isNew ? "New automation" : "Edit automation"}</h1></div></header>
      {!isNew && !a ? <p className="muted">Automation not found.</p> : <Editor a={a ?? undefined} media={media} account={account ?? ""} />}
    </main>
  );
}
