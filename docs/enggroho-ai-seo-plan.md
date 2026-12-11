# Enggroho.id — Rencana Overhaul AI Search Visibility

> Hasil riset sesi 11 Des 2026, dikoreksi setelah verifikasi Fase 0 pada 12 Des 2026.
> Prinsip: SEMUA pengunjung (manusia & bot) melihat konten yang sama. JANGAN redirect/serve konten beda ke bot (cloaking dihukum Google).

## Koreksi fakta (hasil cek 12 Des 2026)
- **Stack:** Astro 6 SSR + Supabase, hosting Vercel, DNS di Vercel. Bukan SPA React. HTML awal sudah berisi seluruh teks, juga untuk GPTBot/ClaudeBot/PerplexityBot.
- **Program:** 1 cycle = 5 sesi (bukan 15). Evaluasi di sesi ke-5. Paket 1/2/3/6 cycle.
- **Halaman yang sudah ada:** /, /practice, /privacy, /ketentuan (ID/EN), /ajak/KODE (referral, noindex), /invoice/TOKEN (noindex), /admin (privat).
- **Footer:** kode menulis "since 2020", teks CMS menulis "since 2023". Perlu satu angka dari owner.
- "Kata Alumni Alumni" sudah tidak ada.
- Google Search Console: domain enggroho.id **sudah terverifikasi** (11 Des 2026).

## Pertanyaan untuk owner
- [x] Berdiri 2020 (owner, 12 Des)
- [x] Harga hanya di invoice; info "mulai Rp1.000.000 per cycle" di llms.txt + schema (sama untuk semua pengunjung)
- [x] Semua online, klien Indonesia, 1,5 jam per sesi
- [x] Google Business Profile: belum punya (Fase 5)

## Fase 0 — Verifikasi & baseline
- [x] Cek render HTML dan User-Agent bot AI → lihat docs/ai-visibility-baseline.md
- [ ] Baseline AI visibility: 15 pertanyaan di ChatGPT, Perplexity, Gemini
  1. Kursus bahasa Inggris privat 1-on-1 untuk profesional di Indonesia
  2. Les English online untuk persiapan interview kerja
  3. Coaching bahasa Inggris untuk meeting dan presentasi kantor
  4. Les IELTS privat online Indonesia
  5. Les TOEFL privat untuk tes BUMN
  6. English coach untuk kerja remote / klien luar negeri
  7. Kursus bahasa Inggris untuk dosen / kolaborasi riset
  8. Pelatihan bahasa Inggris korporat untuk karyawan
  9. Siapa Agung Setyo Nugroho Enggroho
  10. Review Enggroho English coaching
  11. Best private English coaching for Indonesian professionals
  12. Les bahasa Inggris untuk pemula dewasa yang malu ngomong
  13. Kursus English untuk persiapan kerja di Australia
  14. English speaking coach Semarang / Jawa Tengah (sesuaikan lokasi)
  15. Les bahasa Inggris online garansi hasil

## Fase 1 — Fondasi teknis
- [x] ~~Prerender / SSG~~ (tidak perlu: Astro SSR sudah merender teks)
- [ ] Konten Supabase sudah dirender server-side; cukup pastikan cache wajar
- [x] robots.txt: allow all + eksplisit GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, PerplexityBot, Google-Extended, Bingbot; Sitemap; Disallow /practice, /admin, /api, /invoice, /ajak
- [x] sitemap.xml halaman publik
- [x] canonical tiap halaman
- [x] Perbaiki inkonsistensi tahun (2020)

## Fase 2 — Structured data (JSON-LD)
- [x] EducationalOrganization (nama, logo, url, sameAs IG/LinkedIn, contactPoint WA, areaServed)
- [x] Person: Agung Setyo Nugroho (jobTitle, alumniOf UNNES, knowsAbout, hasCredential interpreter)
- [x] Course per program (3)
- [x] FAQPage dari FAQ yang ada (6, dari CMS)
- [ ] Review (testimoni nyata saja; tanpa aggregateRating karangan)
- [ ] Validasi di validator.schema.org & Google Rich Results Test

## Fase 3 — Halaman spesifik
Tiap halaman: untuk siapa, masalah, cara kami menangani, format & durasi, alumni relevan, CTA WA/Calendly, FAQ khusus.
- [ ] /english-untuk-meeting-presentasi
- [ ] /persiapan-interview-kerja
- [ ] /ielts-toefl-privat (termasuk BUMN)
- [ ] /english-untuk-kerja-remote-luar-negeri
- [ ] /english-untuk-dosen-akademisi
- [ ] /pelatihan-korporat
- [ ] /tentang-mentor
- [ ] /alumni
- [ ] /biaya-dan-paket (jika owner setuju)
- [ ] Versi EN di URL sendiri + hreflang (toggle bahasa sekarang JavaScript di satu URL)

## Fase 4 — Untuk agent AI
- [x] /llms.txt (llms-full.txt belum)
- [x] Info booking tertulis di llms.txt (di halaman utama masih tombol)

## Fase 5 — Off-site & konsistensi
- [ ] Google Business Profile
- [ ] Samakan deskripsi, tahun berdiri, kontak di IG, LinkedIn, GBP, situs
- [ ] Minta alumni review di Google / rekomendasi LinkedIn
- [ ] Disebut di pihak ketiga (artikel, podcast, direktori kursus)

## Fase 6 — Ukur ulang
- [ ] 4–6 minggu setelah deploy, ulangi 15 pertanyaan yang sama; bandingkan dengan baseline
- [ ] Cek log Vercel untuk kunjungan GPTBot/ClaudeBot/PerplexityBot
- Catatan jujur: perubahan tidak menjamin disebut AI; hasil bisa lambat dan naik-turun.
