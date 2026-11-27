# Keyhook

**The open-source ManyChat alternative for Instagram.** Comment to DM automation you host yourself, for free, on Vercel and Supabase. Works with new Meta apps (Unified login).

Someone comments a keyword on your post or reel, and Keyhook sends them a direct message with a button to your link. You manage everything from a small dashboard. It runs on the free plans of Vercel and Supabase, so it costs nothing to run.

Made by [Álvaro Souza](https://www.alvarosouza.com), a designer, built with Claude Code.

<!-- docs/images/demo.gif: a comment turning into a DM -->

**Start here:** click **Use this template** at the top of this page to get your own copy, then follow the [setup guide](docs/setup.md).

## What it does

- **Comment to DM:** a keyword on one post, or on any post, sends a private reply with a button to your link.
- **Whole word matching:** `guide` matches "I want the GUIDE!" but not "guided". Accents and case are ignored.
- **One reply per comment:** if Meta sends the same comment twice, the person still gets one message.
- **Click tracking:** the link goes through Keyhook, so you see how many people opened it.
- **Dashboard:** create, edit, pause and delete automations, pick the post from a list of your latest ones, and preview the DM while you type. Protected by a password.
- **Private and yours:** your token, your database, your Vercel account.

## What it does not do yet

Meta changed the rules for new apps in late October 2026. New apps use **Unified login**, and with the default access level (Standard Access) your app only receives message events from people who have a role on it. In practice:

| Feature | Status |
|---|---|
| Comment triggers a DM with a link | Works |
| Click tracking | Works |
| "Follow me first" check before sending the link | Needs Advanced Access |
| Reminder for people who did not click | Needs Advanced Access |
| DM to new followers | Not available in Meta's public API |

Advanced Access requires Meta's App Review and business verification. When that is in place, these features can be added on top of what is here.

## What you need

- An Instagram **professional account** (Creator or Business)
- A **business portfolio** on Meta that you manage, with your Instagram account in it
- Free accounts on **GitHub**, **Vercel** and **Supabase**
- A **second Instagram account** to test with
- About an hour

You do not need a Facebook Page.

## Set it up

The full guide, screen by screen, is in **[docs/setup.md](docs/setup.md)**. In short:

0. **GitHub:** click **Use this template** to create your own copy.
1. **Supabase:** create a project and run [`supabase/schema.sql`](supabase/schema.sql).
2. **Meta:** create the app, add three permissions and create a login configuration.
3. **Vercel:** import your copy and fill in the variables.
4. **Meta again:** add the redirect URL and the webhook, fill in the privacy pages and publish the app.
5. **Connect** your Instagram account in `/admin`.
6. **Create** your first automation and test it with your second account.

## Project structure

```
app/
  admin/            dashboard: list, create and edit, events
  api/webhook/      receives comments from Meta and sends the DM
  api/connect/      Unified login (Facebook Login for Business with a config_id)
  api/automations/  create, edit, pause and delete
  l/[id]/           tracked link, records the click and redirects
  privacy/          privacy policy page Meta requires
  data-deletion/    data deletion page Meta requires
lib/                env, database, Graph API, keyword matching, dashboard UI
supabase/schema.sql database tables
```

## Good to know

- Keyhook uses `graph.facebook.com` with a system user token that does not expire.
- Instagram allows **one private reply per comment**. If ManyChat or another tool also answers the same keyword, whichever is first wins. Turn the other one off for that keyword.
- Comments from your own account are ignored on purpose.
- After changing a variable in Vercel, deploy again: Vercel reads new variables on the next deploy.
- Use it to answer people who asked for something. Unsolicited messages break Meta's rules and can get your account restricted.

## Troubleshooting

See the [FAQ in the setup guide](docs/setup.md#faq-and-troubleshooting). The `/admin/events` page shows everything Meta sent and what Keyhook did, which answers most questions.

## License

MIT. Use it, change it, share it. Provided as is, with no warranty. Questions and ideas are welcome in [Issues](https://github.com/alvarosouza01/keyhook/issues).
