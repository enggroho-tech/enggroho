import { createClient } from "@supabase/supabase-js";
import { supabase } from "./supabase";

// Login murid: token Supabase Auth disimpan di cookie HttpOnly, dicek di server.
const ACCESS = "pr_at";
const REFRESH = "pr_rt";
const WEEK = 60 * 60 * 24 * 30;

export function cookieMap(request: Request): Record<string, string> {
  const h = request.headers.get("cookie") || "";
  return Object.fromEntries(
    h.split(";").filter(Boolean).map((c) => {
      const [k, ...v] = c.trim().split("=");
      return [k, decodeURIComponent(v.join("="))];
    })
  );
}

function freshClient() {
  return createClient(import.meta.env.SUPABASE_URL, import.meta.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function sessionCookies(access: string, refresh: string): string[] {
  const base = "Path=/; HttpOnly; Secure; SameSite=Lax";
  return [
    `${ACCESS}=${encodeURIComponent(access)}; ${base}; Max-Age=${WEEK}`,
    `${REFRESH}=${encodeURIComponent(refresh)}; ${base}; Max-Age=${WEEK}`,
  ];
}

export function clearCookies(): string[] {
  const base = "Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0";
  return [`${ACCESS}=; ${base}`, `${REFRESH}=; ${base}`];
}

export async function signIn(email: string, password: string) {
  const { data, error } = await freshClient().auth.signInWithPassword({ email, password });
  if (error || !data.session) return null;
  return data.session;
}

export type Student = { id: string; name: string; email: string; cycles: number[]; unlock_all: boolean };

/** Nilai minimal (%) supaya sesi berikutnya terbuka. */
export const PASS = 60;

export type SessionAccess = {
  id: string; num: string; cycle: number; cycleName: string; title: string;
  best: number | null;          // nilai terbaik (%) dari latihan yang selesai
  status: "open" | "locked" | "cycle"; // cycle = belum terdaftar di cycle ini
};

/**
 * Akses bertahap ala Duolingo:
 * - cycle hanya bisa dibuka bila murid terdaftar (kolom cycles) atau unlock_all;
 * - di dalam cycle, sesi pertama terbuka, sesi berikutnya terbuka setelah sesi sebelumnya lulus (>= PASS).
 */
export async function sessionAccess(student: Student): Promise<SessionAccess[]> {
  const [{ data: sess }, { data: att }] = await Promise.all([
    supabase.from("practice_sessions").select("id,num,cycle,cycle_name,title").order("ord"),
    supabase.from("practice_attempts").select("session_id,score,total").eq("student_id", student.id).not("finished_at", "is", null),
  ]);
  const best: Record<string, number> = {};
  (att || []).forEach((a: any) => {
    if (!a.total) return;
    const p = Math.round((a.score / a.total) * 100);
    if (best[a.session_id] === undefined || p > best[a.session_id]) best[a.session_id] = p;
  });
  const prevPassed: Record<number, boolean> = {};
  return (sess || []).map((s: any) => {
    const b = best[s.id] ?? null;
    let status: SessionAccess["status"];
    if (student.unlock_all) status = "open";
    else if (!student.cycles.includes(s.cycle)) status = "cycle";
    else status = prevPassed[s.cycle] === undefined || prevPassed[s.cycle] ? "open" : "locked";
    prevPassed[s.cycle] = status === "open" && b !== null && b >= PASS;
    return { id: s.id, num: s.num, cycle: s.cycle, cycleName: s.cycle_name, title: s.title, best: b, status };
  });
}

/** Murid yang sedang login (atau null). setCookies diisi bila token diperbarui. */
export async function getStudent(request: Request): Promise<{ student: Student | null; setCookies: string[] }> {
  const c = cookieMap(request);
  let setCookies: string[] = [];
  let userId: string | null = null;

  if (c[ACCESS]) {
    const { data } = await supabase.auth.getUser(c[ACCESS]);
    userId = data.user?.id ?? null;
  }
  if (!userId && c[REFRESH]) {
    const { data } = await freshClient().auth.refreshSession({ refresh_token: c[REFRESH] });
    if (data.session) {
      userId = data.session.user.id;
      setCookies = sessionCookies(data.session.access_token, data.session.refresh_token);
    }
  }
  if (!userId) return { student: null, setCookies: c[ACCESS] || c[REFRESH] ? clearCookies() : [] };

  const { data: row } = await supabase
    .from("practice_students").select("id,name,email,active,cycles,unlock_all").eq("id", userId).maybeSingle();
  if (!row || !row.active) return { student: null, setCookies: clearCookies() };
  return { student: { id: row.id, name: row.name, email: row.email, cycles: row.cycles || [1], unlock_all: !!row.unlock_all }, setCookies };
}

export function json(body: unknown, status = 200, extra: string[] = []): Response {
  const headers = new Headers({ "Content-Type": "application/json" });
  extra.forEach((c) => headers.append("Set-Cookie", c));
  return new Response(JSON.stringify(body), { status, headers });
}
