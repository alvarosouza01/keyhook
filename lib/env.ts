export const env = {
  appId: process.env.META_APP_ID ?? "",
  appSecret: process.env.META_APP_SECRET ?? "",
  configId: process.env.META_LOGIN_CONFIG_ID ?? "",
  graphVersion: process.env.GRAPH_VERSION ?? "v26.0",
  appUrl: (process.env.APP_URL ?? "").replace(/\/$/, ""),
  verifyToken: process.env.WEBHOOK_VERIFY_TOKEN ?? "",
  adminPassword: process.env.ADMIN_PASSWORD ?? "",
  supabaseUrl: process.env.SUPABASE_URL ?? "",
  supabaseKey: process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  ownerName: process.env.OWNER_NAME ?? "the account owner",
  contactEmail: process.env.CONTACT_EMAIL ?? "",
};
