// POST { paymentId } → { number, emailed }
// For admins, from invoices.html: creates the invoice for a payment that has none, or emails an existing one again.
import { admin, caller, cors, json } from "../_shared/common.ts";
import { issueInvoice } from "../_shared/invoices.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  try {
    const user = await caller(req);
    if (!user) return json(req, { error: "Please sign in first." }, 401);
    const db = admin();
    const { data: isAdmin } = await db.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
    if (!isAdmin) return json(req, { error: "Only an admin can do this." }, 403);
    const { paymentId } = await req.json();
    if (!paymentId) return json(req, { error: "Missing payment." }, 400);
    const { invoice, emailed, error } = await issueInvoice(db, String(paymentId), true);
    if (!invoice) return json(req, { error }, 409);
    return json(req, { number: invoice.number, emailed });
  } catch (e) {
    console.error(e);
    return json(req, { error: e instanceof Error ? e.message : "Something went wrong." }, 500);
  }
});
