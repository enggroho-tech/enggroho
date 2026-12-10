import type { APIRoute } from "astro";
import { getStudent, json, crmContactOf } from "../../../utils/practice";
import { supabase } from "../../../utils/supabase";

// Murid memilih jenis hadiah referral.
export const POST: APIRoute = async ({ request }) => {
  const { student, setCookies } = await getStudent(request);
  if (!student) return json({ error: "Please log in again." }, 401, setCookies);
  let b: any = {};
  try { b = await request.json(); } catch {}
  if (!["sesi", "diskon", "komisi"].includes(b.reward_pref)) return json({ error: "Unknown reward." }, 400, setCookies);
  const me = await crmContactOf(student);
  if (!me) return json({ error: "Could not save." }, 500, setCookies);
  const { error } = await supabase.from("crm_contacts").update({ reward_pref: b.reward_pref, updated_at: new Date().toISOString() }).eq("id", me.id);
  return error ? json({ error: "Could not save." }, 500, setCookies) : json({ ok: true }, 200, setCookies);
};
