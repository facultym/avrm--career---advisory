// How many students joined and left: for a day, its week (from Monday) and its month, in India time.
// Deleting an account leaves no trace, so each run notes which accounts exist and compares them with the note from the
// run before. The note sits in a private storage bucket, only this server can open it, and it holds account ids and
// dates, never names. Once an account is found gone, its id is dropped and only the two dates stay.
import type { SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

const BUCKET = "private-reports", FILE = "students-count.json";
type Gone = { joined: string; left: string };
export type Note = { known: Record<string, string>; gone: Gone[]; since: string }; // since: the first day deletions were watched
export type Count = { joined: number; left: number; net: number };
export type Growth = { day: Count; week: Count; month: Count; total: number; since: string };

export async function readNote(db: SupabaseClient): Promise<Note | null> {
  const { data: files, error } = await db.storage.from(BUCKET).list("", { search: FILE });
  if (error) { // no bucket yet on the very first run
    const { error: made } = await db.storage.createBucket(BUCKET, { public: false });
    if (made) throw made;
    return null;
  }
  if (!files.some((f) => f.name === FILE)) {
    const { error: missing } = await db.storage.getBucket(BUCKET);
    if (missing) { const { error: made } = await db.storage.createBucket(BUCKET, { public: false }); if (made) throw made; }
    return null;
  }
  const { data, error: unread } = await db.storage.from(BUCKET).download(FILE);
  if (unread) throw unread;
  return JSON.parse(await data.text());
}
export async function saveNote(db: SupabaseClient, note: Note) {
  const { error } = await db.storage.from(BUCKET).upload(FILE, JSON.stringify(note), { upsert: true, contentType: "application/json", cacheControl: "0" });
  if (error) throw error;
}

// The Monday of that day's week.
export function weekStart(day: string): string {
  const d = new Date(day + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  return d.toISOString().slice(0, 10);
}

// students: account id → the day it was made, for students only. everyone: the ids of all accounts. Days are "2026-12-31".
export function grow(before: Note | null, students: Record<string, string>, everyone: Set<string>, day: string): { note: Note; growth: Growth } {
  const week = weekStart(day), month = day.slice(0, 8) + "01";
  const left = Object.entries(before?.known || {}).filter(([id]) => !everyone.has(id)).map(([, joined]) => ({ joined, left: day }));
  const gone = [...(before?.gone || []), ...left].filter((g) => g.left >= (week < month ? week : month));
  const days = Object.values(students).filter((x) => x <= day);
  const count = (from: string): Count => {
    const l = gone.filter((g) => g.left >= from);
    const joined = days.filter((x) => x >= from).length + l.filter((g) => g.joined >= from).length;
    return { joined, left: l.length, net: joined - l.length };
  };
  const since = before?.since || day;
  return { note: { known: students, gone, since }, growth: { day: count(day), week: count(week), month: count(month), total: days.length, since } };
}
