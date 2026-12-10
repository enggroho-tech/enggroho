// Syarat & Ketentuan Klien Enggroho (dua bahasa). Naikkan VERSION setiap isi berubah:
// murid akan diminta menyetujui ulang di Enggroho Practice.
export const TERMS_VERSION = "1.0";
export const TERMS_DATE = "2026-12-10";

export type TermsLang = "id" | "en";
type Section = { title: string; items: string[] };

export const TERMS: Record<TermsLang, { title: string; intro: string; sections: Section[]; promoTitle: string; promoIntro: string; promo: Record<"testimoni" | "identitas" | "pencapaian", string>; promoNote: string }> = {
  id: {
    title: "Syarat & Ketentuan Klien Enggroho",
    intro:
      'Dengan menyetujui dokumen ini secara elektronik di Enggroho Practice, Anda ("Klien") menyatakan telah membaca, memahami, dan menyetujui ketentuan berikut dengan Enggroho Private English ("Enggroho").',
    sections: [
      { title: "1. Layanan", items: [
        "Enggroho menyediakan coaching bahasa Inggris privat 1-on-1 secara online, beserta akses ke aplikasi Enggroho Practice (materi, latihan, tugas, dan feedback).",
        "Layanan dijual per cycle. Jumlah sesi dan isi tiap cycle tertulis di invoice.",
        "Kurikulum disesuaikan dengan tujuan dan level Klien berdasarkan konsultasi awal dan tes penempatan.",
      ] },
      { title: "2. Pembayaran", items: [
        "Pembayaran dilakukan penuh sesuai invoice, paling lambat pada tanggal jatuh tempo.",
        "Jadwal sesi pertama ditetapkan setelah pembayaran dikonfirmasi.",
        "Harga yang sudah dibayar berlaku untuk cycle tersebut. Harga cycle berikutnya mengikuti harga yang berlaku saat perpanjangan.",
        "Pembayaran yang sudah dikonfirmasi tidak dapat dikembalikan, kecuali Enggroho membatalkan layanan. Dalam hal itu, sesi yang belum terlaksana dikembalikan secara proporsional.",
      ] },
      { title: "3. Jadwal, Reschedule, dan Pembatalan", items: [
        "Setiap Klien mendapat jadwal sesi tetap yang disepakati bersama.",
        "Reschedule atau pembatalan sesi diajukan paling lambat 24 jam sebelum sesi, dan tidak mengurangi jatah sesi. Sesi dijadwalkan ulang ke slot berikutnya yang tersedia, sehingga jumlah sesi Klien tetap utuh.",
        "Ketidakhadiran tanpa kabar sampai sesi dimulai dianggap sebagai sesi yang terpakai.",
        "Jika Enggroho berhalangan, sesi dijadwalkan ulang tanpa biaya.",
        "Jika kuota sedang penuh, Klien baru masuk daftar tunggu sesuai urutan. Pembayaran penuh baru diminta saat slot tersedia.",
      ] },
      { title: "4. Hak Kekayaan Intelektual", items: [
        "Seluruh materi Enggroho, termasuk modul, slide, lembar kerja, soal latihan, rekaman, video, template, metode, dan isi aplikasi Enggroho Practice, adalah milik Enggroho dan dilindungi hukum hak cipta.",
        "Klien mendapat hak pakai pribadi yang tidak dapat dialihkan, hanya untuk belajar selama dan setelah masa layanan.",
        "Klien dilarang menjual, menyewakan, atau memperdagangkan materi Enggroho; menyebarkan atau mengunggahnya ke pihak lain, grup, media sosial, atau platform kursus; memakainya untuk mengajar atau membuat produk/kursus lain; serta membagikan akun Enggroho Practice kepada orang lain.",
        "Hasil kerja Klien sendiri (jawaban tugas, CV, profil LinkedIn, tulisan pribadi) tetap milik Klien.",
        "Pelanggaran atas poin 4.3 dapat mengakibatkan penghentian layanan tanpa pengembalian dana, dan Enggroho berhak menempuh upaya hukum.",
      ] },
      { title: "5. Rekaman Sesi", items: [
        "Klien tidak boleh merekam sesi (audio/video) tanpa izin tertulis dari Enggroho.",
        "Enggroho hanya merekam sesi dengan persetujuan Klien, untuk keperluan evaluasi belajar. Rekaman tidak dipublikasikan tanpa izin terpisah.",
      ] },
      { title: "6. Data Pribadi", items: [
        "Enggroho mengumpulkan nama, email, nomor WhatsApp, profesi, dan hasil belajar Klien hanya untuk menjalankan layanan, penagihan, dan komunikasi terkait belajar.",
        "Data tidak dijual atau dibagikan kepada pihak lain, kecuali penyedia layanan teknis yang membantu operasional, sesuai Undang-Undang Pelindungan Data Pribadi.",
        "Klien dapat meminta untuk melihat, memperbaiki, atau menghapus datanya kapan saja melalui enggroho@gmail.com. Lihat juga www.enggroho.id/privacy.",
      ] },
      { title: "7. Program Referral", items: [
        "Setiap Klien mendapat kode referral pribadi. Teman yang diajak (Klien baru) mendapat potongan sesuai program yang berlaku.",
        "Hadiah untuk pengajak diberikan setelah teman lunas dan mengikuti minimal 2 sesi. Pengajak memilih jenis hadiah: sesi gratis, diskon cycle berikutnya, atau komisi.",
        "Teman harus orang baru yang belum pernah berkonsultasi dengan Enggroho. Tidak ada batas jumlah teman yang dapat diajak.",
        "Teman yang bergabung saat kuota penuh masuk daftar tunggu sesuai urutan, dan potongan referralnya tetap berlaku saat slotnya tersedia.",
        "Hadiah sesi gratis dijadwalkan sesuai slot yang tersedia, berlaku 3 bulan sejak diberikan, dan tidak dapat dipindahtangankan. Komisi dicairkan melalui menu Withdraw setelah memenuhi syarat. Hadiah tidak dapat digabung dengan promo lain.",
        "Perubahan program referral diberitahukan lebih dulu. Hadiah yang sudah tercatat tetap diberikan.",
      ] },
      { title: "8. Etika dan Komunikasi", items: [
        "Kedua pihak saling menghormati dan berkomunikasi secara profesional.",
        "Pertanyaan di luar sesi melalui WhatsApp dibalas paling lambat 1×24 jam pada hari kerja.",
        "Enggroho berhak menghentikan layanan jika Klien melakukan pelecehan, ancaman, atau perilaku tidak pantas. Sesi yang belum terlaksana dikembalikan secara proporsional.",
      ] },
      { title: "9. Garansi Kemajuan", items: [
        "Kemajuan Klien diukur dengan membandingkan tes awal dan evaluasi di sesi ke-5. Jika belum ada peningkatan yang terlihat, sementara Klien hadir dan mengerjakan tugas sesuai arahan, Enggroho memberikan sesi tambahan tanpa biaya hingga kemajuan tercapai.",
      ] },
      { title: "10. Lain-lain", items: [
        "Enggroho dapat memperbarui ketentuan ini. Perubahan berlaku untuk cycle berikutnya dan Klien akan diminta menyetujui versi terbaru.",
        "Persetujuan elektronik (centang, nama lengkap, dan waktu persetujuan yang tercatat di sistem) berlaku sebagai tanda tangan elektronik sesuai Undang-Undang Informasi dan Transaksi Elektronik.",
        "Ketentuan ini tunduk pada hukum Republik Indonesia. Perselisihan diselesaikan secara musyawarah terlebih dahulu.",
      ] },
    ],
    promoTitle: "Izin promosi (opsional)",
    promoIntro: "Anda boleh memilih untuk mengizinkan Enggroho memakai hal berikut di website, media sosial, dan materi pemasaran:",
    promo: {
      testimoni: "Testimoni atau ulasan saya",
      identitas: "Nama, foto, profesi, dan/atau kota saya",
      pencapaian: "Cuplikan hasil belajar atau pencapaian saya",
    },
    promoNote: "Pilihan ini tidak memengaruhi layanan yang Anda terima, dan dapat ditarik kapan saja melalui email.",
  },
  en: {
    title: "Enggroho Client Terms & Conditions",
    intro:
      'By accepting this document electronically in Enggroho Practice, you ("Client") confirm that you have read, understood, and agree to the following terms with Enggroho Private English ("Enggroho").',
    sections: [
      { title: "1. Services", items: [
        "Enggroho provides private 1-on-1 online English coaching, together with access to the Enggroho Practice app (materials, practice, assignments, and feedback).",
        "Services are sold per cycle. The number of sessions and contents of each cycle are stated on the invoice.",
        "The curriculum is tailored to the Client's goals and level, based on the initial consultation and placement test.",
      ] },
      { title: "2. Payment", items: [
        "Payment is made in full according to the invoice, no later than the due date.",
        "The first session is scheduled once payment is confirmed.",
        "The price paid applies to that cycle. The next cycle follows the price in effect at renewal.",
        "Confirmed payments are non-refundable, unless Enggroho cancels the service. In that case, sessions not yet delivered are refunded proportionally.",
      ] },
      { title: "3. Scheduling, Rescheduling, and Cancellation", items: [
        "Each Client gets a fixed session schedule agreed by both parties.",
        "Rescheduling or cancelling a session must be requested at least 24 hours in advance and does not reduce the Client's session quota. The session is moved to the next available slot, so the Client's number of sessions stays intact.",
        "Not showing up without notice by the time the session starts counts as a used session.",
        "If Enggroho cannot attend, the session is rescheduled at no cost.",
        "If capacity is full, new Clients join a waiting list in order. Full payment is only requested once a slot is available.",
      ] },
      { title: "4. Intellectual Property", items: [
        "All Enggroho materials, including modules, slides, worksheets, practice questions, recordings, videos, templates, methods, and the contents of the Enggroho Practice app, belong to Enggroho and are protected by copyright law.",
        "The Client receives a personal, non-transferable right to use them for learning, during and after the service period.",
        "The Client may not sell, rent, or trade Enggroho materials; share or upload them to others, groups, social media, or course platforms; use them to teach or create other products/courses; or share their Enggroho Practice account with anyone else.",
        "The Client's own work (assignment answers, CV, LinkedIn profile, personal writing) remains the Client's property.",
        "Breaching point 4.3 may result in termination of service without refund, and Enggroho reserves the right to take legal action.",
      ] },
      { title: "5. Session Recordings", items: [
        "The Client may not record sessions (audio/video) without Enggroho's written permission.",
        "Enggroho only records sessions with the Client's consent, for learning evaluation. Recordings are never published without separate permission.",
      ] },
      { title: "6. Personal Data", items: [
        "Enggroho collects the Client's name, email, WhatsApp number, profession, and learning results only to deliver the service, invoicing, and learning-related communication.",
        "Data is never sold or shared with third parties, except technical service providers that support operations, in line with Indonesia's Personal Data Protection Law.",
        "The Client may ask to view, correct, or delete their data at any time via enggroho@gmail.com. See also www.enggroho.id/privacy.",
      ] },
      { title: "7. Referral Program", items: [
        "Every Client gets a personal referral code. Friends who join (new Clients) receive a discount under the current program.",
        "The referrer's reward is given after the friend has paid and attended at least 2 sessions. The referrer chooses the reward: a free session, a discount on the next cycle, or a commission.",
        "The friend must be new and must not have consulted with Enggroho before. There is no limit on how many friends can be referred.",
        "Friends who join while capacity is full go on the waiting list in order, and their referral discount still applies once their slot opens.",
        "Free-session rewards are scheduled based on available slots, are valid for 3 months from when they are granted, and are non-transferable. Commissions are paid out through the Withdraw menu once eligible. Rewards cannot be combined with other promotions.",
        "Changes to the referral program are announced in advance. Rewards already recorded will still be given.",
      ] },
      { title: "8. Conduct and Communication", items: [
        "Both parties treat each other with respect and communicate professionally.",
        "Questions outside sessions via WhatsApp are answered within 1 business day.",
        "Enggroho may terminate the service if the Client engages in harassment, threats, or inappropriate behavior. Sessions not yet delivered are refunded proportionally.",
      ] },
      { title: "9. Progress Guarantee", items: [
        "Progress is measured by comparing the placement test with a progress check at session 5. If there is no visible improvement while the Client attends and completes assignments as instructed, Enggroho adds sessions at no extra cost until progress is reached.",
      ] },
      { title: "10. Other Terms", items: [
        "Enggroho may update these terms. Changes apply from the next cycle, and the Client will be asked to accept the latest version.",
        "Electronic acceptance (checkbox, full name, and the time of acceptance recorded in the system) serves as an electronic signature under Indonesia's Electronic Information and Transactions Law.",
        "These terms are governed by the laws of the Republic of Indonesia. Disputes are resolved by mutual discussion first.",
      ] },
    ],
    promoTitle: "Marketing permission (optional)",
    promoIntro: "You may choose to allow Enggroho to use the following on its website, social media, and marketing materials:",
    promo: {
      testimoni: "My testimonial or review",
      identitas: "My name, photo, profession, and/or city",
      pencapaian: "Highlights of my learning results or achievements",
    },
    promoNote: "This choice does not affect the service you receive, and you can withdraw it at any time via email.",
  },
};
