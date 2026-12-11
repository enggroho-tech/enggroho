# AI Visibility Baseline — enggroho.id

## Fase 0: cek teknis (12 Des 2026)

| Cek | Hasil |
|---|---|
| Teks muncul di HTML awal (tanpa JavaScript)? | **Ya.** Situs pakai Astro SSR di Vercel, bukan SPA React. Nama alumni "Raundoh" muncul 6×, "Agung Setyo Nugroho" 4×, ±166 KB HTML |
| Sama untuk bot AI? (User-Agent GPTBot, ClaudeBot, PerplexityBot) | **Ya**, isi identik dengan browser biasa. Tidak ada cloaking |
| robots.txt | 404 (belum ada) |
| sitemap.xml | 404 (belum ada) |
| llms.txt | 404 (belum ada) |
| JSON-LD schema | 0 (belum ada) |
| canonical | belum ada |
| hreflang | belum ada (toggle ID/EN dilakukan JavaScript di satu URL) |
| H1 | 1 |
| Inkonsistensi tahun | "since 2020" (kode) **dan** "since 2023" (teks CMS) muncul bersamaan; statistik "5+ tahun" |
| "Kata Alumni Alumni" | Tidak ditemukan lagi (sudah beres) |

**Kesimpulan:** Fase 1 bagian "prerender/SSG" **tidak diperlukan**. Konten sudah terbaca oleh crawler AI. Prioritas pindah ke robots/sitemap/canonical, schema, dan halaman spesifik.

## Baseline jawaban AI (15 pertanyaan)
Belum dijalankan. Perlu dijalankan di ChatGPT, Perplexity, dan Gemini, lalu hasilnya dicatat di sini dengan tanggal.

| # | Pertanyaan | ChatGPT | Perplexity | Gemini |
|---|---|---|---|---|
| 1–15 | (lihat daftar di enggroho-ai-seo-plan.md) | | | |
