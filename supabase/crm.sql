-- CRM Enggroho: kontak (calon & murid), invoice, dan hadiah referral.
-- Jalankan sekali di Supabase > SQL Editor.

create table if not exists crm_contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  phone text,
  profession text,
  company text,
  source text,                                   -- instagram, referral, web, dll
  stage text not null default 'lead'             -- lead | konsultasi | aktif | alumni | batal
    check (stage in ('lead','konsultasi','aktif','alumni','batal')),
  referral_code text unique,                     -- kode milik kontak ini untuk mengajak teman
  referred_by uuid references crm_contacts(id) on delete set null,
  reward_pref text not null default 'sesi'       -- hadiah yang dipilih kalau dia mengajak teman
    check (reward_pref in ('sesi','diskon','komisi')),
  next_follow_up date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists crm_invoices (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,                   -- format YYMMDDNNN
  token uuid not null unique default gen_random_uuid(), -- untuk link invoice publik
  contact_id uuid not null references crm_contacts(id) on delete restrict,
  items jsonb not null default '[]',             -- [{desc, detail, amount}] amount negatif = potongan
  total bigint not null,
  status text not null default 'draft'
    check (status in ('draft','terkirim','lunas','batal')),
  issued_at date not null default current_date,
  due_at date not null,
  paid_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists crm_referral_rewards (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references crm_contacts(id) on delete cascade,
  referred_id uuid not null references crm_contacts(id) on delete cascade,
  invoice_id uuid references crm_invoices(id) on delete set null,
  kind text not null check (kind in ('sesi','diskon','komisi')),
  value bigint not null,                         -- sesi: jumlah sesi; diskon/komisi: rupiah
  status text not null default 'tertunda' check (status in ('tertunda','diberikan')),
  given_at timestamptz,
  created_at timestamptz not null default now(),
  unique (referrer_id, referred_id)
);

create index if not exists crm_invoices_contact on crm_invoices(contact_id);
create index if not exists crm_contacts_stage on crm_contacts(stage);

-- Hanya server (service role) yang boleh baca/tulis: RLS aktif tanpa policy publik.
alter table crm_contacts enable row level security;
alter table crm_invoices enable row level security;
alter table crm_referral_rewards enable row level security;
