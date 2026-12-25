// Razorpay → ProvenPath. Keeps each subscription's status and paid-up date current.
// Deploy with --no-verify-jwt: Razorpay signs the request body instead (X-Razorpay-Signature).
import { admin, env, hmacHex, razorpay, safeEqual, toIso } from "../_shared/common.ts";
import { issueInvoice, recordPayment } from "../_shared/invoices.ts";
import { grantOrder } from "../_shared/orders.ts";

const HANDLED = new Set([
  "subscription.authenticated", "subscription.activated", "subscription.charged", "subscription.pending",
  "subscription.halted", "subscription.cancelled", "subscription.completed", "subscription.paused",
  "subscription.resumed", "subscription.updated", "order.paid",
]);

Deno.serve(async (req) => {
  // Setup check: GET ?check=1 says which settings are present (never their values) and the plans' amounts.
  if (req.method === "GET" && new URL(req.url).searchParams.get("check") === "1") {
    const has = (k: string) => !!Deno.env.get(k);
    const out: Record<string, unknown> = {
      RAZORPAY_KEY_ID: has("RAZORPAY_KEY_ID") ? (/^rzp_(test|live)_/.test(Deno.env.get("RAZORPAY_KEY_ID") || "") ? (Deno.env.get("RAZORPAY_KEY_ID") || "") : "set, but not a Key Id") : false,
      RAZORPAY_KEY_SECRET: has("RAZORPAY_KEY_SECRET"), RAZORPAY_WEBHOOK_SECRET: has("RAZORPAY_WEBHOOK_SECRET"),
      RAZORPAY_PLAN_MONTHLY: has("RAZORPAY_PLAN_MONTHLY"), RAZORPAY_PLAN_ANNUAL: has("RAZORPAY_PLAN_ANNUAL"),
    };
    if (has("RAZORPAY_KEY_ID") && has("RAZORPAY_KEY_SECRET")) {
      const sec = Deno.env.get("RAZORPAY_KEY_SECRET") || "";
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sec)));
      out.secret_shape = { length: sec.length, has_spaces: /\s/.test(sec), fingerprint: [...digest.slice(0, 3)].map(b => b.toString(16).padStart(2, "0")).join("") };
      try { await razorpay("/orders?count=1"); out.key_pair_works = true; }
      catch (e) { out.key_pair_works = "error: " + (e as Error).message; }
    }
    for (const k of ["RAZORPAY_PLAN_MONTHLY", "RAZORPAY_PLAN_ANNUAL"]) {
      const id = Deno.env.get(k);
      if (id && has("RAZORPAY_KEY_ID") && has("RAZORPAY_KEY_SECRET")) {
        try { const p = await razorpay(`/plans/${id}`); out[k + "_plan"] = { period: p.period, interval: p.interval, amount: p.item?.amount / 100, currency: p.item?.currency }; }
        catch (e) { out[k + "_plan"] = "error: " + (e as Error).message; }
      }
    }
    return new Response(JSON.stringify(out, null, 1), { headers: { "Content-Type": "application/json" } });
  }
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const raw = await req.text();
  const sig = req.headers.get("X-Razorpay-Signature") || "";
  const expected = await hmacHex(env("RAZORPAY_WEBHOOK_SECRET"), raw);
  if (!safeEqual(expected, sig)) return new Response("Bad signature", { status: 400 });

  const body = JSON.parse(raw);
  if (!HANDLED.has(body.event)) return new Response("ignored", { status: 200 });

  const db = admin();
  const eventId = req.headers.get("X-Razorpay-Event-Id") || `${body.event}:${body.created_at}:${body.payload?.subscription?.entity?.id || body.payload?.order?.entity?.id}`;
  const { error: dup } = await db.from("webhook_events").insert({ id: eventId, event: body.event });
  if (dup) return new Response("duplicate", { status: 200 }); // already processed

  // One-time payment: a backup for when the browser closed before it could confirm the payment.
  if (body.event === "order.paid") {
    const order = body.payload?.order?.entity, payment = body.payload?.payment?.entity;
    try {
      if (order?.id && payment?.id) await grantOrder(db, order.id, payment);
    } catch (e) {
      console.error("order not granted", order?.id, e);
      await db.from("webhook_events").delete().eq("id", eventId);
      return new Response("try again", { status: 500 });
    }
    return new Response("ok", { status: 200 });
  }

  const s = body.payload?.subscription?.entity;
  if (!s?.id) return new Response("no subscription", { status: 200 });
  const update = { status: s.status, current_end: toIso(s.current_end), updated_at: new Date().toISOString() };
  const { data: row } = await db.from("subscriptions").select("id").eq("id", s.id).maybeSingle();
  if (row) {
    await db.from("subscriptions").update(update).eq("id", s.id);
  } else if (s.notes?.user_id) {
    // Subscription made outside the site (e.g. from the Razorpay dashboard) for a known learner.
    await db.from("subscriptions").insert({ id: s.id, user_id: s.notes.user_id, plan: s.notes.plan || "monthly", ...update });
  }

  // Each successful charge, first or renewal, gets its own invoice.
  const payment = body.payload?.payment?.entity;
  if (body.event === "subscription.charged" && payment?.id) {
    try {
      if (await recordPayment(db, payment, s)) await issueInvoice(db, payment.id);
    } catch (e) {
      console.error("payment not recorded", payment.id, e);
      await db.from("webhook_events").delete().eq("id", eventId); // let Razorpay's retry through
      return new Response("try again", { status: 500 });
    }
  }
  return new Response("ok", { status: 200 });
});
