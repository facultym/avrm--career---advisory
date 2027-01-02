// The list of everyone with an account, newest first: contact details and how far they have got.
// Used by students-list (the Students page) and students-email (the nightly email).
// Assessment answers, scores and doubts are never included.
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

const PAGE = 1000; // Supabase returns at most 1,000 rows at a time
// Learners write their own profile, so nothing in it can be trusted to have the right type or length.
const text = (v: unknown, max = 300) => (typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, max) : "");
const date = (v: unknown) => { const d = new Date(text(v, 40) || NaN); return isNaN(d.getTime()) ? null : d.toISOString(); };
const size = (v: unknown) => (v && typeof v === "object" ? Object.keys(v).length : 0);

// deno-lint-ignore no-explicit-any
export async function readStudents(db: SupabaseClient): Promise<any[]> {
  // deno-lint-ignore no-explicit-any
  const all = async (table: string, columns: string, key: string): Promise<any[]> => {
    // deno-lint-ignore no-explicit-any
    const out: any[] = [];
    for (;;) {
      const { data, error } = await db.from(table).select(columns).order(key).range(out.length, out.length + PAGE - 1);
      if (error) throw error;
      out.push(...data);
      if (data.length < PAGE) return out;
    }
  };
  const users = [];
  for (let page = 1; ; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: PAGE });
    if (error) throw error;
    users.push(...data.users);
    if (data.users.length < PAGE) break;
  }
  const [profiles, subs, admins] = await Promise.all([
    all("profiles", "id,name:state->name,role:state->role,profile:state->profile,assessedAt:state->assessment->at,path:state->chosenPath,done:state->done,certificates:state->certificates", "id"),
    all("subscriptions", "id,user_id,plan,status,current_end", "id"),
    all("admins", "user_id", "user_id"),
  ]);
  const profileOf = new Map(profiles.map((p) => [p.id, p])), team = new Set(admins.map((a) => a.user_id));
  // The paid plan that runs longest, if any. "created" rows are checkouts that were never paid.
  const planOf = new Map();
  for (const s of subs) {
    if (s.status === "created" || !s.current_end) continue;
    const best = planOf.get(s.user_id);
    if (!best || s.current_end > best.current_end) planOf.set(s.user_id, s);
  }
  return users.map((u) => {
    const p = profileOf.get(u.id) || {}, d = p.profile || {}, m = u.user_metadata || {}, plan = planOf.get(u.id);
    return {
      id: u.id, name: text(p.name) || text(m.name), email: u.email || "", phone: text(d.phone, 20) || text(m.phone, 20),
      registeredAt: u.created_at, lastSignIn: u.last_sign_in_at || null,
      role: team.has(u.id) ? "admin" : (text(p.role) || text(m.role)) === "creator" ? "creator" : "learner",
      degree: text(d.degree) || text(m.degree), institute: text(d.institute) || text(m.institute), gradYear: text(d.gradYear, 20) || text(m.gradYear, 20),
      city: text(d.city) || text(m.city), experience: text(d.experience, 2000) || text(m.experience, 2000),
      assessedAt: date(p.assessedAt), path: text(p.path, 40), lessons: size(p.done), certificates: size(p.certificates),
      plan: plan ? plan.plan : "", planUntil: plan ? plan.current_end : null,
    };
  }).sort((a, b) => b.registeredAt.localeCompare(a.registeredAt));
}
