import type { APIRoute } from "astro";
import { isAuthenticated } from "../../../utils/auth";
import { supabase } from "../../../utils/supabase";
import { json } from "../../../utils/practice";

function cleanCycles(v: unknown): number[] {
  const arr = Array.isArray(v) ? v.map(Number).filter((n) => [1, 2, 3].includes(n)) : [1];
  return [...new Set(arr)].sort();
}

// Khusus admin CMS (cookie cms_token): kelola akun murid + lihat nilai.
export const GET: APIRoute = async ({ request }) => {
  if (!(await isAuthenticated(request))) return json({ error: "Unauthorized" }, 401);

  const [{ data: students }, { data: attempts }, { data: sessions }, { data: wrong }, { data: items }, { data: feedback }, { data: done }] = await Promise.all([
    supabase.from("practice_students").select("id,name,email,active,cycles,unlock_all,schedule_url,created_at").order("created_at", { ascending: false }),
    supabase.from("practice_attempts").select("id,student_id,session_id,score,total,started_at,finished_at").order("started_at", { ascending: false }).limit(5000),
    supabase.from("practice_sessions").select("id,num,title"),
    supabase.from("practice_answers").select("question_id").eq("correct", false).limit(50000),
    supabase.from("practice_items").select("*").order("created_at", { ascending: false }),
    supabase.from("practice_feedback").select("*").order("created_at", { ascending: false }),
    supabase.from("practice_task_done").select("student_id,item_id"),
  ]);

  // soal paling sering salah
  const miss = new Map<number, number>();
  (wrong || []).forEach((r: any) => miss.set(r.question_id, (miss.get(r.question_id) || 0) + 1));
  const top = [...miss.entries()].sort((a, b) => b[1] - a[1]).slice(0, 30);
  let missed: any[] = [];
  if (top.length) {
    const ids = top.map((t) => t[0]);
    const [{ data: qs }, { data: tot }] = await Promise.all([
      supabase.from("practice_questions").select("id,session_id,t,q").in("id", ids),
      supabase.from("practice_answers").select("question_id").in("question_id", ids).limit(50000),
    ]);
    const totals = new Map<number, number>();
    (tot || []).forEach((r: any) => totals.set(r.question_id, (totals.get(r.question_id) || 0) + 1));
    const byId = new Map((qs || []).map((q: any) => [q.id, q]));
    missed = top.map(([id, n]) => ({ ...(byId.get(id) || { id }), wrong: n, answered: totals.get(id) || n }));
  }

  return json({ students: students || [], attempts: attempts || [], sessions: sessions || [], missed, items: items || [], feedback: feedback || [], done: done || [] });
};

export const POST: APIRoute = async ({ request }) => {
  if (!(await isAuthenticated(request))) return json({ error: "Unauthorized" }, 401);
  let b: any = {};
  try { b = await request.json(); } catch {}

  if (b.action === "create") {
    const name = String(b.name || "").trim();
    const email = String(b.email || "").trim().toLowerCase();
    const password = String(b.password || "");
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) return json({ error: "Nama dan email wajib benar." }, 400);
    // Password opsional: kosong = murid login lewat "Continue with Google" dengan email ini.
    if (password && password.length < 8) return json({ error: "Password minimal 8 karakter (atau kosongkan untuk login Google saja)." }, 400);
    const { data, error } = await supabase.auth.admin.createUser({ email, ...(password ? { password } : {}), email_confirm: true, user_metadata: { name } });
    if (error || !data.user) return json({ error: error?.message?.includes("already") ? "Email ini sudah terdaftar." : "Gagal membuat akun: " + (error?.message || "") }, 400);
    const cycles = cleanCycles(b.cycles);
    const { error: e2 } = await supabase.from("practice_students").insert({ id: data.user.id, name, email, cycles });
    if (e2) { await supabase.auth.admin.deleteUser(data.user.id); return json({ error: "Gagal menyimpan murid." }, 500); }
    return json({ ok: true, google_only: !password });
  }

  if (b.action === "item_add") {
    const kind = b.kind === "tugas" ? "tugas" : "materi";
    const title = String(b.title || "").trim();
    const url = String(b.url || "").trim();
    if (!title) return json({ error: "Judul wajib diisi." }, 400);
    if (url && !/^https?:\/\//.test(url)) return json({ error: "Link harus diawali https://" }, 400);
    const cycle = [1, 2, 3].includes(Number(b.cycle)) ? Number(b.cycle) : null;
    const due = /^\d{4}-\d{2}-\d{2}$/.test(String(b.due || "")) ? b.due : null;
    const { error } = await supabase.from("practice_items").insert({
      kind, title, url: url || null, body: String(b.body || "").trim() || null, cycle, student_id: b.student_id || null, due: kind === "tugas" ? due : null,
    });
    return error ? json({ error: "Gagal menyimpan." }, 500) : json({ ok: true });
  }
  if (b.action === "item_delete") {
    const { error } = await supabase.from("practice_items").delete().eq("id", Number(b.item_id));
    return error ? json({ error: "Gagal menghapus." }, 500) : json({ ok: true });
  }
  if (b.action === "feedback_delete") {
    const { error } = await supabase.from("practice_feedback").delete().eq("id", Number(b.feedback_id));
    return error ? json({ error: "Gagal menghapus." }, 500) : json({ ok: true });
  }

  const id = String(b.id || "");
  if (!id) return json({ error: "Murid tidak dipilih." }, 400);

  if (b.action === "schedule") {
    const url = String(b.url || "").trim();
    if (url && !/^https?:\/\//.test(url)) return json({ error: "Link harus diawali https://" }, 400);
    const { error } = await supabase.from("practice_students").update({ schedule_url: url || null }).eq("id", id);
    return error ? json({ error: "Gagal menyimpan jadwal." }, 500) : json({ ok: true });
  }
  if (b.action === "feedback_add") {
    const body = String(b.body || "").trim();
    if (!body) return json({ error: "Feedback kosong." }, 400);
    const { error } = await supabase.from("practice_feedback").insert({ student_id: id, body });
    return error ? json({ error: "Gagal menyimpan feedback." }, 500) : json({ ok: true });
  }

  if (b.action === "password") {
    const password = String(b.password || "");
    if (password.length < 8) return json({ error: "Password minimal 8 karakter." }, 400);
    const { error } = await supabase.auth.admin.updateUserById(id, { password });
    return error ? json({ error: "Gagal mengganti password." }, 500) : json({ ok: true });
  }
  if (b.action === "access") {
    const { error } = await supabase.from("practice_students")
      .update({ cycles: cleanCycles(b.cycles), unlock_all: !!b.unlock_all }).eq("id", id);
    return error ? json({ error: "Gagal menyimpan akses." }, 500) : json({ ok: true });
  }
  if (b.action === "active") {
    const { error } = await supabase.from("practice_students").update({ active: !!b.active }).eq("id", id);
    return error ? json({ error: "Gagal." }, 500) : json({ ok: true });
  }
  if (b.action === "delete") {
    const { error } = await supabase.auth.admin.deleteUser(id); // baris murid + nilai ikut terhapus (cascade)
    return error ? json({ error: "Gagal menghapus." }, 500) : json({ ok: true });
  }
  return json({ error: "Aksi tidak dikenal." }, 400);
};
