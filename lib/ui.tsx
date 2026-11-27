import { graph } from "./graph";
import { getSetting } from "./db";

export function Login({ next, error }: { next: string; error?: boolean }) {
  return (
    <main className="page" style={{ maxWidth: 380, marginTop: 80 }}>
      <h1>Keyhook</h1>
      {error && <p className="notice err">Wrong password.</p>}
      <form method="post" action="/api/login" style={{ display: "grid", gap: 12 }}>
        <input type="hidden" name="next" value={next} />
        <input type="password" name="password" placeholder="Password" autoFocus />
        <button className="btn">Sign in</button>
      </form>
    </main>
  );
}

export type Media = { id: string; caption?: string; permalink?: string; timestamp?: string; thumb?: string };

export async function recentMedia(): Promise<Media[]> {
  const token = await getSetting("ig_token");
  const igId = await getSetting("ig_user_id");
  if (!token || !igId) return [];
  const r = await graph(`/${igId}/media`, { token, query: { fields: "id,caption,permalink,timestamp,media_type,media_url,thumbnail_url", limit: "30" } });
  if (!r.ok) return [];
  return (r.json?.data ?? []).map((m: any) => ({ ...m, thumb: m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url }));
}

export const caption = (m?: Media, n = 60) => {
  const c = (m?.caption ?? "(no caption)").replace(/\s+/g, " ");
  return c.length > n ? c.slice(0, n) + "…" : c;
};

export function Thumb({ m, all }: { m?: Media; all?: boolean }) {
  if (all) return <span className="thumb all">IG</span>;
  return <span className="thumb">{m?.thumb ? <img src={m.thumb} alt="" referrerPolicy="no-referrer" /> : null}</span>;
}

type Auto = { id?: string; name?: string; keyword?: string; message?: string; button_title?: string; link_url?: string; media_id?: string | null };

export function Editor({ a, media, account }: { a?: Auto; media: Media[]; account: string }) {
  const sel = a?.media_id ?? "";
  return (
    <form method="post" action="/api/automations" className="editor" id="editor">
      <div>
        {a?.id && <input type="hidden" name="id" value={a.id} />}
        <input className="title-in" name="name" defaultValue={a?.name} placeholder="Name it, e.g. Free guide" required maxLength={80} />
        <div className="step">
          <div className="step-head"><span className="step-n">1</span><div><b>When</b><div className="muted">someone comments this keyword</div></div></div>
          <div className="step-body">
            <input name="keyword" defaultValue={a?.keyword} placeholder="GUIDE" required maxLength={40} style={{ fontFamily: "ui-monospace, monospace", textTransform: "uppercase", maxWidth: 260 }} />
            <span className="mono">Whole word, ignoring accents and case</span>
            <span className="mono" style={{ marginTop: 8 }}>On which post</span>
            <div className="posts">
              <label className="post"><input type="radio" name="media_id" value="" defaultChecked={!sel} /><Thumb all /><span>Any post or reel<small>all</small></span></label>
              {sel && !media.some((m) => m.id === sel) && (
                <label className="post"><input type="radio" name="media_id" value={sel} defaultChecked /><Thumb /><span>Current post<small>older than the last 30</small></span></label>
              )}
              {media.map((m) => (
                <label key={m.id} className="post"><input type="radio" name="media_id" value={m.id} defaultChecked={sel === m.id} /><Thumb m={m} />
                  <span>{caption(m, 50)}<small>{m.timestamp ? new Date(m.timestamp).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : ""}</small></span></label>
              ))}
            </div>
          </div>
        </div>
        <div className="step">
          <div className="step-head"><span className="step-n">2</span><div><b>Then</b><div className="muted">send this direct message</div></div></div>
          <div className="step-body">
            <textarea name="message" rows={3} maxLength={640} required defaultValue={a?.message} placeholder="Here is the guide you asked for!" />
            <div className="row2">
              <label className="f"><span className="mono">Button</span><input name="button_title" defaultValue={a?.button_title ?? "Open"} maxLength={20} /></label>
              <label className="f"><span className="mono">Link</span><input name="link_url" type="url" defaultValue={a?.link_url} placeholder="https://" required /></label>
            </div>
          </div>
        </div>
        <div className="actions"><a className="ghost" href="/admin">Cancel</a><button className="btn">{a?.id ? "Save" : "Create automation"}</button></div>
      </div>
      <aside>
        <div className="phone">
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 500, paddingBottom: 10, borderBottom: "1px solid var(--line)" }}>
            <span className="thumb all" style={{ width: 22, height: 22, borderRadius: "50%" }} /> {account || "your.account"}
          </div>
          <div className="bubble" id="pv-msg">{a?.message || "Here is the guide you asked for!"}</div>
          <div className="pbtn" id="pv-btn">{a?.button_title || "Open"}</div>
        </div>
        <p className="mono" style={{ textAlign: "center" }}>DM preview</p>
      </aside>
      <script dangerouslySetInnerHTML={{ __html: `(function(){var f=document.getElementById('editor');f.addEventListener('input',function(){document.getElementById('pv-msg').textContent=f.message.value||'Here is the guide you asked for!';document.getElementById('pv-btn').textContent=f.button_title.value||'Open';});})();` }} />
    </form>
  );
}
