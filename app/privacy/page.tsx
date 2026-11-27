export const dynamic = "force-dynamic";

import { env } from "@/lib/env";

export default function Privacy() {
  return (
    <main className="page">
      <h1>Privacy policy</h1>
      <p>This app is run by {env.ownerName}. It replies by Instagram direct message to people who comment a keyword on this account&apos;s posts.</p>
      <p>Data used: the commenter&apos;s Instagram ID and username, the comment text and whether the link sent was opened. It is used only to deliver the requested material. It is not sold or shared.</p>
      <p>To have your data deleted, see the <a href="/data-deletion">data deletion page</a>{env.contactEmail ? <> or write to {env.contactEmail}</> : null}.</p>
    </main>
  );
}
