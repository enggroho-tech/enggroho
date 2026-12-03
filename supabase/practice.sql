-- Enggroho Practice: soal, murid, nilai. Diakses hanya dari server (service role); RLS aktif tanpa policy.
create table if not exists practice_sessions (
  id text primary key,
  num text not null,
  cycle int not null,
  cycle_name text not null,
  title text not null,
  ord int not null default 0 -- urutan tampil
);

create table if not exists practice_questions (
  id bigserial primary key,
  session_id text not null references practice_sessions(id) on delete cascade,
  idx int not null,
  t text not null,
  q text not null,
  o jsonb,
  a jsonb,
  x text,
  note text,
  extra jsonb, -- acc (jawaban isian), p (potongan build), w, audio, voice
  unique (session_id, idx)
);

create table if not exists practice_students (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  active boolean not null default true,
  cycles int[] not null default '{1}', -- cycle yang boleh diakses
  unlock_all boolean not null default false, -- akses khusus dari tim Enggroho
  created_at timestamptz not null default now()
);

create table if not exists practice_attempts (
  id bigserial primary key,
  student_id uuid not null references practice_students(id) on delete cascade,
  session_id text not null references practice_sessions(id),
  score int not null default 0,
  total int not null default 0,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create table if not exists practice_answers (
  id bigserial primary key,
  attempt_id bigint not null references practice_attempts(id) on delete cascade,
  question_id bigint not null references practice_questions(id),
  correct boolean not null,
  answer jsonb,
  created_at timestamptz not null default now()
);

create index if not exists practice_attempts_student on practice_attempts(student_id);
create index if not exists practice_answers_question on practice_answers(question_id);

alter table practice_sessions enable row level security;
alter table practice_questions enable row level security;
alter table practice_students enable row level security;
alter table practice_attempts enable row level security;
alter table practice_answers enable row level security;

-- Dashboard murid (2026-12-04): jadwal (Google Doc), materi & tugas, tanda tugas selesai, feedback guru.
alter table practice_students add column if not exists schedule_url text;

create table if not exists practice_items (
  id bigserial primary key,
  kind text not null check (kind in ('materi','tugas')),
  title text not null,
  url text,
  body text,
  cycle int, -- null = semua cycle
  student_id uuid references practice_students(id) on delete cascade, -- null = semua murid
  due date,
  created_at timestamptz not null default now()
);

create table if not exists practice_task_done (
  student_id uuid not null references practice_students(id) on delete cascade,
  item_id bigint not null references practice_items(id) on delete cascade,
  done_at timestamptz not null default now(),
  primary key (student_id, item_id)
);

create table if not exists practice_feedback (
  id bigserial primary key,
  student_id uuid not null references practice_students(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

alter table practice_items enable row level security;
alter table practice_task_done enable row level security;
alter table practice_feedback enable row level security;
-- Alur murid baru (2026-12-04): nomor WA, centang tiap langkah, template pesan yang bisa diedit.
alter table practice_students add column if not exists wa text;
alter table practice_students add column if not exists onboarding jsonb not null default '{}';

create table if not exists practice_templates (
  key text primary key,
  title text not null,
  body text not null,
  ord int not null default 0,
  updated_at timestamptz not null default now()
);
alter table practice_templates enable row level security;

insert into practice_templates (key, title, body, ord) values
('bayar', 'Konfirmasi pembayaran', 'Halo {nama}, terima kasih! Pembayaran untuk Cycle {cycle} Enggroho Private English Course sudah kami terima. Akun belajar kamu sedang kami siapkan, ditunggu ya. 🙏', 1),
('sambutan', 'Selamat datang + akun', 'Halo {nama}! 👋 Selamat bergabung di Enggroho Private English Course.

Akun latihan kamu sudah aktif:
🔗 {link}
📧 Email: {email}
🔑 Password: {password}

Kamu juga bisa klik "Continue with Google" kalau email di atas adalah Gmail kamu.
Di sana ada latihan soal, materi, tugas, jadwal, dan feedback dari guru. Sampai ketemu di kelas! 🚀', 2),
('jadwal', 'Jadwal kelas', 'Halo {nama}, ini jadwal kelas kamu untuk Cycle {cycle}:
📅 {jadwal}

Jadwal ini juga bisa dibuka kapan saja dari menu "My schedule" di {link}. Kalau ada yang perlu diubah, kabari kami ya.', 3),
('kelas1', 'Pengingat kelas pertama', 'Halo {nama}, pengingat ya: kelas pertama kamu sebentar lagi. Siapkan mic/headset dan tempat yang tenang. Sebelum kelas, coba kerjakan Session 1 di {link} (15 soal, sekitar 10 menit). See you! 😊', 4),
('feedback1', 'Feedback kelas pertama', 'Halo {nama}, terima kasih untuk kelas pertamanya! Feedback dari guru sudah ada di menu "Feedback" di {link}. Jangan lupa lanjut latihan, sesi berikutnya terbuka setelah skor kamu minimal 60%. 💪', 5),
('cycle', 'Daftar cycle berikutnya', 'Halo {nama}, Cycle {cycle} kamu hampir selesai. 🎉 Progress kamu bisa dilihat di {link}.
Pendaftaran cycle berikutnya sudah dibuka. Mau lanjut? Balas pesan ini dan kami kirimkan detailnya.', 6)
on conflict (key) do nothing;

-- Template tugas per pertemuan (2026-12-04)
create table if not exists practice_task_templates (
  id bigserial primary key,
  cycle int not null default 1,
  meeting int not null,
  title text not null,
  url text,
  body text,
  ord int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists practice_task_templates_cm on practice_task_templates(cycle, meeting);
alter table practice_task_templates enable row level security;
alter table practice_items add column if not exists meeting int;
