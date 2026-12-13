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

/** Data dashboard murid: skor/proficiency, materi, tugas, feedback, jadwal. */
export async function dashData(student: Student, sessions: SessionAccess[]) {
  const cyc = (c: number | null) => c === null || student.unlock_all || student.cycles.includes(c);
  const [{ data: row }, { data: items }, { data: done }, { data: fb }, { data: atts }] = await Promise.all([
    supabase.from("practice_students").select("schedule_url").eq("id", student.id).maybeSingle(),
    supabase.from("practice_items").select("id,kind,title,url,body,cycle,student_id,meeting,due,created_at")
      .or(`student_id.is.null,student_id.eq.${student.id}`).order("created_at", { ascending: false }),
    supabase.from("practice_task_done").select("item_id").eq("student_id", student.id),
    supabase.from("practice_feedback").select("id,body,created_at").eq("student_id", student.id).order("created_at", { ascending: false }),
    supabase.from("practice_attempts").select("score,total").eq("student_id", student.id).not("finished_at", "is", null),
  ]);
  const doneSet = new Set((done || []).map((d: any) => d.item_id));
  const list = (items || []).filter((i: any) => cyc(i.cycle));
  const tried = sessions.filter((s) => s.best !== null);
  const passed = tried.filter((s) => (s.best as number) >= PASS).length;
  const avgBest = tried.length ? Math.round(tried.reduce((a, s) => a + (s.best as number), 0) / tried.length) : null;
  let right = 0, total = 0;
  (atts || []).forEach((a: any) => { right += a.score; total += a.total; });
  const accuracy = total ? Math.round((right / total) * 100) : null;
  const level = avgBest === null ? "Not started" : avgBest >= 85 ? "Strong" : avgBest >= 70 ? "Competent" : avgBest >= 55 ? "Developing" : "Building";
  const open = sessions.filter((s) => s.status === "open");
  const next = open.find((s) => s.best === null || s.best < PASS) || null;
  const [agreement, referral] = await Promise.all([agreementOf(student.id), referralOf(student)]);
  return {
    agreement,
    referral,
    schedule: row?.schedule_url || null,
    materi: list.filter((i: any) => i.kind === "materi"),
    tugas: list.filter((i: any) => i.kind === "tugas").map((i: any) => ({ ...i, done: doneSet.has(i.id) })),
    feedback: fb || [],
    stats: { passed, sessions: sessions.length, tried: tried.length, avgBest, accuracy, level, answered: total, attempts: (atts || []).length,
      next: next ? { id: next.id, num: next.num, title: next.title } : null },
  };
}

// ── Persetujuan ketentuan & referral ─────────────────────────────────────────
import { TERMS_VERSION } from "../data/terms";
import { randomBytes } from "node:crypto";

export async function agreementOf(studentId: string) {
  const { data } = await supabase.from("practice_agreements").select("version,lang,signed_name,promo,signed_at")
    .eq("student_id", studentId).order("signed_at", { ascending: false }).limit(1);
  // Murid lama cukup sekali setuju: versi yang sudah ditandatangani tetap berlaku untuknya
  // (v1.0 masih memuat Garansi Kemajuan). Murid baru menyetujui TERMS_VERSION terbaru.
  return (data && data[0]) || null;
}

function refCode(name: string) {
  const base = name.normalize("NFD").replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 6) || "ENG";
  return base + randomBytes(2).toString("hex").toUpperCase();
}

/** Kontak CRM milik murid (dicocokkan lewat email); dibuat otomatis bila belum ada. */
export async function crmContactOf(student: Student) {
  const email = student.email.toLowerCase();
  const { data: found } = await supabase.from("crm_contacts").select("id,referral_code,reward_pref").ilike("email", email).limit(1);
  if (found && found[0]) {
    if (!found[0].referral_code) {
      const code = refCode(student.name);
      await supabase.from("crm_contacts").update({ referral_code: code }).eq("id", found[0].id);
      found[0].referral_code = code;
    }
    return found[0];
  }
  const { data } = await supabase.from("crm_contacts")
    .insert({ name: student.name, email, stage: "aktif", source: "Practice", referral_code: refCode(student.name) })
    .select("id,referral_code,reward_pref").single();
  return data;
}

export async function referralOf(student: Student) {
  try {
    const me = await crmContactOf(student);
    if (!me) return null;
    const [{ data: friends }, { data: rewards }] = await Promise.all([
      supabase.from("crm_contacts").select("id,name,stage,created_at").eq("referred_by", me.id).order("created_at", { ascending: false }),
      supabase.from("crm_referral_rewards").select("id,referred_id,kind,value,status,created_at,given_at").eq("referrer_id", me.id),
    ]);
    const first = (n: string) => String(n || "").trim().split(/\s+/)[0];
    return {
      code: me.referral_code,
      reward_pref: me.reward_pref,
      friends: (friends || []).map((f: any) => ({ name: first(f.name), stage: f.stage })),
      rewards: (rewards || []).map((r: any) => ({ kind: r.kind, value: r.value, status: r.status })),
    };
  } catch {
    return null; // tabel CRM belum ada
  }
}
