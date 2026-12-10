import type { APIRoute } from "astro";
import { getStudent, json } from "../../../utils/practice";
import { supabase } from "../../../utils/supabase";
import { TERMS_VERSION } from "../../../data/terms";

// Murid menyetujui Syarat & Ketentuan (tanda tangan elektronik: centang + nama lengkap + waktu).
export const POST: APIRoute = async ({ request, clientAddress }) => {
  const { student, setCookies } = await getStudent(request);
  if (!student) return json({ error: "Please log in again." }, 401, setCookies);
  let b: any = {};
  try { b = await request.json(); } catch {}
  if (b.accept !== true) return json({ error: "Please tick the agreement box." }, 400, setCookies);
  const name = String(b.name || "").trim().replace(/\s+/g, " ").slice(0, 120);
  if (name.length < 3) return json({ error: "Please type your full name as your signature." }, 400, setCookies);
  const p = b.promo || {};
  const promo = { testimoni: p.testimoni === true, identitas: p.identitas === true, pencapaian: p.pencapaian === true };
  const fwd = request.headers.get("x-forwarded-for") || "";
  const { error } = await supabase.from("practice_agreements").upsert({
    student_id: student.id,
    version: TERMS_VERSION,
    lang: b.lang === "en" ? "en" : "id",
    signed_name: name,
    promo,
    signed_at: new Date().toISOString(),
    ip: (fwd.split(",")[0] || clientAddress || "").trim().slice(0, 64),
    user_agent: (request.headers.get("user-agent") || "").slice(0, 300),
  }, { onConflict: "student_id,version" });
  if (error) return json({ error: "Could not save. Please try again." }, 500, setCookies);
  return json({ ok: true }, 200, setCookies);
};
