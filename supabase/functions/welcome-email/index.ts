// POST {} → { sent: true | false }
// Thanks a student for registering: one email, to the signed-in student's own address. Called by js/cloud.js after sign-up.
import { admin, caller, cors, json } from "../_shared/common.ts";

const FROM = "ProvenPath <handhold@provenpath.co.in>";

// The name was typed by whoever signed up, perhaps with someone else's address, so only a plain name is used.
function firstName(v: unknown): string {
  const n = (typeof v === "string" ? v : "").trim().split(/\s+/).slice(0, 2);
  const word = /^(dr|mr|mrs|ms)\.?$/i.test(n[0] || "") ? n[1] : n[0];
  return word && /^[\p{L}\p{M}'’-]{2,30}$/u.test(word) ? word : "";
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  try {
    const user = await caller(req);
    if (!user) return json(req, { error: "Please sign in first." }, 401);
    const key = Deno.env.get("RESEND_API_KEY");
    if (!key) return json(req, { error: "Emails are not set up yet." }, 503);
    const old = Date.parse(user.created_at) < Date.now() - 7 * 864e5;
    if (!user.email || old || user.app_metadata?.welcomed_at) return json(req, { sent: false });

    // Noted before sending, so that two open pages can't send it twice; taken back if the sending fails.
    const db = admin();
    const { error } = await db.auth.admin.updateUserById(user.id, { app_metadata: { welcomed_at: new Date().toISOString() } });
    if (error) throw error;

    const name = firstName(user.user_metadata?.name), hello = name ? `Dear ${name},` : "Hello,";
    const site = "https://provenpath.co.in/login.html?mode=signin";
    const lines = [
      "Thank you for registering with ProvenPath. We are glad to have you with us.",
      "Your account is ready. Sign in to take your career assessment, see which jobs suit you and why, and follow a learning plan for the job you choose. If you have already begun, you carry on from where you stopped.",
    ];
    const help = "If you have a question, simply reply to this email. If you did not register, reply and tell us, and we will remove the account.";
    let ok = false;
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: FROM, to: [user.email], subject: "Thank you for registering with ProvenPath",
          text: `${hello}\n\n${lines.join("\n\n")}\n\nSign in: ${site}\n\n${help}\n\nWarm regards,\nTeam ProvenPath\nA programme by AVRM Career Advisory, Bengaluru`,
          html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1c2b25;max-width:560px">
<p><img src="https://provenpath.co.in/assets/provenpath-logo.png" alt="ProvenPath" width="170" style="display:block"></p>
<p>${hello}</p>${lines.map((l) => `<p>${l}</p>`).join("")}
<p><a href="${site}" style="display:inline-block;background:#11372b;color:#ffffff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">Sign in to ProvenPath</a></p>
<p>${help}</p><p>Warm regards,<br><b>Team ProvenPath</b><br><span style="color:#5b6b64;font-size:13px">A programme by AVRM Career Advisory, Bengaluru</span></p></div>`,
        }),
      });
      ok = res.ok;
      if (!ok) console.error("welcome email failed", res.status, await res.text());
    } catch (e) { console.error("welcome email failed", e); }
    if (!ok) {
      await db.auth.admin.updateUserById(user.id, { app_metadata: { welcomed_at: null } });
      return json(req, { error: "The email could not be sent." }, 502);
    }
    return json(req, { sent: true });
  } catch (e) {
    console.error(e);
    return json(req, { error: "Something went wrong." }, 500);
  }
});
