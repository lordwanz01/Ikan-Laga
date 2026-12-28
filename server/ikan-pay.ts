// Receives SociaBuzz payment notices for Ikan Laga. SociaBuzz has no Supabase login, so the token in its header is the check,
// and the database does it (ikan_pay_notice in server/pay.sql). Tokens and emails are never logged or stored; of the email only a fingerprint is kept, to match a payment without a code.
Deno.serve(async (req: Request) => {
  const say = (status: number, result: string) => new Response(JSON.stringify({ ok: status === 200, result }), { status, headers: { "Content-Type": "application/json" } });
  if (req.method !== "POST") return say(405, "post only");
  const token = req.headers.get("sb-webhook-token") ?? "";
  if (!token) return say(401, "no token");
  const raw = await req.text();
  if (raw.length > 20000) return say(413, "too long");
  let b: Record<string, unknown>;
  try { b = JSON.parse(raw); } catch { return say(400, "not json"); }
  const text = (v: unknown) => v === null || v === undefined ? "" : String(v);
  const amount = Number(text(b.amount)), currency = text(b.currency).toUpperCase();
  const ringgit = (currency === "MYR" || currency === "RM") && Number.isFinite(amount) && amount > 0 && amount < 1e6;
  // Their "id" is the same for every payment to a page, so the whole notice (it carries the time) is what tells two payments apart.
  const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, "0")).join("");
  const print = (await hash(raw)).slice(0, 24), mail = text(b.email_supporter).trim().toLowerCase();
  const kept: Record<string, unknown> = Object.fromEntries(Object.entries(b).filter(([k]) => !/mail|token|phone/i.test(k)));
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) kept.mail_print = await hash(mail);
  const r = await fetch(Deno.env.get("SUPABASE_URL") + "/rest/v1/rpc/ikan_pay_notice", {
    method: "POST",
    headers: { apikey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, Authorization: "Bearer " + Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"), "Content-Type": "application/json" },
    body: JSON.stringify({ p_token: token, p_ref: text(b.id) + "-" + print, p_sen: ringgit ? Math.round(amount * 100) : null, p_paid: currency + " " + text(b.amount), p_name: text(b.supporter), p_message: text(b.message), p_raw: kept }),
  });
  if (!r.ok) { console.error("database", r.status); return say(500, "try again"); }
  const result = await r.json();
  console.log("notice", result);
  return result === "denied" ? say(401, "wrong token") : say(200, result);
});
