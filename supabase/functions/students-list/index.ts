// POST {} → { students: [...] }, newest first
// For admins, from students.html: everyone with an account, their contact details and how far they have got.
// Assessment answers, scores and doubts are never sent.
import { admin, caller, cors, json } from "../_shared/common.ts";
import { readStudents } from "../_shared/students.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  try {
    const user = await caller(req);
    if (!user) return json(req, { error: "Please sign in first." }, 401);
    const db = admin();
    const { data: isAdmin, error: adminError } = await db.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
    if (adminError) throw adminError;
    if (!isAdmin) return json(req, { error: "Only an admin can do this." }, 403);

    return json(req, { students: await readStudents(db) });
  } catch (e) {
    console.error(e);
    return json(req, { error: "Could not read the list of students." }, 500);
  }
});
