# Keyhook

Open source comment to DM for Instagram. Next.js (App Router, TypeScript) on Vercel, Postgres on Supabase, Instagram API with Unified login (Facebook Login for Business with a config_id) on graph.facebook.com.

If you are helping someone set this up, follow docs/setup.md step by step and wait for them to confirm each screen. Secrets (Meta app secret, Supabase secret key, passwords) go straight into Vercel or a local .env and are never pasted into chat or committed.

Key facts:
- New Meta apps (since late October 2026) only offer Unified login. Do not switch to the legacy "API setup with Facebook login".
- With Standard Access, message webhooks only arrive from people with a role on the app. Comment webhooks arrive from anyone once the app is published.
- One private reply per comment. deliveries.comment_id is unique to prevent duplicates.
- /admin/events is the first place to look when something does not work.
