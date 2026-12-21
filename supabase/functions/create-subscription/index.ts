// POST { plan: "monthly" | "annual" } → { subscriptionId, keyId }
// Creates a Razorpay subscription for the signed-in learner. The browser then opens Razorpay Checkout with it.
import { admin, caller, cors, env, json, PLANS, razorpay, toIso } from "../_shared/common.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  try {
    const user = await caller(req);
    if (!user) return json(req, { error: "Please sign in first." }, 401);
    const { plan } = await req.json();
    const p = PLANS[plan];
    if (!p) return json(req, { error: "Unknown plan." }, 400);

    const db = admin();
    // Don't start a second subscription while one is already paid up.
    const { data: existing } = await db.from("subscriptions").select("id,status,current_end").eq("user_id", user.id);
    const live = (existing || []).find(s => ["active", "authenticated"].includes(s.status));
    if (live) return json(req, { error: "You already have an active subscription. Manage it from your account page." }, 409);

    const sub = await razorpay("/subscriptions", "POST", {
      plan_id: env(p.env),
      total_count: p.totalCount,
      customer_notify: 1,
      notes: { user_id: user.id, email: user.email ?? "", plan },
    });
    const { error } = await db.from("subscriptions").upsert({
      id: sub.id, user_id: user.id, plan, status: sub.status, current_end: toIso(sub.current_end), updated_at: new Date().toISOString(),
    });
    if (error) throw error;
    return json(req, { subscriptionId: sub.id, keyId: env("RAZORPAY_KEY_ID") });
  } catch (e) {
    console.error(e);
    return json(req, { error: e instanceof Error ? e.message : "Something went wrong." }, 500);
  }
});
