export const dynamic = "force-dynamic";

import { isAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { Login } from "@/lib/ui";

export default async function Events() {
  if (!(await isAdmin())) return <Login next="/admin/events" />;
  const { data } = await db().from("events").select("*").order("id", { ascending: false }).limit(50);
  return (
    <main className="wrap events">
      <p><a className="mono" href="/admin">← Automations</a></p>
      <header className="head"><div><h1>Events</h1><p>The last 50 things Meta sent and Keyhook did. Useful for debugging.</p></div></header>
      {(data ?? []).map((e) => (
        <details key={e.id}>
          <summary><span className="mono">{new Date(e.created_at).toLocaleString("en-GB")}</span> · {e.kind}</summary>
          <pre>{JSON.stringify(e.payload, null, 2)}</pre>
        </details>
      ))}
    </main>
  );
}
