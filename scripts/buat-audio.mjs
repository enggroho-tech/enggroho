// Buat file MP3 untuk semua soal listening (suara neural via edge-tts), simpan di public/practice/audio/<id>.mp3
// dan catat nama file di extra.audio_file. Jalankan: node scripts/buat-audio.mjs
import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync, mkdirSync, writeFileSync, unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

for (const l of readFileSync(".env", "utf8").split(/\r?\n/)) {
  const m = l.match(/^(\w+)="?(.*?)"?$/);
  if (m) process.env[m[1]] = m[2];
}
const s = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
const VOICE = { "en-US": "en-US-AriaNeural", "en-GB": "en-GB-RyanNeural" };
const dir = "public/practice/audio";
mkdirSync(dir, { recursive: true });

const { data, error } = await s.from("practice_questions").select("id,extra").not("extra->>audio", "is", null);
if (error) throw error;
for (const r of data) {
  const file = `${r.id}.mp3`;
  const out = join(dir, file);
  if (!existsSync(out)) {
    const txt = join(tmpdir(), `eg-${r.id}.txt`);
    writeFileSync(txt, r.extra.audio);
    execFileSync("python", ["-m", "edge_tts", "--voice", VOICE[r.extra.voice] || VOICE["en-US"], "--rate=-8%", "-f", txt, "--write-media", out]);
    unlinkSync(txt);
  }
  if (r.extra.audio_file !== file) {
    await s.from("practice_questions").update({ extra: { ...r.extra, audio_file: file } }).eq("id", r.id);
  }
  console.log("ok", r.id);
}
console.log("selesai", data.length);
