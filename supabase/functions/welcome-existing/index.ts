// POST {} → { done: true, more: boolean }
// Thanks the students who registered before the thank-you email existed, each of them once.
// Started by hand from .github/workflows/thank-existing-students.yml.
import { admin, env, json, safeEqual } from "../_shared/common.ts";
import { thank } from "../_shared/welcome.ts";

const LIMIT = 80; // a run; Resend's smallest plan allows 100 emails a day

Deno.serve(async (req) => {
  try {
    if (req.method !== "POST" || !safeEqual(req.headers.get("x-students-email-key") || "", env("STUDENTS_EMAIL_KEY"))) return json(req, { error: "Not allowed." }, 401);
    const key = Deno.env.get("RESEND_API_KEY");
    if (!key) return json(req, { error: "RESEND_API_KEY is not set in Supabase." }, 503);
    const db = admin();
    const { data: admins, error: adminError } = await db.from("admins").select("user_id");
    if (adminError) throw adminError;
    const team = new Set(admins.map((a) => a.user_id)), waiting = [];
    for (let page = 1; ; page++) {
      const { data, error } = await db.auth.admin.listUsers({ page, perPage: 1000 });
      if (error) throw error;
      waiting.push(...data.users.filter((u) => u.email && !/@(.+\.)?example(\.\w+)?$/i.test(u.email) && !team.has(u.id) && u.user_metadata?.role !== "creator" && !u.app_metadata?.welcomed_at));
      if (data.users.length < 1000) break;
    }
    for (const u of waiting.slice(0, LIMIT)) {
      if (!await thank(db, u, key)) return json(req, { error: "The email service refused one, so the run stopped. Students already thanked are noted and won't get it twice." }, 502);
      await new Promise((r) => setTimeout(r, 600)); // Resend takes two a second
    }
    return json(req, { done: true, more: waiting.length > LIMIT }); // no numbers: the caller's log is public
  } catch (e) {
    console.error(e);
    return json(req, { error: "Could not send the thank-you emails." }, 500);
  }
});
