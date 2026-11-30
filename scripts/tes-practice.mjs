// Tes alur murid di server lokal: login -> halaman -> bank -> mulai -> jawab -> riwayat.
import fs from "node:fs";
const t = Object.fromEntries(fs.readFileSync(new URL("../.test-murid.txt", import.meta.url), "utf8").trim().split("\n").map(l => l.split("=")));
const B = process.argv[2] || "http://localhost:4321";
let jar = {};
const keep = r => (r.headers.getSetCookie?.() || []).forEach(c => { const [kv] = c.split(";"); const i = kv.indexOf("="); jar[kv.slice(0, i)] = kv.slice(i + 1); });
const ck = () => Object.entries(jar).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join("; ");
async function call(path, opt = {}) { const r = await fetch(B + path, { ...opt, headers: { "Content-Type": "application/json", cookie: ck(), ...(opt.headers || {}) } }); keep(r); return r; }

let r = await call("/practice"); console.log("halaman tanpa login:", r.status, (await r.text()).includes('id="login"') ? "form login tampil" : "??");
r = await call("/api/practice/bank?id=s01"); console.log("bank tanpa login:", r.status);
r = await call("/api/practice/login", { method: "POST", body: JSON.stringify({ email: t.email, password: "salah123" }) }); console.log("password salah:", r.status);
r = await call("/api/practice/login", { method: "POST", body: JSON.stringify({ email: t.email, password: t.password }) }); console.log("login:", r.status, Object.keys(jar));
r = await call("/practice"); const html = await r.text(); console.log("halaman login:", r.status, html.includes("Hi, Murid Tes") ? "nama tampil" : "??");
r = await call("/api/practice/bank?id=s01"); const { bank } = await r.json(); console.log("bank s01:", bank.length, "soal; jenis", [...new Set(bank.map(q => q.t))].join(","));
r = await call("/api/practice/attempt", { method: "POST", body: JSON.stringify({ action: "start", session_id: "s01", total: 2 }) }); const { id } = await r.json(); console.log("mulai attempt:", id);
for (const [q, ok] of [[bank[0], true], [bank[1], false], [bank[1], true]]) {
  r = await call("/api/practice/attempt", { method: "POST", body: JSON.stringify({ action: "answer", attempt_id: id, question_id: q.qid, correct: ok, answer: "x" }) }); console.log("jawab:", r.status, JSON.stringify(await r.json()));
}
r = await call("/api/practice/attempt"); console.log("riwayat:", JSON.stringify((await r.json()).attempts[0]));
r = await call("/api/practice/admin"); console.log("admin tanpa cms login:", r.status);
r = await call("/api/practice/login", { method: "DELETE" }); r = await call("/practice"); console.log("setelah logout:", (await r.text()).includes('id="login"') ? "form login lagi" : "??");
