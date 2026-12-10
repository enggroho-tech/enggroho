-- Tambahan CRM tahap 2: persetujuan ketentuan (tanda tangan elektronik) + waiting list.
-- Jalankan sekali di Supabase > SQL Editor (setelah crm.sql).

create table if not exists practice_agreements (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references practice_students(id) on delete cascade,
  version text not null,
  lang text not null default 'id',
  signed_name text not null,
  promo jsonb not null default '{}',            -- {"testimoni":true,"identitas":false,"pencapaian":true}
  signed_at timestamptz not null default now(),
  ip text,
  user_agent text,
  unique (student_id, version)
);
alter table practice_agreements enable row level security;

-- Waiting list: tahap "antri" + waktu masuk antrean + perkiraan mulai.
alter table crm_contacts drop constraint if exists crm_contacts_stage_check;
alter table crm_contacts add constraint crm_contacts_stage_check
  check (stage in ('lead','konsultasi','antri','aktif','alumni','batal'));
alter table crm_contacts add column if not exists queued_at timestamptz;
alter table crm_contacts add column if not exists est_start date;
