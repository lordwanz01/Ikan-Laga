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
  // Someone abroad pays in their own money: the ringgit the page received stands beside it (SGD 1.67, settled MYR 5).
  const inRinggit = (money: string, n: number) => (money === "MYR" || money === "RM") && Number.isFinite(n) && n > 0 && n < 1e6;
  let sen: number | null = null;
  if (inRinggit(currency, amount)) sen = Math.round(amount * 100);
  else {
    const settled = Number(text(b.amount_settled));
    if (inRinggit(text(b.currency_settled).toUpperCase(), settled)) {
      sen = Math.round(settled * 100);
      const whole = Math.round(sen / 100) * 100; // exchange rounding: RM4.98 was meant as RM5
      if (whole > 0 && Math.abs(whole - sen) <= 5) sen = whole;
    }
  }
  // Their "id" is the same for every payment to a page, so the whole notice (it carries the time) is what tells two payments apart.
  const hash = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, "0")).join("");
  const print = (await hash(raw)).slice(0, 24), mail = text(b.email_supporter).trim().toLowerCase();
  const kept: Record<string, unknown> = Object.fromEntries(Object.entries(b).filter(([k]) => !/mail|token|phone/i.test(k)));
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) kept.mail_print = await hash(mail);
  const r = await fetch(Deno.env.get("SUPABASE_URL") + "/rest/v1/rpc/ikan_pay_notice", {
    method: "POST",
    headers: { apikey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, Authorization: "Bearer " + Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"), "Content-Type": "application/json" },
    body: JSON.stringify({ p_token: token, p_ref: text(b.id) + "-" + print, p_sen: sen, p_paid: currency + " " + text(b.amount), p_name: text(b.supporter), p_message: text(b.message), p_raw: kept }),
  });
  if (!r.ok) { console.error("database", r.status); return say(500, "try again"); }
  const result = await r.json();
  console.log("notice", result);
  return result === "denied" ? say(401, "wrong token") : say(200, result);
});
