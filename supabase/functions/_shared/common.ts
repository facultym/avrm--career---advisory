// Shared helpers for ProvenPath's Edge Functions.
import { createClient, type SupabaseClient, type User } from "https://esm.sh/@supabase/supabase-js@2";

export const env = (k: string): string => {
  const v = Deno.env.get(k);
  if (!v) throw new Error(`Missing secret ${k}`);
  return v;
};

// The Resend key. Supabase's secret names are case-sensitive, and it was saved there as "Resend_api_key", so the case is ignored here.
export const resendKey = (): string =>
  (Object.entries(Deno.env.toObject()).find(([n, v]) => n.toUpperCase() === "RESEND_API_KEY" && v.trim())?.[1] || "").trim().replace(/^["']|["']$/g, "");

// Only the site itself may call these functions from a browser.
const allowedOrigins = () => (Deno.env.get("SITE_ORIGINS") || "https://provenpath.co.in,https://www.provenpath.co.in").split(",").map(s => s.trim());
export function cors(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin") || "";
  return {
    "Access-Control-Allow-Origin": allowedOrigins().includes(origin) ? origin : allowedOrigins()[0],
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
export const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json" } });

// Supabase gives functions either the newer keys (SUPABASE_SECRET_KEYS / SUPABASE_PUBLISHABLE_KEYS, JSON with a
// "default" entry) or the legacy ones (SUPABASE_SERVICE_ROLE_KEY / SUPABASE_ANON_KEY), depending on the project.
function projectKey(newName: string, legacyName: string): string {
  const named = Deno.env.get(newName);
  if (named) { try { const k = JSON.parse(named).default; if (k) return k; } catch (_) { /* fall through */ } }
  return env(legacyName);
}
const secretKey = () => projectKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
const publicKey = () => projectKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");

export const admin = (): SupabaseClient =>
  createClient(env("SUPABASE_URL"), secretKey(), { auth: { persistSession: false } });

// The signed-in learner making the request, or null.
export async function caller(req: Request): Promise<User | null> {
  const auth = req.headers.get("Authorization");
  if (!auth) return null;
  const sb = createClient(env("SUPABASE_URL"), publicKey(), {
    global: { headers: { Authorization: auth } }, auth: { persistSession: false },
  });
  const { data } = await sb.auth.getUser();
  return data.user ?? null;
}

// ---------- Razorpay ----------
export async function razorpay(path: string, method = "GET", body?: unknown) {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: {
      "Authorization": "Basic " + btoa(`${env("RAZORPAY_KEY_ID")}:${env("RAZORPAY_KEY_SECRET")}`),
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.description || `Razorpay error ${res.status}`);
  return data;
}

export async function hmacHex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("");
}
export function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export const PLANS: Record<string, { env: string; totalCount: number }> = {
  monthly: { env: "RAZORPAY_PLAN_MONTHLY", totalCount: 60 }, // up to 5 years of monthly renewals
  annual: { env: "RAZORPAY_PLAN_ANNUAL", totalCount: 5 },
};
export const toIso = (unix?: number | null) => (unix ? new Date(unix * 1000).toISOString() : null);

// One-time payments (Razorpay Orders). The server decides what is charged, in paise, GST included.
// Change a price with the Supabase secret ORDER_PRICE_MONTHLY or ORDER_PRICE_ANNUAL (paise); keep js/config.js the same.
export const ORDER_PLANS: Record<string, { priceEnv: string; defaultPaise: number; months: number }> = {
  monthly: { priceEnv: "ORDER_PRICE_MONTHLY", defaultPaise: 58882, months: 1 },  // ₹499 + 18% GST
  annual: { priceEnv: "ORDER_PRICE_ANNUAL", defaultPaise: 589882, months: 12 }, // ₹4,999 + 18% GST
};
export const orderPrice = (plan: string): number => {
  const p = ORDER_PLANS[plan];
  const v = Number(Deno.env.get(p.priceEnv));
  return Number.isInteger(v) && v >= 100 ? v : p.defaultPaise;
};
