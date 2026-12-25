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
    const start = new Date(latest), end = new Date(latest);
    end.setMonth(end.getMonth() + (ORDER_PLANS[row.plan]?.months ?? 1));
    currentEnd = end.toISOString();
    const { error } = await db.from("subscriptions").update({ status: "paid", current_end: currentEnd, updated_at: new Date().toISOString() }).eq("id", orderId).neq("status", "paid");
    if (error) throw error;
    (payment as Entity)._start = Math.floor(start.getTime() / 1000);
  }
  const startUnix = payment._start ?? Math.floor(Date.now() / 1000);
  const period = { id: orderId, current_start: startUnix, current_end: Math.floor(new Date(currentEnd!).getTime() / 1000) };
  if (await recordPayment(db, payment, period)) await issueInvoice(db, payment.id);
  return { ok: true, currentEnd: currentEnd! };
}
