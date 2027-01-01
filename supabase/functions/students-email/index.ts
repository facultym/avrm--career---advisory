// POST { paths: { id: title }, plans: { id: name } } → { sent: true }
// Called every night by .github/workflows/students-email.yml: emails the students list as an Excel file.
// The address is fixed here, so no caller can send students' details anywhere else.
import { admin, env, json, safeEqual } from "../_shared/common.ts";
import { readStudents } from "../_shared/students.ts";
import { type Cell, xlsx } from "../_shared/xlsx.ts";

const TO = "handhold@provenpath.co.in";
const TYPE: Record<string, string> = { learner: "Student", creator: "Course creator", admin: "ProvenPath team" };
const india = (d: Date | string) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // 2026-12-31
const day = (d: string | null): Cell => (d ? { day: india(d) } : "");

Deno.serve(async (req) => {
  try {
    if (req.method !== "POST" || !safeEqual(req.headers.get("x-students-email-key") || "", env("STUDENTS_EMAIL_KEY"))) return json(req, { error: "Not allowed." }, 401);
    const key = Deno.env.get("RESEND_API_KEY");
    if (!key) return json(req, { error: "RESEND_API_KEY is not set in Supabase." }, 503);
    const from = Deno.env.get("INVOICE_FROM") || "ProvenPath <no-reply@provenpath.co.in>";
    const { paths = {}, plans = {} } = await req.json().catch(() => ({}));

    const students = await readStudents(admin());
    // Same columns as the download on students.html.
    const rows: Cell[][] = [
      ["Name", "Mobile", "Email", "Registered on", "Last signed in", "Type", "Degree", "Institute", "Graduation year", "City", "Experience", "Assessment done on", "Target job", "Lessons done", "Certificates", "Paid plan", "Plan valid until"],
      ...students.map((s): Cell[] => [s.name, s.phone, s.email, day(s.registeredAt), day(s.lastSignIn), TYPE[s.role], s.degree, s.institute, s.gradYear, s.city, s.experience, day(s.assessedAt), String(paths[s.path] ?? ""), { count: s.lessons }, { count: s.certificates }, String(plans[s.plan] ?? s.plan), day(s.planUntil)]),
    ];
    const bytes = xlsx("Students", rows);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));

    // The run can start after midnight, so the date is the one it was six hours ago.
    const date = india(new Date(Date.now() - 6 * 36e5));
    const shown = new Date(date).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
    const learners = students.filter((s) => s.role === "learner");
    const fresh = learners.filter((s) => Date.parse(s.registeredAt) > Date.now() - 864e5).length;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: [TO], subject: `ProvenPath students, ${shown}`,
        text: `The list of everyone registered on ProvenPath is attached as an Excel file.\n\nStudents registered: ${learners.length}\nNew in the last 24 hours: ${fresh}\n\nThe file holds personal details, so please keep it private.\nYou can also see the list at https://provenpath.co.in/students.html`,
        attachments: [{ filename: `provenpath-students-${date}.xlsx`, content: btoa(binary) }],
      }),
    });
    if (!res.ok) {
      const why = await res.json().catch(() => ({}));
      console.error("students email failed", res.status, why);
      return json(req, { error: `The email service refused it (${res.status}): ${String(why.message || "no reason given").slice(0, 200)}` }, 502);
    }
    return json(req, { sent: true }); // no numbers: the caller's log is public
  } catch (e) {
    console.error(e);
    return json(req, { error: "Could not send the students list." }, 500);
  }
});
