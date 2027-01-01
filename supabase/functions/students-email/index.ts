// POST { paths: { id: title }, plans: { id: name } } → { sent: true }
// Called every night by .github/workflows/students-email.yml: emails the students list as an Excel file.
// The address is fixed here, so no caller can send students' details anywhere else.
import { admin, env, json, safeEqual } from "../_shared/common.ts";
import { readStudents } from "../_shared/students.ts";
import { type Count, type Growth, grow, readNote, saveNote, weekStart } from "../_shared/growth.ts";
import { type Cell, xlsx } from "../_shared/xlsx.ts";

const TO = "handhold@provenpath.co.in";
const TYPE: Record<string, string> = { learner: "Student", creator: "Course creator", admin: "ProvenPath team" };
const india = (d: Date | string) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }); // 2026-12-31
const day = (d: string | null): Cell => (d ? { day: india(d) } : "");

// The email itself: the dashboard first, then a line about the file. Numbers only, so no student's text is ever in it.
function message(shown: string, g: Growth, watched: boolean, date: string) {
  const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `\u2212${-n}` : "0");
  const parts = (c: Count) => `${c.joined} joined, ${c.left} left`;
  const boxes: [string, string, string][] = [
    ["Day", signed(g.day.net), parts(g.day)], ["Week so far", signed(g.week.net), parts(g.week)],
    ["Month so far", signed(g.month.net), parts(g.month)], ["Total", String(g.total), "students registered"],
  ];
  const since = new Date(g.since).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
  const note = !watched ? "Deleted accounts could not be counted this time, so these figures show new students only."
    : g.since > date.slice(0, 8) + "01" || g.since > weekStart(date) ? `Deleted accounts are counted from ${since}. Any deleted before that are not in these figures.` : "";
  const about = "Everyone registered on ProvenPath is in the attached Excel file. It holds personal details, so please keep it private.", link = "https://provenpath.co.in/students.html";
  const box = ([name, big, small]: string[], last: boolean) => `<td width="25%" valign="top" style="padding:14px 6px;text-align:center;border:1px solid #dfe5e1;background:${last ? "#11372b" : "#ffffff"};color:${last ? "#ffffff" : "#11372b"}">
<div style="font-size:12px">${name}</div><div style="font-size:26px;font-weight:bold;line-height:1.4">${big}</div><div style="font-size:11px;color:${last ? "#dfe5e1" : "#5b6b64"}">${small}</div></td>`;
  return {
    text: `${shown}\n\n${boxes.map(([a, b, c]) => `${a}: ${b} (${c})`).join("\n")}\n\nThe week starts on Monday.${note ? " " + note : ""}\n\n${about}\nYou can also see the list at ${link}`,
    html: `<div style="font-family:Arial,sans-serif;color:#1c2b25;max-width:600px">
<p style="font-size:18px;font-weight:bold;color:#11372b;margin:0 0 10px">ProvenPath students, ${shown}</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;table-layout:fixed"><tr>${boxes.map((b, i) => box(b, i === 3)).join("")}</tr></table>
<p style="font-size:12px;color:#5b6b64">The week starts on Monday.${note ? " " + note : ""}</p>
<p style="font-size:14px">${about}</p><p style="font-size:14px"><a href="${link}" style="color:#11372b">See the list on the website</a></p></div>`,
  };
}

Deno.serve(async (req) => {
  try {
    if (req.method !== "POST" || !safeEqual(req.headers.get("x-students-email-key") || "", env("STUDENTS_EMAIL_KEY"))) return json(req, { error: "Not allowed." }, 401);
    const key = Deno.env.get("RESEND_API_KEY");
    if (!key) { // says whether the key was saved under another name; never shows a name that could itself be a key, nor any value
      const all = Object.entries(Deno.env.toObject());
      const near = all.filter(([n]) => /resend/i.test(n) && /^[\w .-]{1,30}$/.test(n) && !/^re_/.test(n)).map(([n]) => n);
      const elsewhere = all.some(([n, v]) => /^\s*["']?re_\w{8,}/.test(v) || /^re_\w{8,}/.test(n));
      return json(req, { error: "RESEND_API_KEY is not set in Supabase.", similarNames: near, keyUnderAnotherName: elsewhere }, 503);
    }
    const from = Deno.env.get("INVOICE_FROM") || "ProvenPath <no-reply@provenpath.co.in>";
    const { paths = {}, plans = {} } = await req.json().catch(() => ({}));

    // The run starts just after midnight and reports on the day that has ended, so the day is the one it was six hours ago.
    const date = india(new Date(Date.now() - 6 * 36e5));
    const shown = new Date(date).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "long", year: "numeric" });
    const db = admin(), everyone = await readStudents(db);
    const students = everyone.filter((s) => india(s.registeredAt) <= date);

    const ids = Object.fromEntries(everyone.filter((s) => s.role === "learner").map((s) => [s.id, india(s.registeredAt)]));
    const all = new Set<string>(everyone.map((s) => s.id));
    let growth: Growth, watched = true;
    try {
      const r = grow(await readNote(db), ids, all, date);
      await saveNote(db, r.note);
      growth = r.growth;
    } catch (e) { // the list still goes out
      console.error("deleted accounts could not be counted", e);
      watched = false; growth = grow(null, ids, all, date).growth;
    }
    // Same columns as the download on students.html.
    const rows: Cell[][] = [
      ["Name", "Mobile", "Email", "Registered on", "Last signed in", "Type", "Degree", "Institute", "Graduation year", "City", "Experience", "Assessment done on", "Target job", "Lessons done", "Certificates", "Paid plan", "Plan valid until"],
      ...students.map((s): Cell[] => [s.name, s.phone, s.email, day(s.registeredAt), day(s.lastSignIn), TYPE[s.role], s.degree, s.institute, s.gradYear, s.city, s.experience, day(s.assessedAt), String(paths[s.path] ?? ""), { count: s.lessons }, { count: s.certificates }, String(plans[s.plan] ?? s.plan), day(s.planUntil)]),
    ];
    const bytes = xlsx("Students", rows);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from, to: [TO], subject: `ProvenPath students, ${shown}`,
        ...message(shown, growth, watched, date),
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
