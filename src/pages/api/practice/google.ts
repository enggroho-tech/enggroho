import type { APIRoute } from "astro";
import { createHash, randomBytes } from "node:crypto";

// Mulai "Continue with Google": arahkan ke Supabase Auth (alur PKCE), verifier disimpan di cookie sementara.
export const GET: APIRoute = async ({ url, redirect }) => {
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const next = url.searchParams.get("next") || "/practice";
  const safeNext = next.startsWith("/practice") ? next : "/practice";
  const cb = `${url.origin}/api/practice/google-callback`;
  const auth = new URL(`${import.meta.env.SUPABASE_URL}/auth/v1/authorize`);
  auth.searchParams.set("provider", "google");
  auth.searchParams.set("redirect_to", cb);
  auth.searchParams.set("code_challenge", challenge);
  auth.searchParams.set("code_challenge_method", "s256");
  auth.searchParams.set("prompt", "select_account");
  const res = redirect(auth.toString(), 302);
  const base = "Path=/api/practice; HttpOnly; Secure; SameSite=Lax; Max-Age=600";
  res.headers.append("Set-Cookie", `pr_pkce=${verifier}; ${base}`);
  res.headers.append("Set-Cookie", `pr_next=${encodeURIComponent(safeNext)}; ${base}`);
  return res;
};
