import type { APIRoute } from "astro";
import { isAuthenticated } from "../../../utils/auth";
import { supabase } from "../../../utils/supabase";
import { json } from "../../../utils/practice";

// Template tugas per pertemuan (khusus admin CMS): isi/tempel dari Sheets, lalu berikan ke murid.
const cyc = (v: unknown) => ([1, 2, 3].includes(Number(v)) ? Number(v) : 1);
const url = (v: unknown) => { const u = String(v || "").trim(); return /^https?:\/\//.test(u) ? u : null; };

export const GET: APIRoute = async ({ request }) => {
  if (!(await isAuthenticated(request))) return json({ error: "Unauthorized" }, 401);
  const [{ data: templates }, { data: students }, { data: given }] = await Promise.all([
    supabase.from("practice_task_templates").select("*").order("cycle").order("meeting").order("ord"),
    supabase.from("practice_students").select("id,name,cycles,active").order("name"),
    supabase.from("practice_items").select("student_id,cycle,meeting").not("meeting", "is", null),
  ]);
  return json({ templates: templates || [], students: students || [], given: given || [] });
};

export const POST: APIRoute = async ({ request }) => {
  if (!(await isAuthenticated(request))) return json({ error: "Unauthorized" }, 401);
  let b: any = {};
  try { b = await request.json(); } catch {}

  if (b.action === "save") {
    const row = { cycle: cyc(b.cycle), meeting: Math.max(1, parseInt(b.meeting) || 1), title: String(b.title || "").trim(), url: url(b.url), body: String(b.body || "").trim() || null };
    if (!row.title) return json({ error: "Judul tugas wajib diisi." }, 400);
    const r = b.id ? await supabase.from("practice_task_templates").update(row).eq("id", Number(b.id)) : await supabase.from("practice_task_templates").insert(row);
    return r.error ? json({ error: "Gagal menyimpan." }, 500) : json({ ok: true });
  }
  if (b.action === "delete") {
    const { error } = await supabase.from("practice_task_templates").delete().eq("id", Number(b.id));
    return error ? json({ error: "Gagal menghapus." }, 500) : json({ ok: true });
  }
  if (b.action === "import") {
    const cycle = cyc(b.cycle);
    const rows = (Array.isArray(b.rows) ? b.rows : []).map((r: any, i: number) => ({
      cycle, meeting: parseInt(r.meeting), title: String(r.title || "").trim(), url: url(r.url), body: String(r.body || "").trim() || null, ord: i,
    })).filter((r: any) => r.meeting > 0 && r.title);
    if (!rows.length) return json({ error: "Tidak ada baris yang valid. Kolom: Pertemuan | Judul tugas | Link | Keterangan." }, 400);
    if (b.replace) await supabase.from("practice_task_templates").delete().eq("cycle", cycle);
    const { error } = await supabase.from("practice_task_templates").insert(rows);
    return error ? json({ error: "Gagal mengimpor." }, 500) : json({ ok: true, count: rows.length });
  }
  if (b.action === "assign") {
    const cycle = cyc(b.cycle), meeting = parseInt(b.meeting);
    const due = /^\d{4}-\d{2}-\d{2}$/.test(String(b.due || "")) ? b.due : null;
    const ids: string[] = Array.isArray(b.student_ids) ? b.student_ids.map(String) : [];
    if (!ids.length) return json({ error: "Pilih minimal satu murid." }, 400);
    const { data: tpl } = await supabase.from("practice_task_templates").select("title,url,body").eq("cycle", cycle).eq("meeting", meeting).order("ord");
    if (!tpl?.length) return json({ error: "Pertemuan ini belum punya tugas." }, 400);
    const { data: have } = await supabase.from("practice_items").select("student_id,title").eq("meeting", meeting).eq("cycle", cycle).in("student_id", ids);
    const seen = new Set((have || []).map((h: any) => h.student_id + "|" + h.title));
    const rows = ids.flatMap((sid) => tpl.filter((t: any) => !seen.has(sid + "|" + t.title))
      .map((t: any) => ({ kind: "tugas", title: t.title, url: t.url, body: t.body, cycle, meeting, student_id: sid, due })));
    if (!rows.length) return json({ ok: true, count: 0 });
    const { error } = await supabase.from("practice_items").insert(rows);
    return error ? json({ error: "Gagal memberikan tugas." }, 500) : json({ ok: true, count: rows.length });
  }
  return json({ error: "Aksi tidak dikenal." }, 400);
};
