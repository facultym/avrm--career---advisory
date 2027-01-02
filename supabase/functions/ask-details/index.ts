// POST {} → { done: true, more: boolean }
// Asks students who registered before every detail was compulsory to add what is missing, each of them once.
// Started by hand from .github/workflows/ask-missing-details.yml.
import { admin, env, json, resendKey, safeEqual } from "../_shared/common.ts";
import { readStudents } from "../_shared/students.ts";
import { firstName, FROM } from "../_shared/welcome.ts";

const LIMIT = 80; // a run; Resend's smallest plan allows 100 emails a day
const NEEDED = ["phone", "degree", "gradYear", "institute", "city", "experience"];
const PAGE = "https://provenpath.co.in/details.html";

Deno.serve(async (req) => {
  try {
    if (req.method !== "POST" || !safeEqual(req.headers.get("x-students-email-key") || "", env("STUDENTS_EMAIL_KEY"))) return json(req, { error: "Not allowed." }, 401);
    const key = resendKey();
    if (!key) return json(req, { error: "RESEND_API_KEY is not set in Supabase." }, 503);
    const db = admin();
    const waiting = (await readStudents(db)).filter((s) => s.role === "learner" && s.email && !/@(.+\.)?example(\.\w+)?$/i.test(s.email) && NEEDED.some((k) => !s[k]));
    let sent = 0, more = false;
    for (const s of waiting) {
      const { data, error } = await db.auth.admin.getUserById(s.id);
      if (error) throw error;
      if (!data.user.email_confirmed_at || data.user.app_metadata?.details_asked_at) continue; // can't sign in yet, or already asked
      if (sent === LIMIT) { more = true; break; }
      // Noted before sending, so that two runs can't ask twice; taken back if the sending fails.
      const noted = await db.auth.admin.updateUserById(s.id, { app_metadata: { details_asked_at: new Date().toISOString() } });
      if (noted.error) throw noted.error;
      if (!await ask(s.email, s.name, key)) {
        await db.auth.admin.updateUserById(s.id, { app_metadata: { details_asked_at: null } });
        return json(req, { error: "The email service refused one, so the run stopped. Students already asked are noted and won't get it twice." }, 502);
      }
      sent++;
      await new Promise((r) => setTimeout(r, 600)); // Resend takes two a second
    }
    return json(req, { done: true, more }); // no numbers: the caller's log is public
  } catch (e) {
    console.error(e);
    return json(req, { error: "Could not send the emails." }, 500);
  }
});

async function ask(to: string, fullName: string, key: string): Promise<boolean> {
  const name = firstName(fullName), hello = name ? `Dear ${name},` : "Hello,";
  const lines = [
    "Thank you for being part of ProvenPath. A few details are missing from your account, such as your mobile number, degree, institute, city or experience.",
    "Please take a minute to add them. The better we know you, the better we can find your right fit and offer what you need.",
  ];
  const help = "Sign in when the page asks you to, and you will see only what is missing. If you have a question, simply reply to this email.";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM, to: [to], subject: "Help us find your right fit: a few details are missing",
        text: `${hello}\n\n${lines.join("\n\n")}\n\nAdd my details: ${PAGE}\n\n${help}\n\nWarm regards,\nTeam ProvenPath\nA programme by AVRM Career Advisory, Bengaluru`,
        html: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#1c2b25;max-width:560px">
  <p><img src="https://provenpath.co.in/assets/provenpath-logo.png" alt="ProvenPath" width="170" style="display:block"></p>
  <p>${hello}</p>${lines.map((l) => `<p>${l}</p>`).join("")}
  <p><a href="${PAGE}" style="display:inline-block;background:#11372b;color:#ffffff;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">Add my details</a></p>
  <p>${help}</p><p>Warm regards,<br><b>Team ProvenPath</b><br><span style="color:#5b6b64;font-size:13px">A programme by AVRM Career Advisory, Bengaluru</span></p></div>`,
      }),
    });
    if (!res.ok) console.error("details email failed", res.status, await res.text());
    return res.ok;
  } catch (e) { console.error("details email failed", e); return false; }
}
