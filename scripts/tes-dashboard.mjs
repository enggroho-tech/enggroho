// Tes dashboard murid end-to-end: node scripts/tes-dashboard.mjs [baseURL]
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
for (const l of readFileSync(".env","utf8").split(/\r?\n/)){const m=l.match(/^(\w+)="?(.*?)"?$/);if(m)process.env[m[1]]=m[2];}
const base = process.argv[2] || "http://localhost:4321";
const s = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const email = `dash.${Date.now()}@enggroho.test`, password = randomBytes(12).toString("hex");
const { data: u } = await s.auth.admin.createUser({ email, password, email_confirm: true });
const id = u.user.id; let ok = true;
const check = (c, m) => { console.log(c ? "OK  " : "GAGAL", m); if (!c) ok = false; };
try {
  await s.from("practice_students").insert({ id, name: "Tes Dashboard", email, cycles: [1], schedule_url: "https://docs.google.com/document/d/tes" });
  const { data: it } = await s.from("practice_items").insert([
    { kind: "materi", title: "Materi Tes Umum", url: "https://example.com/m" },
    { kind: "tugas", title: "Tugas Tes Pribadi", student_id: id, due: "2026-12-31" },
    { kind: "materi", title: "Materi Cycle Tiga", cycle: 3 },
  ]).select("id,title");
  await s.from("practice_feedback").insert({ student_id: id, body: "Feedback tes: good progress" });
  const lr = await fetch(base + "/api/practice/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
  const cookie = lr.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  check(lr.ok, "login");
  const html = await (await fetch(base + "/practice", { headers: { cookie } })).text();
  check(html.includes('data-panel="home"'), "panel Home tampil");
  check(html.includes("Materi Tes Umum"), "materi umum tampil");
  check(html.includes("Tugas Tes Pribadi"), "tugas pribadi tampil");
  check(!html.includes("Materi Cycle Tiga"), "materi cycle 3 tersembunyi (murid cycle 1)");
  check(html.includes("Feedback tes: good progress"), "feedback tampil");
  check(html.includes("docs.google.com/document/d/tes"), "link jadwal tampil");
  console.log("badge:", (html.match(/badge[^<]*<[^<]*/)||[])[0]); check(/class="badge"[^>]*>1</.test(html), "badge 1 tugas terbuka");
  const task = it.find((x) => x.title === "Tugas Tes Pribadi");
  const tr = await fetch(base + "/api/practice/task", { method: "POST", headers: { "Content-Type": "application/json", cookie }, body: JSON.stringify({ id: task.id, done: true }) });
  check(tr.ok, "centang tugas");
  const { data: d } = await s.from("practice_task_done").select("item_id").eq("student_id", id);
  check(d.length === 1, "tugas tercatat selesai");
  const other = it.find((x) => x.title === "Materi Tes Umum");
  const bad = await fetch(base + "/api/practice/task", { method: "POST", headers: { "Content-Type": "application/json", cookie }, body: JSON.stringify({ id: other.id, done: true }) });
  check(bad.status === 404, "materi tidak bisa dicentang sebagai tugas");
  const noauth = await fetch(base + "/api/practice/admin");
  check(noauth.status === 401, "API admin menolak tanpa login CMS");
  await s.from("practice_items").delete().in("id", it.map((x) => x.id));
} finally {
  await s.auth.admin.deleteUser(id);
}
console.log(ok ? "SEMUA LULUS" : "ADA YANG GAGAL");
