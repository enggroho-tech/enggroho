import type { APIRoute } from "astro";
import { getStudent, sessionAccess, json } from "../../../utils/practice";
import { supabase } from "../../../utils/supabase";

// POST {action:"start", session_id, total}            -> {id}
// POST {action:"answer", attempt_id, question_id, correct, answer}
export const POST: APIRoute = async ({ request }) => {
  const { student, setCookies } = await getStudent(request);
  if (!student) return json({ error: "login" }, 401, setCookies);
  let b: any = {};
  try { b = await request.json(); } catch {}

  if (b.action === "start") {
    const acc = (await sessionAccess(student)).find((s) => s.id === String(b.session_id));
    if (!acc || acc.status === "cycle" || (acc.status === "locked" && !b.link)) return json({ error: "locked" }, 403, setCookies);
    const total = Math.max(1, Math.min(50, Number(b.total) || 15));
    const { data, error } = await supabase.from("practice_attempts")
      .insert({ student_id: student.id, session_id: String(b.session_id), total }).select("id").single();
    if (error) return json({ error: "Gagal memulai." }, 500, setCookies);
    return json({ id: data.id }, 200, setCookies);
  }

  if (b.action === "answer") {
    const attemptId = Number(b.attempt_id);
    const { data: at } = await supabase.from("practice_attempts")
      .select("id,student_id,score,total").eq("id", attemptId).maybeSingle();
    if (!at || at.student_id !== student.id) return json({ error: "Tidak ditemukan." }, 404, setCookies);

    const questionId = Number(b.question_id);
    const { count } = await supabase.from("practice_answers")
      .select("id", { count: "exact", head: true }).eq("attempt_id", attemptId).eq("question_id", questionId);
    if (count) return json({ ok: true, dup: true }, 200, setCookies);

    const correct = !!b.correct;
    const answer = b.answer === undefined ? null : JSON.stringify(b.answer).length > 2000 ? null : b.answer;
    await supabase.from("practice_answers").insert({ attempt_id: attemptId, question_id: questionId, correct, answer });

    const { count: done } = await supabase.from("practice_answers")
      .select("id", { count: "exact", head: true }).eq("attempt_id", attemptId);
    const { count: right } = await supabase.from("practice_answers")
      .select("id", { count: "exact", head: true }).eq("attempt_id", attemptId).eq("correct", true);
    await supabase.from("practice_attempts").update({
      score: right ?? 0,
      finished_at: (done ?? 0) >= at.total ? new Date().toISOString() : null,
    }).eq("id", attemptId);
    return json({ ok: true }, 200, setCookies);
  }

  return json({ error: "Aksi tidak dikenal." }, 400, setCookies);
};

// Status akses terbaru (dipanggil setelah latihan selesai untuk membuka sesi berikutnya)
export const GET: APIRoute = async ({ request }) => {
  const { student, setCookies } = await getStudent(request);
  if (!student) return json({ error: "login" }, 401, setCookies);
  return json({ sessions: await sessionAccess(student) }, 200, setCookies);
};
