// POST {} → { deleted: true }
// "Delete my profile" (DPDP Act 2023): cancels any running subscription now, then removes the account and its data.
import { admin, caller, cors, json, razorpay } from "../_shared/common.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  try {
    const user = await caller(req);
    if (!user) return json(req, { error: "Please sign in first." }, 401);
    const db = admin();
    const { data: subs } = await db.from("subscriptions").select("id,status").eq("user_id", user.id)
      .in("status", ["created", "authenticated", "active", "pending", "halted", "paused"]);
    for (const s of subs || []) {
      try { await razorpay(`/subscriptions/${s.id}/cancel`, "POST", { cancel_at_cycle_end: 0 }); } catch (e) { console.error("cancel failed", s.id, e); }
    }
    // Profiles and subscriptions are removed with the user (on delete cascade).
    // Payments and invoices stay, without the link to the account, because tax records have to be kept.
    const { error } = await db.auth.admin.deleteUser(user.id);
    if (error) throw error;
    return json(req, { deleted: true });
  } catch (e) {
    console.error(e);
    return json(req, { error: e instanceof Error ? e.message : "Something went wrong." }, 500);
  }
});
