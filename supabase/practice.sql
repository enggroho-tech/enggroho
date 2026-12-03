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
