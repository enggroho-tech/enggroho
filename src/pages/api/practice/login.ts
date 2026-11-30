import type { APIRoute } from "astro";
import { signIn, sessionCookies, clearCookies, json } from "../../../utils/practice";
import { supabase } from "../../../utils/supabase";

export const POST: APIRoute = async ({ request }) => {
  let body: any = {};
  try { body = await request.json(); } catch {}
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!email || !password) return json({ error: "Isi email dan password." }, 400);

  const session = await signIn(email, password);
  if (!session) return json({ error: "Email atau password salah." }, 401);

  const { data: row } = await supabase
    .from("practice_students").select("active").eq("id", session.user.id).maybeSingle();
  if (!row || !row.active) return json({ error: "Akun ini belum aktif. Hubungi Enggroho." }, 403);

  return json({ ok: true }, 200, sessionCookies(session.access_token, session.refresh_token));
};

export const DELETE: APIRoute = async () => json({ ok: true }, 200, clearCookies());
