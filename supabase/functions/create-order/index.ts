// POST { plan: "monthly" | "annual", amount: paise shown to the learner } → { orderId, amount, currency, keyId }
// One-time payment for a period of access. The browser then opens Razorpay Checkout with the order.
import { admin, caller, cors, env, json, ORDER_PLANS, orderPrice, razorpay } from "../_shared/common.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  try {
    const user = await caller(req);
    if (!user) return json(req, { error: "Please sign in first." }, 401);
    const { plan, amount } = await req.json();
    if (!ORDER_PLANS[plan]) return json(req, { error: "Unknown plan." }, 400);
    const price = orderPrice(plan);
    if (price < 100) return json(req, { error: "The amount is too small." }, 400);
    // Never charge anything other than the total, GST included, that the learner was shown.
    if (amount !== price) {
      console.error("price mismatch", plan, "site", amount, "server", price);
      return json(req, { error: "The price on this page is out of date. Please reload it, or write to us if this keeps happening." }, 409);
    }

    const db = admin();
    // The state decides which GST applies, so it has to be known before any payment.
    const { data: details } = await db.from("billing_details").select("user_id").eq("user_id", user.id).maybeSingle();
    if (!details) return json(req, { error: "Please fill in your invoice details first." }, 400);

    let order;
    try {
      order = await razorpay("/orders", "POST", {
        amount: price, currency: "INR", receipt: `pp_${Date.now().toString(36)}`,
        notes: { user_id: user.id, email: user.email ?? "", plan },
      });
    } catch (e) {
      const msg = (e as Error).message || "";
      console.error("order not created", msg);
      if (/401|auth/i.test(msg)) return json(req, { error: "Payments are not set up correctly yet. Please write to us." }, 401);
      return json(req, { error: "Razorpay could not start the payment. Please try again in a minute." }, 500);
    }
    // Kept with status "created" until the payment is confirmed; it gives no access until then.
    const { error } = await db.from("subscriptions").insert({ id: order.id, user_id: user.id, plan, status: "created" });
    if (error) throw error;
    return json(req, { orderId: order.id, amount: order.amount, currency: order.currency, keyId: env("RAZORPAY_KEY_ID") });
  } catch (e) {
    console.error(e);
    return json(req, { error: e instanceof Error ? e.message : "Something went wrong." }, 500);
  }
});
