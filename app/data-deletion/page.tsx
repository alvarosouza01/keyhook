export const dynamic = "force-dynamic";

import { env } from "@/lib/env";

export default function DataDeletion() {
  return (
    <main className="page">
      <h1>Data deletion</h1>
      <p>To delete your data, send a direct message to this Instagram account with the word DELETE{env.contactEmail ? <>, or write to {env.contactEmail} with your Instagram username</> : null}. Data is deleted within 30 days.</p>
    </main>
  );
}
