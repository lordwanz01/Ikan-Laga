// Delivers the phone notices of Ikan Laga. Called by ikan_push_tick() (server/push.sql) with the list to send and a token only the database knows.
// The first call makes the sender's keys and keeps them in ikan_push_keys. Nothing secret is logged.
import webpush from "npm:web-push@3.6.7";

const env = (k: string) => Deno.env.get(k) ?? "";
const rpc = async (fn: string, body: unknown) => {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const r = await fetch(env("SUPABASE_URL") + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(fn + " " + r.status);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
};

Deno.serve(async (req) => {
  let cfg = await rpc("ikan_push_config", {});
  if (!cfg?.token || req.headers.get("x-ikan-token") !== cfg.token) return new Response("forbidden", { status: 403 });
  if (!cfg.pub) {
    const k = webpush.generateVAPIDKeys();
    cfg = await rpc("ikan_push_config", { p_pub: k.publicKey, p_priv: k.privateKey });
  }
  webpush.setVapidDetails("https://ikan-laga.ikanlaga.workers.dev/", cfg.pub, cfg.priv);
  const list = ((await req.json().catch(() => null))?.list ?? []) as Array<{ endpoint: string; p256dh: string; auth: string; body: string; tag: string }>;
  const gone: string[] = [];
  let sent = 0, failed = 0;
  await Promise.all(list.map(async (m) => {
    try {
      await webpush.sendNotification({ endpoint: m.endpoint, keys: { p256dh: m.p256dh, auth: m.auth } }, JSON.stringify({ body: m.body, tag: m.tag }), { TTL: 7200, urgency: "high" });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) gone.push(m.endpoint);
      else { failed++; console.error("push", code ?? "error"); }
    }
  }));
  if (gone.length) await rpc("ikan_push_gone", { p_endpoints: gone });
  return new Response(JSON.stringify({ sent, gone: gone.length, failed }), { headers: { "content-type": "application/json" } });
});
