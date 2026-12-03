import type { APIRoute } from "astro";
import { isAuthenticated } from "../../../utils/auth";
import { supabase } from "../../../utils/supabase";
import { json } from "../../../utils/practice";

const STEPS = ["bayar", "akun", "sambutan", "jadwal", "kelas1", "feedback1", "cycle"];

// Alur murid baru (khusus admin CMS): template pesan + centang langkah per murid.
export const GET: APIRoute = async ({ request }) => {
  if (!(await isAuthenticated(request))) return json({ error: "Unauthorized" }, 401);
  const [{ data: templates }, { data: students }] = await Promise.all([
    supabase.from("practice_templates").select("key,title,body,ord").order("ord"),
    supabase.from("practice_students").select("id,name,email,active,cycles,wa,schedule_url,onboarding,created_at").order("created_at", { ascending: false }),
  ]);
  return json({ templates: templates || [], students: students || [] });
};

export const POST: APIRoute = async ({ request }) => {
  if (!(await isAuthenticated(request))) return json({ error: "Unauthorized" }, 401);
  let b: any = {};
  try { b = await request.json(); } catch {}

  if (b.action === "template_save") {
    const title = String(b.title || "").trim(), body = String(b.body || "").trim();
    if (!title || !body) return json({ error: "Judul dan isi pesan wajib diisi." }, 400);
    const { error } = await supabase.from("practice_templates").update({ title, body, updated_at: new Date().toISOString() }).eq("key", String(b.key));
    return error ? json({ error: "Gagal menyimpan template." }, 500) : json({ ok: true });
  }

  const id = String(b.id || "");
  if (!id) return json({ error: "Murid tidak dipilih." }, 400);

  if (b.action === "wa") {
    let wa = String(b.wa || "").replace(/[^\d]/g, "");
    if (wa.startsWith("0")) wa = "62" + wa.slice(1); // 08xx -> 628xx
    if (wa && (wa.length < 9 || wa.length > 15)) return json({ error: "Nomor WA tidak valid." }, 400);
    const { error } = await supabase.from("practice_students").update({ wa: wa || null }).eq("id", id);
    return error ? json({ error: "Gagal menyimpan nomor." }, 500) : json({ ok: true, wa });
  }
  if (b.action === "step") {
    if (!STEPS.includes(b.step)) return json({ error: "Langkah tidak dikenal." }, 400);
    const { data: row } = await supabase.from("practice_students").select("onboarding").eq("id", id).maybeSingle();
    if (!row) return json({ error: "Murid tidak ditemukan." }, 404);
    const ob = { ...(row.onboarding || {}) };
    if (b.done) ob[b.step] = new Date().toISOString(); else delete ob[b.step];
    const { error } = await supabase.from("practice_students").update({ onboarding: ob }).eq("id", id);
    return error ? json({ error: "Gagal menyimpan." }, 500) : json({ ok: true, onboarding: ob });
  }
  return json({ error: "Aksi tidak dikenal." }, 400);
};
