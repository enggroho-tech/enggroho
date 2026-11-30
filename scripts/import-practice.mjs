// Impor soal dari HTML artifact "Enggroho Practice" ke Supabase.
// Pakai: node scripts/import-practice.mjs <path-ke-html>
import fs from "node:fs";
import vm from "node:vm";

const env = Object.fromEntries(
  fs.readFileSync(new URL("../.env", import.meta.url), "utf8")
    .split(/\r?\n/).filter(l => l.includes("=") && !l.startsWith("#"))
    .map(l => { const i = l.indexOf("="); return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")]; })
);
const URL_ = env.SUPABASE_URL, KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const html = fs.readFileSync(process.argv[2], "utf8");
const start = html.indexOf("const BANKS = [");
if (start < 0) throw new Error("BANKS tidak ditemukan");
// cari akhir array dengan menghitung kurung (abaikan isi string)
let i = html.indexOf("[", start), depth = 0, q = null;
for (; i < html.length; i++) {
  const c = html[i];
  if (q) { if (c === "\\") i++; else if (c === q) q = null; continue; }
  if (c === '"' || c === "'" || c === "`") q = c;
  else if (c === "[") depth++;
  else if (c === "]" && --depth === 0) break;
}
const BANKS = vm.runInNewContext("(" + html.slice(html.indexOf("[", start), i + 1) + ")");

const sessions = BANKS.map((b, ord) => ({ ord, id: b.id, num: b.num, cycle: b.cycle, cycle_name: b.cycleName, title: b.title }));
const questions = BANKS.flatMap(b => b.bank.map((x, idx) => ({
  session_id: b.id, idx, t: x.t, q: x.q, o: x.o ?? null, a: x.a ?? null, x: x.x ?? null, note: x.id ?? null,
  extra: (({ acc, p, w, audio, voice }) => { const e = { acc, p, w, audio, voice }; Object.keys(e).forEach(k => e[k] === undefined && delete e[k]); return Object.keys(e).length ? e : null; })(x),
})));

async function upsert(table, rows, conflict) {
  for (let s = 0; s < rows.length; s += 500) {
    const r = await fetch(`${URL_}/rest/v1/${table}?on_conflict=${conflict}`, {
      method: "POST",
      headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(rows.slice(s, s + 500)),
    });
    if (!r.ok) throw new Error(`${table}: ${r.status} ${await r.text()}`);
  }
  console.log(`${table}: ${rows.length} baris`);
}
await upsert("practice_sessions", sessions, "id");
await upsert("practice_questions", questions, "session_id,idx");
const keys = new Set(BANKS.flatMap(b => b.bank.flatMap(Object.keys)));
console.log("field soal:", [...keys].join(","));
