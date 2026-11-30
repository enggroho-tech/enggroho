import type { APIRoute } from "astro";
import { getStudent, json } from "../../../utils/practice";
import { supabase } from "../../../utils/supabase";

// Seluruh bank soal satu sesi (50 soal). Hanya untuk murid yang login.
export const GET: APIRoute = async ({ request, url }) => {
  const { student, setCookies } = await getStudent(request);
  if (!student) return json({ error: "login" }, 401, setCookies);
  const id = url.searchParams.get("id") || "";
  const { data, error } = await supabase
    .from("practice_questions").select("id,t,q,o,a,x,note,extra").eq("session_id", id).order("idx");
  if (error) return json({ error: "Gagal memuat soal." }, 500, setCookies);
  const bank = (data || []).map((r: any) => ({ qid: r.id, t: r.t, q: r.q, o: r.o, a: r.a, x: r.x, id: r.note, ...(r.extra || {}) }));
  return json({ bank }, 200, setCookies);
};
