// Turns a captured one-time payment into access and a GST invoice. Safe to call twice (browser and webhook).
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { ORDER_PLANS } from "./common.ts";
import { issueInvoice, recordPayment } from "./invoices.ts";

type Entity = Record<string, any>;

export async function grantOrder(db: SupabaseClient, orderId: string, payment: Entity): Promise<{ ok: boolean; currentEnd?: string; error?: string }> {
  const { data: row, error: e1 } = await db.from("subscriptions").select("id,user_id,plan,status,current_end").eq("id", orderId).maybeSingle();
  if (e1) throw e1;
  if (!row) return { ok: false, error: "Unknown order." };
  if (payment.order_id !== orderId || payment.status !== "captured" || payment.currency !== "INR") {
    console.error("payment does not complete the order", orderId, payment.id, payment.status);
    return { ok: false, error: "The payment has not been completed." };
  }
  let currentEnd = row.current_end as string | null;
  if (row.status !== "paid") {
    // Access starts now, or after any paid-up period the learner still has.
    const { data: others } = await db.from("subscriptions").select("current_end").eq("user_id", row.user_id).neq("id", orderId);
    const now = Date.now();
    const latest = Math.max(now, ...(others || []).map(o => (o.current_end ? new Date(o.current_end).getTime() : 0)));
    const end = new Date(latest);
    end.setMonth(end.getMonth() + (ORDER_PLANS[row.plan]?.months ?? 1));
    currentEnd = end.toISOString();
    const { error } = await db.from("subscriptions").update({ status: "paid", current_end: currentEnd, updated_at: new Date().toISOString() }).eq("id", orderId).neq("status", "paid");
    if (error) throw error;
  }
  // The period this payment bought: its end, less the plan's months (the same on a retry or a second call).
  const endDate = new Date(currentEnd!), startDate = new Date(currentEnd!);
  startDate.setMonth(startDate.getMonth() - (ORDER_PLANS[row.plan]?.months ?? 1));
  const period = { id: orderId, current_start: Math.floor(startDate.getTime() / 1000), current_end: Math.floor(endDate.getTime() / 1000) };
  if (await recordPayment(db, payment, period)) await issueInvoice(db, payment.id);
  return { ok: true, currentEnd: currentEnd! };
}

// Browser path: access is granted first; if the invoice step fails, the webhook makes the invoice later.
export async function grantOrderQuietly(db: SupabaseClient, orderId: string, payment: Entity) {
  try { return await grantOrder(db, orderId, payment); }
  catch (e) {
    const { data: row } = await db.from("subscriptions").select("status,current_end").eq("id", orderId).maybeSingle();
    if (row?.status === "paid") { console.error("invoice left to the webhook", orderId, e); return { ok: true, currentEnd: row.current_end as string }; }
    throw e;
  }
}
