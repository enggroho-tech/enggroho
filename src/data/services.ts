// Halaman layanan (Fase 3 AI SEO). Satu entri = satu halaman di enggroho.id/<slug>.
// Isi harus jujur dan sama untuk semua pengunjung (manusia dan bot).
export type Service = {
  slug: string;
  title: string; // <title> dan H1
  metaDescription: string;
  kicker: string;
  intro: string;
  forWho: string[];
  problems: string[];
  approach: { title: string; text: string }[];
  testiKeywords: RegExp; // untuk memilih testimoni alumni yang relevan
  faq: { q: string; a: string }[];
  waText: string;
};

export const FORMAT = [
  "100% online, privat 1-on-1",
  "1,5 jam per sesi",
  "Pilihan program: Career Growth package (5 sesi per package) atau program Cycle premium (15 sesi)",
  "Bisa privat 1-on-1 atau berdua (maksimal 2 orang dengan tujuan yang sama)",
  "Evaluasi kemajuan di sesi ke-5, dengan sesi tambahan gratis bila belum ada peningkatan",
  "Akses aplikasi Enggroho Practice: latihan, materi, tugas, dan feedback",
];

export const SERVICES: Service[] = [
  {
    slug: "english-untuk-meeting-presentasi",
    title: "Coaching Bahasa Inggris untuk Meeting & Presentasi Kantor",
    metaDescription:
      "Coaching bahasa Inggris privat 1-on-1 online untuk profesional Indonesia yang ingin percaya diri bicara di meeting, presentasi, dan diskusi dengan rekan atau klien asing.",
    kicker: "Meeting & presentasi",
    intro:
      "Tahu jawabannya, tapi kata-katanya nyangkut saat meeting? Coaching ini melatih Anda bicara di meeting, memimpin presentasi, dan menanggapi pertanyaan dalam bahasa Inggris, memakai materi dari pekerjaan Anda sendiri.",
    forWho: [
      "Karyawan yang rutin meeting dengan atasan, rekan, atau klien dari luar negeri",
      "Profesional yang harus presentasi dalam bahasa Inggris (laporan, pitching, kickoff proyek)",
      "Manajer dan team lead yang memimpin diskusi lintas negara",
      "Dosen dan peneliti yang presentasi di forum atau konferensi internasional",
    ],
    problems: [
      "Diam di meeting karena takut salah atau terlambat merangkai kalimat",
      "Presentasi terdengar hafalan dan kaku",
      "Bingung menjawab pertanyaan spontan atau menyela dengan sopan",
      "Kosakata kerja ada, tapi tidak keluar saat dibutuhkan",
    ],
    approach: [
      { title: "Bahan dari pekerjaan Anda", text: "Kita latihan dengan agenda meeting, slide, atau laporan yang memang Anda pakai, bukan buku teks umum." },
      { title: "Simulasi meeting & presentasi", text: "Anda presentasi, saya berperan sebagai atasan atau klien yang bertanya. Lalu kita bedah: struktur, frasa, pelafalan, dan intonasi." },
      { title: "Frasa siap pakai", text: "Ungkapan untuk membuka diskusi, menyela, setuju/tidak setuju, meminta klarifikasi, dan menutup meeting." },
      { title: "Berpikir langsung dalam bahasa Inggris", text: "Latihan menjawab cepat tanpa menerjemahkan di kepala, supaya respons Anda lebih natural." },
    ],
    testiKeywords: /presentasi|presentation|speaking|speech|audiens|audience|pede|confident|percaya diri/i,
    faq: [
      { q: "Apakah level saya harus sudah bagus?", a: "Tidak. Kita mulai dari tes penempatan dan konsultasi gratis, lalu materi disesuaikan dengan level dan kebutuhan meeting Anda." },
      { q: "Bisa latihan dengan slide presentasi saya sendiri?", a: "Bisa, dan justru disarankan. Kirim slide atau agenda Anda sebelum sesi, kita latih langsung untuk presentasi yang sebenarnya." },
      { q: "Berapa lama sampai terasa hasilnya?", a: "Kemajuan dievaluasi di sesi ke-5. Banyak klien sudah merasa lebih lancar bicara di meeting dalam cycle pertama, tergantung latihan di luar sesi." },
      { q: "Kapan jadwalnya?", a: "Jadwal tetap disepakati bersama. Reschedule atau pembatalan dengan pemberitahuan 24 jam tidak mengurangi jatah sesi." },
    ],
    waText: "Halo Enggroho, saya ingin konsultasi gratis untuk coaching English meeting & presentasi.",
  },
];

export const serviceBySlug = (slug: string) => SERVICES.find((s) => s.slug === slug) || null;
