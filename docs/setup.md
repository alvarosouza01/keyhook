# Setup guide

Last checked: **November 2026**. Meta changes its developer console often. If a screen looks different, the names of the options are usually the same, so look for them.

You will go back and forth between four sites: Supabase, Meta, Vercel and your Instagram app. Keep a text file open to paste the values you collect. Never post them anywhere public.

| Value | Where it comes from |
|---|---|
| `SUPABASE_URL` | Step 1 |
| `SUPABASE_SECRET_KEY` | Step 1 |
| `META_APP_ID` | Step 2 |
| `META_APP_SECRET` | Step 2 |
| `META_LOGIN_CONFIG_ID` | Step 2 |
| `WEBHOOK_VERIFY_TOKEN` | You make it up, step 3 |
| `ADMIN_PASSWORD` | You make it up, step 3 |
| `OWNER_NAME`, `CONTACT_EMAIL` | Yours, for the privacy pages |
| `APP_URL` | Step 3, after the first deploy |

---

## 0. Before you start

1. **Get your copy.** On [github.com/alvarosouza01/keyhook](https://github.com/alvarosouza01/keyhook), click **Use this template**, then **Create a new repository**. Give it a name and create it. It can be private. You do not need to download anything: Vercel deploys straight from your GitHub.
2. Your Instagram account must be **professional**. In the Instagram app: Settings, Account type and tools.
3. It must be in a **business portfolio** you manage. Open [business.facebook.com/settings](https://business.facebook.com/settings), then Accounts, Instagram accounts.
   - If it is not there, click **Add** and connect it.
   - If it shows **Login needed**, click it and log in to Instagram. Until you do, apps cannot get access to the account.

![Instagram account inside the business portfolio](images/00-instagram-in-portfolio.png)

## 1. Supabase

1. At [supabase.com](https://supabase.com), create a **new project** on the free plan. Pick the region closest to you. Save the database password in your password manager; Keyhook does not need it.
2. Open **SQL Editor**, click **New query**, paste everything from [`supabase/schema.sql`](../supabase/schema.sql) and click **Run**. You should see "Success. No rows returned".
3. In **Project Settings**:
   - **Data API**: copy the project URL, without `/rest/v1/`. This is `SUPABASE_URL`, for example `https://abcdefgh.supabase.co`.
   - **API Keys**: under **Secret keys**, copy the key that starts with `sb_secret_`. This is `SUPABASE_SECRET_KEY`. Do not use the publishable key.

![Supabase API keys page](images/01-supabase-keys.png)

## 2. The Meta app

### 2.1 Create the app

1. Go to [developers.facebook.com/apps](https://developers.facebook.com/apps) and click **Create App**. Check that you are logged in with the Facebook profile that manages your business portfolio.
2. **App details:** any name and a contact email you read.
3. **Use cases:** the list opens on "Featured". Filter by **Content management** and check only **Manage messaging & content on Instagram**. Do not add "Authenticate and request data from users with Facebook Login": it needs a Facebook Page and adds review requirements.
4. **Business:** select your business portfolio.
5. **Requirements** and **Overview:** check and click **Create app**. Meta may ask for your Facebook password.

![Choosing the Instagram use case](images/02-use-case.png)

When you open the use case, Meta shows: *"API setup with Instagram login is not available for newer apps. Your app uses API setup with Unified login instead."* That is expected. Keyhook is built for Unified login.

### 2.2 Add three permissions

1. Go to **Use cases**, click **Customize** on the Instagram use case, then **Permissions and features**.
2. Click **Add** on exactly these three:
   - `instagram_basic`
   - `instagram_manage_comments`
   - `instagram_manage_messages`

   Not the ones that start with `instagram_business_`.

Do this before the next step. Otherwise the permissions list in the login configuration is empty.

![Permissions in the use case](images/03-permissions.png)

### 2.3 Create the login configuration

1. In the left menu: **Facebook Login for Business**, **Configurations**, **Create configuration**.
2. **Name:** anything, for example "keyhook login".
3. **Login variation:** General.
4. **Access token:** **System-user access token**, expiration **Never**.
5. **Assets:** only **Instagram accounts**, and check **Asset required**. No Pages, no ad accounts.
6. **Permissions:** select the three from 2.2.
7. Click **Create** and copy the **Configuration ID**. This is `META_LOGIN_CONFIG_ID`.

![Facebook Login for Business configuration](images/04-configuration.png)

### 2.4 App ID and secret

**App settings**, **Basic**: copy the **App ID** (`META_APP_ID`) and, after clicking **Show**, the **App secret** (`META_APP_SECRET`).

## 3. Deploy on Vercel

1. Make up two values:
   - `WEBHOOK_VERIFY_TOKEN`: a long random string. A password generator works.
   - `ADMIN_PASSWORD`: the password for your dashboard.
2. On [vercel.com](https://vercel.com), click **Add New**, **Project** and import your Keyhook copy. Before clicking **Deploy**, open **Environment Variables** and fill them all in. You can paste this whole list in the first Key field and Vercel splits it:

   ```
   META_APP_ID=
   META_APP_SECRET=
   META_LOGIN_CONFIG_ID=
   WEBHOOK_VERIFY_TOKEN=
   APP_URL=https://example.com
   ADMIN_PASSWORD=
   SUPABASE_URL=
   SUPABASE_SECRET_KEY=
   OWNER_NAME=
   CONTACT_EMAIL=
   ```

   For `APP_URL`, keep `https://example.com` for now.
3. When the deploy finishes, copy your address, for example `https://keyhook-yourname.vercel.app`.
4. In the project, **Settings**, **Environment Variables**: change `APP_URL` to that address, without a trailing slash.
5. **Deployments**, the three dots on the latest one, **Redeploy**. Vercel only reads variable changes on a new deploy.
6. If **Settings**, **Deployment Protection** is on for production, turn it off. Meta must be able to reach your webhook.

Open `APP_URL/admin`. You should see the password screen.

## 4. Connect Keyhook to Meta

### 4.1 Redirect URL

**Facebook Login for Business**, **Settings**, **Valid OAuth Redirect URIs**: add

```
APP_URL/api/connect/callback
```

using your real address, and **Save changes**.

### 4.2 Webhook

1. **Use cases**, **Customize**, **API setup with Unified login**, step **3. Configure webhooks**. Do not use "API setup with Facebook login": it is the legacy setup and asks for Page permissions.
2. **Callback URL:** `APP_URL/api/webhook`
3. **Verify token:** your `WEBHOOK_VERIFY_TOKEN`
4. Click **Verify and save**. A green check means Meta reached Keyhook.
5. In the list of fields, subscribe to **comments**. You can also subscribe to **messages** and **messaging_postbacks**, which future versions will use.

![Webhook callback and comments subscription](images/05-webhook.png)

### 4.3 App settings

**App settings**, **Basic**:

- **Privacy policy URL:** `APP_URL/privacy`
- **User data deletion:** choose "Data deletion instructions URL" and use `APP_URL/data-deletion`
- **Category:** Messenger bots for business

**Save changes**.

### 4.4 Publish

Left menu, **Publish**. If everything is complete, click **Publish**. Meta only sends real comment events to published apps.

## 5. Connect your Instagram account

1. Open `APP_URL/admin` and sign in.
2. Click **Connect Instagram**.
3. Choose your Instagram account and approve the three permissions.
4. Back in the dashboard, your username appears at the top right.

`/admin/events` should show `connect_token_ok`, `assigned_instagram_accounts` and `subscribed_apps` with `"success": true`.

## 6. First automation and test

1. In `/admin`, click **New automation**: a name, a keyword like `GUIDE`, the message, the button text and your link. Pick a post or leave **Any post or reel**.
2. With your **second account**, comment the keyword on that post. Not with your own account: Keyhook ignores those on purpose.
3. Within a minute the second account gets the DM, often under **Message requests**.
4. Tap the button. In the dashboard, the automation shows 1 DM and 100% clicked.

Done.

---

## FAQ and troubleshooting

**Nothing arrives when I comment.**
Open `/admin/events`.
- No `webhook` event at all: the app is not published, the **comments** field is not subscribed, or the account was not connected in `/admin`.
- A `webhook` event but no `send_ok`: check that there is an active automation, that the keyword matches as a whole word, and that the comment was not made by your own account.
- `send_fail`: open it to see Meta's error.

**"Could not find the table 'public.automations'".**
The SQL from step 1 was not run, or it ran in another project.

**The dashboard says "Saved" but nothing changes.**
Same cause as above. The error now appears at the top of the page.

**I changed a variable and nothing happened.**
Redeploy in Vercel.

**Can the same person get the message twice?**
Not for the same comment. A new comment from the same person is a new reply.

**Are there limits?**
Instagram allows one private reply per comment, within 7 days of the comment. Meta also limits automated messages per hour. For normal creator volume this is not an issue.

**Can it check if the person follows me, or send a reminder?**
Not with Standard Access. See "What it does not do yet" in the README.

**Does it work with ManyChat running too?**
Yes, as long as they do not answer the same keyword on the same post.
