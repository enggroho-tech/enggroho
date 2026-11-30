// Tes kunci bertahap. Butuh .test-murid.txt (scripts/buat-murid-tes.mjs).
import fs from "node:fs";
const t = Object.fromEntries(fs.readFileSync(new URL("../.test-murid.txt", import.meta.url), "utf8").trim().split("\n").map(l => l.split("=")));
const B = process.argv[2] || "http://localhost:4321";
let jar = {};
const keep = r => (r.headers.getSetCookie?.() || []).forEach(c => { const [kv] = c.split(";"); const i = kv.indexOf("="); jar[kv.slice(0, i)] = kv.slice(i + 1); });
const ck = () => Object.entries(jar).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join("; ");
async function call(path, opt = {}) { const r = await fetch(B + path, { redirect: "manual", ...opt, headers: { "Content-Type": "application/json", cookie: ck() } }); keep(r); return r; }
const st = async p => (await call(p)).status;

await call("/api/practice/login", { method: "POST", body: JSON.stringify({ email: t.email, password: t.password }) });
console.log("s01 (sesi pertama):", await st("/api/practice/bank?id=s01"), "harus 200");
console.log("s02 (terkunci):", await st("/api/practice/bank?id=s02"), "harus 403");
console.log("s02 via link PDF:", await st("/api/practice/bank?id=s02&link=1"), "harus 200");
console.log("s16 cycle 2 via link:", await st("/api/practice/bank?id=s16&link=1"), "harus 403");
console.log("halaman /practice/s02:", await st("/practice/s02"), " /practice/xyz:", await st("/practice/xyz"), "(302 = dialihkan)");

const { bank } = await (await call("/api/practice/bank?id=s01")).json();
const { id } = await (await call("/api/practice/attempt", { method: "POST", body: JSON.stringify({ action: "start", session_id: "s01", total: 15 }) })).json();
for (let i = 0; i < 15; i++) await call("/api/practice/attempt", { method: "POST", body: JSON.stringify({ action: "answer", attempt_id: id, question_id: bank[i].qid, correct: i < 10, answer: "x" }) });
const acc = (await (await call("/api/practice/attempt")).json()).sessions;
console.log("s01 setelah 10/15:", JSON.stringify(acc.find(s => s.id === "s01")));
console.log("s02 sekarang:", acc.find(s => s.id === "s02").status, "/ bank", await st("/api/practice/bank?id=s02"), "harus open/200");
console.log("s03 masih:", acc.find(s => s.id === "s03").status, "harus locked");
