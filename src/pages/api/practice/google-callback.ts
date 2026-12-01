import type { APIRoute } from "astro";
import { cookieMap, sessionCookies } from "../../../utils/practice";
import { supabase } from "../../../utils/supabase";

// Kembali dari Google: tukar kode jadi sesi, lalu cek email terdaftar sebagai murid Enggroho.
export const GET: APIRoute = async ({ request, url }) => {
  const c = cookieMap(request);
  const next = c.pr_next && c.pr_next.startsWith("/practice") ? c.pr_next : "/practice";
  const clear = ["pr_pkce", "pr_next"].map((k) => `${k}=; Path=/api/practice; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
  const go = (to: string, cookies: string[] = []) => {
    const h = new Headers({ Location: to });
    [...clear, ...cookies].forEach((v) => h.append("Set-Cookie", v));
    return new Response(null, { status: 302, headers: h });
  };

  const code = url.searchParams.get("code");
  if (!code || !c.pr_pkce) return go("/practice?err=google");

  const r = await fetch(`${import.meta.env.SUPABASE_URL}/auth/v1/token?grant_type=pkce`, {
    method: "POST",
    headers: { apikey: import.meta.env.SUPABASE_SERVICE_ROLE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ auth_code: code, code_verifier: c.pr_pkce }),
  });
  const s = await r.json().catch(() => null);
  if (!r.ok || !s?.access_token) return go("/practice?err=google");

  const userId: string = s.user?.id;
  const { data: row } = await supabase.from("practice_students").select("id,active").eq("id", userId).maybeSingle();
  if (!row) {
    // email belum didaftarkan Enggroho: hapus akun yang baru dibuat Google (bila tidak dipakai murid lain)
    const { data: byEmail } = await supabase.from("practice_students").select("id").eq("email", String(s.user?.email || "").toLowerCase()).maybeSingle();
    if (!byEmail) await supabase.auth.admin.deleteUser(userId).catch(() => {});
    return go("/practice?err=notreg");
  }
  if (!row.active) return go("/practice?err=inactive");
  return go(next, sessionCookies(s.access_token, s.refresh_token));
};
