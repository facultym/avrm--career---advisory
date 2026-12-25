// POST {} → { status, currentEnd }
// Cancels the learner's subscription at the end of the period they have already paid for.
import { admin, caller, cors, json, razorpay, toIso } from "../_shared/common.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  try {
    const user = await caller(req);
    if (!user) return json(req, { error: "Please sign in first." }, 401);
    const db = admin();
    const { data: subs } = await db.from("subscriptions").select("id,status").eq("user_id", user.id)
      .in("status", ["active", "authenticated", "pending"]).order("created_at", { ascending: false });
    const sub = subs?.[0];
    if (!sub) return json(req, { error: "No active subscription to cancel." }, 404);
    const r = await razorpay(`/subscriptions/${sub.id}/cancel`, "POST", { cancel_at_cycle_end: 1 });
    await db.from("subscriptions").update({ status: r.status, cancel_at_cycle_end: true, current_end: toIso(r.current_end), updated_at: new Date().toISOString() }).eq("id", sub.id);
    return json(req, { status: r.status, currentEnd: toIso(r.current_end) });
  } catch (e) {
    console.error(e);
    return json(req, { error: e instanceof Error ? e.message : "Something went wrong." }, 500);
  }
});
