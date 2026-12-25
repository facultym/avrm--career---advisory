// Records payments and turns each one into a numbered GST invoice, emailed to the student.
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { toIso } from "./common.ts";

type Entity = Record<string, any>;

// Saves a captured subscription payment, once. Throws if it cannot be saved, so the caller can retry.
export async function recordPayment(db: SupabaseClient, payment: Entity, sub: Entity): Promise<boolean> {
  if (payment.status !== "captured" || payment.currency !== "INR") {
    console.error("payment not recorded", payment.id, payment.status, payment.currency);
    return false;
  }
  const { data: row, error: e1 } = await db.from("subscriptions").select("user_id,plan").eq("id", sub.id).maybeSingle();
  if (e1) throw e1;
  if (!row) { console.error("payment for an unknown subscription", payment.id, sub.id); return false; }
  const { data: details, error: e2 } = await db.from("billing_details").select("name,address,state_code,gstin").eq("user_id", row.user_id).maybeSingle();
  if (e2) throw e2;
  const { data: account } = await db.auth.admin.getUserById(row.user_id);
  const { error } = await db.from("payments").upsert({
    id: payment.id, subscription_id: sub.id, user_id: row.user_id, plan: row.plan, amount: payment.amount,
    period_start: toIso(sub.current_start), period_end: toIso(sub.current_end), paid_at: toIso(payment.created_at),
    buyer: { ...details, email: account?.user?.email ?? payment.email ?? "" },
  }, { onConflict: "id", ignoreDuplicates: true });
  if (error) throw error;
  return true;
}

// Issues the invoice for a recorded payment (or finds the one it has) and emails it if that hasn't happened yet.
// A payment that cannot be invoiced keeps the reason and shows on invoices.html; the student's access is not affected.
export async function issueInvoice(db: SupabaseClient, paymentId: string, resend = false): Promise<{ invoice?: Entity; emailed?: boolean; error?: string }> {
  const { data: invoice, error } = await db.rpc("issue_invoice", { p_payment: paymentId }).single<Entity>();
  if (error || !invoice) {
    const reason = error?.message || "The invoice could not be created.";
    console.error("invoice not issued", paymentId, reason);
    await db.from("payments").update({ error: reason }).eq("id", paymentId);
    return { error: reason };
  }
  return { invoice, emailed: await emailInvoice(db, invoice, resend) };
}

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// Sends through Resend when RESEND_API_KEY and INVOICE_FROM are set. Without them students still find invoices on their account page.
async function emailInvoice(db: SupabaseClient, inv: Entity, resend: boolean): Promise<boolean> {
  const key = Deno.env.get("RESEND_API_KEY"), from = Deno.env.get("INVOICE_FROM");
  if (!key || !from || !inv.buyer.email) return false;
  // Checkout and the webhook can arrive together: whoever claims the invoice sends the email.
  let claim = db.from("invoices").update({ emailed_at: new Date().toISOString() }).eq("id", inv.id);
  if (!resend) claim = claim.is("emailed_at", null);
  const { data: claimed } = await claim.select("id");
  if (!claimed?.length) return false;

  const site = (Deno.env.get("SITE_ORIGINS") || "https://provenpath.co.in").split(",")[0].trim();
  const link = `${site}/invoice.html?id=${inv.id}`;
  const total = "₹" + (inv.total / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 });
  let ok = false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: [inv.buyer.email], reply_to: inv.seller.email,
        subject: `Your ProvenPath invoice ${inv.number}`,
        text: `Hello ${inv.buyer.name},\n\nThank you. We have received your payment of ${total}, including GST.\n\nView or save your tax invoice ${inv.number} (sign in with this email address):\n${link}\n\n${inv.seller.legal_name}`,
        html: `<p>Hello ${esc(inv.buyer.name)},</p><p>Thank you. We have received your payment of <b>${total}</b>, including GST.</p>
<p><a href="${link}">View or save your tax invoice ${esc(inv.number)}</a><br>Sign in with this email address to open it.</p><p>${esc(inv.seller.legal_name)}</p>`,
      }),
    });
    ok = res.ok;
    if (!ok) console.error("invoice email failed", inv.number, res.status, await res.text());
  } catch (e) { console.error("invoice email failed", inv.number, e); }
  if (!ok) await db.from("invoices").update({ emailed_at: inv.emailed_at }).eq("id", inv.id);
  return ok;
}
