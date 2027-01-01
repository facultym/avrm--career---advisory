// POST {} → { sent: true | false }
// Thanks a student for registering: one email, to the signed-in student's own address. Called by js/cloud.js after sign-up.
import { admin, caller, cors, json } from "../_shared/common.ts";
import { thank } from "../_shared/welcome.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  try {
    const user = await caller(req);
    if (!user) return json(req, { error: "Please sign in first." }, 401);
    const key = Deno.env.get("RESEND_API_KEY");
    if (!key) return json(req, { error: "Emails are not set up yet." }, 503);
    const old = Date.parse(user.created_at) < Date.now() - 7 * 864e5;
    if (!user.email || old || user.app_metadata?.welcomed_at) return json(req, { sent: false });

    if (!await thank(admin(), user, key)) return json(req, { error: "The email could not be sent." }, 502);
    return json(req, { sent: true });
  } catch (e) {
    console.error(e);
    return json(req, { error: "Something went wrong." }, 500);
  }
});
