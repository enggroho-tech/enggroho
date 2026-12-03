import type { APIRoute } from "astro";
import { getStudent, json } from "../../../utils/practice";
import { supabase } from "../../../utils/supabase";

// Murid menandai tugas selesai / belum.
export const POST: APIRoute = async ({ request }) => {
  const { student, setCookies } = await getStudent(request);
  if (!student) return json({ error: "Please log in again." }, 401, setCookies);
  let b: any = {};
  try { b = await request.json(); } catch {}
  const id = Number(b.id);
  const { data: item } = await supabase.from("practice_items").select("id,kind,student_id").eq("id", id).maybeSingle();
  if (!item || item.kind !== "tugas" || (item.student_id && item.student_id !== student.id)) return json({ error: "Task not found." }, 404, setCookies);
  const r = b.done
    ? await supabase.from("practice_task_done").upsert({ student_id: student.id, item_id: id })
    : await supabase.from("practice_task_done").delete().eq("student_id", student.id).eq("item_id", id);
  return r.error ? json({ error: "Could not save." }, 500, setCookies) : json({ ok: true }, 200, setCookies);
};
