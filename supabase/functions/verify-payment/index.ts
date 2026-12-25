// POST { razorpay_payment_id, razorpay_subscription_id, razorpay_signature } → { status, currentEnd }
// or, for a one-time payment, { razorpay_payment_id, razorpay_order_id, razorpay_signature }.
// Called by the browser right after Checkout succeeds, so access unlocks at once.
// The webhook remains the source of truth for renewals, failures and cancellations.
import { admin, caller, cors, env, hmacHex, json, razorpay, safeEqual, toIso } from "../_shared/common.ts";
import { issueInvoice, recordPayment } from "../_shared/invoices.ts";
import { grantOrderQuietly } from "../_shared/orders.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  try {
    const user = await caller(req);
    if (!user) return json(req, { error: "Please sign in first." }, 401);
    const body = await req.json();
    if (body.razorpay_order_id) return await verifyOrder(req, user.id, body);
    const { razorpay_payment_id: pay, razorpay_subscription_id: subId, razorpay_signature: sig } = body;
    if (!pay || !subId || !sig) return json(req, { error: "Missing payment details." }, 400);

    // Razorpay signs payment_id|subscription_id with the key secret.
    const expected = await hmacHex(env("RAZORPAY_KEY_SECRET"), `${pay}|${subId}`);
    if (!safeEqual(expected, String(sig))) return json(req, { error: "Payment could not be verified." }, 400);

    const db = admin();
    const { data: row } = await db.from("subscriptions").select("user_id").eq("id", subId).maybeSingle();
    if (!row || row.user_id !== user.id) return json(req, { error: "This subscription belongs to another account." }, 403);

    const sub = await razorpay(`/subscriptions/${subId}`);
    await db.from("subscriptions").update({ status: sub.status, current_end: toIso(sub.current_end), updated_at: new Date().toISOString() }).eq("id", subId);
    // The invoice is made here so the student sees it at once. If this fails, the webhook makes it.
    try {
      const payment = await razorpay(`/payments/${pay}`);
      if (sub.paid_count > 0 && await recordPayment(db, payment, sub)) await issueInvoice(db, payment.id);
    } catch (e) { console.error("invoice left to the webhook", pay, e); }
    return json(req, { status: sub.status, currentEnd: toIso(sub.current_end) });
  } catch (e) {
    console.error(e);
    return json(req, { error: e instanceof Error ? e.message : "Something went wrong." }, 500);
  }
});

// One-time payment: Razorpay signs order_id|payment_id. Nothing is marked paid unless the signature matches.
async function verifyOrder(req: Request, userId: string, body: Record<string, unknown>): Promise<Response> {
  const { razorpay_payment_id: pay, razorpay_order_id: orderId, razorpay_signature: sig } = body as Record<string, string>;
  if (!pay || !orderId || !sig) return json(req, { error: "Missing payment details." }, 400);
  const expected = await hmacHex(env("RAZORPAY_KEY_SECRET"), `${orderId}|${pay}`);
  if (!safeEqual(expected, String(sig))) return json(req, { error: "Payment could not be verified." }, 400);
  const db = admin();
  const { data: row } = await db.from("subscriptions").select("user_id").eq("id", orderId).maybeSingle();
  if (!row || row.user_id !== userId) return json(req, { error: "This payment belongs to another account." }, 403);
  const payment = await razorpay(`/payments/${pay}`);
  const r = await grantOrderQuietly(db, orderId, payment);
  if (!r.ok) return json(req, { error: r.error }, 400);
  return json(req, { status: "paid", currentEnd: r.currentEnd });
}
