// Buat akun murid TES lokal. Email & password ditulis ke .test-murid.txt (tidak ikut git).
import fs from "node:fs";
import crypto from "node:crypto";
const env = Object.fromEntries(fs.readFileSync(new URL("../.env", import.meta.url), "utf8").split(/\r?\n/)
  .filter(l => l.includes("=")).map(l => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]));
const H = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`, "Content-Type": "application/json" };
const email = "murid.tes@enggroho.test", password = crypto.randomBytes(9).toString("base64url");
let r = await fetch(`${env.SUPABASE_URL}/auth/v1/admin/users`, { method: "POST", headers: H, body: JSON.stringify({ email, password, email_confirm: true }) });
let u = await r.json();
if (!r.ok) throw new Error(JSON.stringify(u));
r = await fetch(`${env.SUPABASE_URL}/rest/v1/practice_students`, { method: "POST", headers: H, body: JSON.stringify({ id: u.id, name: "Murid Tes", email }) });
if (!r.ok) throw new Error(await r.text());
fs.writeFileSync(new URL("../.test-murid.txt", import.meta.url), `email=${email}\npassword=${password}\nid=${u.id}\n`);
console.log("akun tes dibuat:", email);
