import { isAdmin } from "@/lib/auth";
import { db, getSetting } from "@/lib/db";
import { caption, Login, recentMedia, Thumb } from "@/lib/ui";

const trashIcon = (
  <svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5M7 7v4M9 7v4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export default async function Admin({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const sp = await searchParams;
  if (!(await isAdmin())) return <Login next="/admin" error={!!sp.error} />;

  const [username, media, autosRes, delRes] = await Promise.all([
    getSetting("ig_username"),
    recentMedia(),
    db().from("automations").select("*").order("created_at", { ascending: false }),
    db().from("deliveries").select("automation_id, sent_ok, clicked_at"),
  ]);
  const autos = autosRes.data ?? [];
  const dels = delRes.data ?? [];
  const stat = (id: string) => {
    const d = dels.filter((x) => x.automation_id === id);
    const sent = d.filter((x) => x.sent_ok).length;
    const clicks = d.filter((x) => x.clicked_at).length;
    return { sent, rate: sent ? Math.round((clicks / sent) * 100) : null };
  };
  const active = autos.filter((a) => a.active).length;
  const sent = dels.filter((x) => x.sent_ok).length;
  const clicks = dels.filter((x) => x.clicked_at).length;

  return (
    <main className="wrap">
      <header className="head">
        <div>
          <h1>Keyhook</h1>
          <p>{autos.length ? `${active} active · ${sent} ${sent === 1 ? "DM" : "DMs"} sent · ${sent ? Math.round((clicks / sent) * 100) : 0}% clicked` : "Comment to DM for Instagram"}</p>
        </div>
        <div className="mono" style={{ textAlign: "right" }}>
          {username ? `@${username}` : <a href="/api/connect">Connect Instagram</a>}
          <div style={{ marginTop: 6 }}><a href="/api/connect">reconnect</a> · <a href="/admin/events">events</a></div>
        </div>
      </header>

      {sp.ok && <p className="notice ok">Saved.</p>}
      {sp.deleted && <p className="notice ok">Deleted.</p>}
      {sp.msg && !sp.error && <p className="notice ok">{sp.msg}</p>}
      {sp.error === "fields" && <p className="notice err">Fill in name, keyword, message and a link starting with https://</p>}
      {sp.error === "db" && <p className="notice err">Database error: {sp.msg}</p>}
      {autosRes.error && <p className="notice err">Could not read automations: {autosRes.error.message}. Did you run supabase/schema.sql?</p>}

      <div className="bar"><span className="mono">Automations</span><a className="btn" href="/admin/new">+ New automation</a></div>
      {autos.length === 0 ? (
        <a className="empty" href="/admin/new" style={{ display: "block", textDecoration: "none" }}>No automations yet. Create the first one →</a>
      ) : (
        <div className="list">
          {autos.map((a) => {
            const st = stat(a.id);
            const m = media.find((x) => x.id === a.media_id);
            return (
              <div key={a.id} className={"item" + (a.active ? "" : " off")}>
                <form method="post" action="/api/automations">
                  <input type="hidden" name="id" value={a.id} /><input type="hidden" name="action" value="toggle" />
                  <button className={"switch" + (a.active ? " on" : "")} aria-label={a.active ? "Pause" : "Activate"} title={a.active ? "Pause" : "Activate"}><span /></button>
                </form>
                {a.active ? <span className="slot" /> : (
                  <form method="post" action="/api/automations">
                    <input type="hidden" name="id" value={a.id} /><input type="hidden" name="action" value="delete" />
                    <button className="trash" aria-label={`Delete ${a.name}`} title="Delete">{trashIcon}</button>
                  </form>
                )}
                <a className="item-main" href={`/admin/${a.id}`}>
                  {a.media_id ? <Thumb m={m} /> : <Thumb all />}
                  <span className="item-txt">
                    <span className="name">{a.name}</span>
                    <span className="desc" style={{ display: "block" }}>When someone comments <span className="kw">{a.keyword}</span> on {a.media_id ? (m ? caption(m, 45) : "a specific post") : "any post or reel"}</span>
                  </span>
                  <span className="num"><b>{st.sent}</b><span className="mono">DMs</span></span>
                  <span className="num"><b>{st.rate != null ? st.rate + "%" : "–"}</b><span className="mono">clicks</span></span>
                </a>
              </div>
            );
          })}
        </div>
      )}
      <p className="mono" style={{ marginTop: 28 }}>Follow check and reminders need Advanced Access from Meta. See the README.</p>
    </main>
  );
}
