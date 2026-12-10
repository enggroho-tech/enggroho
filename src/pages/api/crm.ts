import type { APIRoute } from "astro";
import { randomBytes } from "crypto";
import { isAuthenticated } from "../../utils/auth";
import { supabase } from "../../utils/supabase";
import { json } from "../../utils/practice";

// Aturan referral (bisa diubah di sini).
export const REFERRAL = {
  friendDiscountPct: 10, // teman yang diajak: potongan 10% di invoice pertamanya
  rewardSessions: 1, // hadiah "sesi": 1 sesi gratis per teman yang bayar
  rewardDiscountPct: 10, // hadiah "diskon": 10% dari pembayaran teman, dipotong di cycle berikutnya
  rewardCommissionPct: 10, // hadiah "komisi": 10% dari pembayaran teman, dibayar tunai
};

const STAGES = ["lead", "konsultasi", "antri", "aktif", "alumni", "batal"];
const REWARDS = ["sesi", "diskon", "komisi"];
const STATUSES = ["draft", "terkirim", "lunas", "batal"];

const s = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const opt = (v: unknown, max = 500) => s(v, max) || null;
const isDate = (v: unknown) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

function makeCode(name: string): string {
  const base = name.normalize("NFD").replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 6) || "ENG";
  return base + randomBytes(2).toString("hex").toUpperCase();
}

/** Nomor invoice YYMMDD + 3 digit urut (lanjut dari nomor terakhir). */
async function nextNumber(): Promise<string> {
  const d = new Date(Date.now() + 7 * 3600 * 1000); // WIB
  const prefix = d.toISOString().slice(2, 10).replace(/-/g, "");
  const { data } = await supabase.from("crm_invoices").select("number").order("created_at", { ascending: false }).limit(50);
  let max = 45; // lanjut dari invoice manual terakhir (261206045)
  (data || []).forEach((r: any) => {
    const n = parseInt(String(r.number).slice(6), 10);
    if (!isNaN(n) && n > max) max = n;
  });
  return prefix + String(max + 1).padStart(3, "0");
}

function cleanItems(v: unknown) {
  if (!Array.isArray(v)) return [];
  return v
    .slice(0, 20)
    .map((i: any) => ({ desc: s(i?.desc, 200), detail: s(i?.detail, 300), amount: Math.round(Number(i?.amount) || 0) }))
    .filter((i) => i.desc && i.amount !== 0);
}

export const GET: APIRoute = async ({ request }) => {
  if (!(await isAuthenticated(request))) return json({ error: "Unauthorized" }, 401);
  const [c, i, r] = await Promise.all([
    supabase.from("crm_contacts").select("*").order("created_at", { ascending: false }),
    supabase.from("crm_invoices").select("*").order("created_at", { ascending: false }),
    supabase.from("crm_referral_rewards").select("*").order("created_at", { ascending: false }),
  ]);
  const err = c.error || i.error || r.error;
  if (err) return json({ error: "Tabel CRM belum ada. Jalankan supabase/crm.sql di Supabase.", detail: err.message }, 500);
  // Status tanda tangan ketentuan (dicocokkan lewat email murid Practice).
  const signed: Record<string, any> = {};
  try {
    const [{ data: st }, { data: ag }] = await Promise.all([
      supabase.from("practice_students").select("id,email"),
      supabase.from("practice_agreements").select("student_id,version,signed_name,signed_at,promo"),
    ]);
    const byStudent = new Map((st || []).map((x: any) => [x.id, String(x.email).toLowerCase()]));
    (ag || []).forEach((a: any) => { const e = byStudent.get(a.student_id); if (e) signed[e] = a; });
  } catch {}
  return json({ contacts: c.data, invoices: i.data, rewards: r.data, referral: REFERRAL, signed });
};

export const POST: APIRoute = async ({ request }) => {
  if (!(await isAuthenticated(request))) return json({ error: "Unauthorized" }, 401);
  let b: any = {};
  try { b = await request.json(); } catch {}

  if (b.action === "contact_save") {
    const name = s(b.name, 120);
    if (!name) return json({ error: "Nama wajib diisi." }, 400);
    const row: any = {
      name,
      email: opt(b.email, 200),
      phone: opt(b.phone, 40),
      profession: opt(b.profession, 120),
      company: opt(b.company, 120),
      source: opt(b.source, 60),
      stage: STAGES.includes(b.stage) ? b.stage : "lead",
      reward_pref: REWARDS.includes(b.reward_pref) ? b.reward_pref : "sesi",
      next_follow_up: isDate(b.next_follow_up) ? b.next_follow_up : null,
      est_start: isDate(b.est_start) ? b.est_start : null,
      notes: opt(b.notes, 2000),
      updated_at: new Date().toISOString(),
    };
    // referred_by: kode referral teman yang mengajak
    const code = s(b.referred_code, 40).toUpperCase();
    if (code) {
      const { data: ref } = await supabase.from("crm_contacts").select("id").eq("referral_code", code).maybeSingle();
      if (!ref) return json({ error: `Kode referral ${code} tidak ditemukan.` }, 400);
      if (ref.id === b.id) return json({ error: "Kontak tidak bisa mengajak dirinya sendiri." }, 400);
      row.referred_by = ref.id;
    } else if (b.referred_code === "") {
      row.referred_by = null;
    }
    // Masuk antrean: catat waktu masuk (urutan waiting list).
    if (row.stage === "antri") {
      const { data: prev } = b.id ? await supabase.from("crm_contacts").select("stage,queued_at").eq("id", b.id).maybeSingle() : { data: null };
      row.queued_at = prev?.stage === "antri" && prev.queued_at ? prev.queued_at : new Date().toISOString();
    } else {
      row.queued_at = null;
    }
    if (b.id) {
      const { error } = await supabase.from("crm_contacts").update(row).eq("id", b.id);
      if (error) return json({ error: error.message }, 400);
      return json({ ok: true, id: b.id });
    }
    row.referral_code = makeCode(name);
    const { data, error } = await supabase.from("crm_contacts").insert(row).select("id").single();
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true, id: data.id });
  }

  if (b.action === "contact_delete") {
    const { count } = await supabase.from("crm_invoices").select("id", { count: "exact", head: true }).eq("contact_id", b.id);
    if (count) return json({ error: "Kontak ini punya invoice. Ubah tahapnya ke 'batal' saja." }, 400);
    const { error } = await supabase.from("crm_contacts").delete().eq("id", b.id);
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  if (b.action === "invoice_create") {
    const { data: c } = await supabase.from("crm_contacts").select("id,referred_by").eq("id", b.contact_id).maybeSingle();
    if (!c) return json({ error: "Pilih kontak dulu." }, 400);
    const items = cleanItems(b.items);
    if (!items.length) return json({ error: "Isi minimal satu item." }, 400);
    // Potongan teman referral di invoice lunas pertamanya.
    if (c.referred_by && b.referral_discount !== false) {
      const { count } = await supabase.from("crm_invoices").select("id", { count: "exact", head: true }).eq("contact_id", c.id).eq("status", "lunas");
      const subtotal = items.filter((i) => i.amount > 0).reduce((a, i) => a + i.amount, 0);
      if (!count && subtotal > 0) {
        items.push({ desc: `Potongan referral teman ${REFERRAL.friendDiscountPct}%`, detail: "", amount: -Math.round((subtotal * REFERRAL.friendDiscountPct) / 100) });
      }
    }
    const total = items.reduce((a, i) => a + i.amount, 0);
    if (total <= 0) return json({ error: "Total harus lebih dari 0." }, 400);
    const issued = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);
    const due = isDate(b.due_at) ? b.due_at : new Date(Date.now() + 7 * 3600 * 1000 + 3 * 86400000).toISOString().slice(0, 10);
    for (let attempt = 0; attempt < 3; attempt++) {
      const number = await nextNumber();
      const { data, error } = await supabase
        .from("crm_invoices")
        .insert({ number, contact_id: c.id, items, total, issued_at: issued, due_at: due, notes: opt(b.notes, 1000) })
        .select("id,number,token")
        .single();
      if (!error) return json({ ok: true, invoice: data });
      if (!String(error.message).includes("duplicate")) return json({ error: error.message }, 400);
    }
    return json({ error: "Gagal membuat nomor invoice, coba lagi." }, 500);
  }

  if (b.action === "invoice_status") {
    if (!STATUSES.includes(b.status)) return json({ error: "Status tidak dikenal." }, 400);
    const { data: inv } = await supabase.from("crm_invoices").select("id,contact_id,total,status").eq("id", b.id).maybeSingle();
    if (!inv) return json({ error: "Invoice tidak ditemukan." }, 404);
    const patch: any = { status: b.status, paid_at: b.status === "lunas" ? new Date().toISOString() : null };
    const { error } = await supabase.from("crm_invoices").update(patch).eq("id", inv.id);
    if (error) return json({ error: error.message }, 400);

    let reward = null;
    if (b.status === "lunas") {
      // Kontak jadi murid aktif.
      await supabase.from("crm_contacts").update({ stage: "aktif", updated_at: new Date().toISOString() }).eq("id", inv.contact_id).in("stage", ["lead", "konsultasi"]);
      // Hadiah untuk yang mengajak (sekali per teman).
      const { data: c } = await supabase.from("crm_contacts").select("referred_by").eq("id", inv.contact_id).maybeSingle();
      if (c?.referred_by) {
        const { data: ref } = await supabase.from("crm_contacts").select("id,reward_pref").eq("id", c.referred_by).maybeSingle();
        if (ref) {
          const kind = ref.reward_pref as "sesi" | "diskon" | "komisi";
          const value =
            kind === "sesi" ? REFERRAL.rewardSessions
            : Math.round((inv.total * (kind === "diskon" ? REFERRAL.rewardDiscountPct : REFERRAL.rewardCommissionPct)) / 100);
          const { data: rw } = await supabase
            .from("crm_referral_rewards")
            .upsert({ referrer_id: ref.id, referred_id: inv.contact_id, invoice_id: inv.id, kind, value }, { onConflict: "referrer_id,referred_id", ignoreDuplicates: true })
            .select("*");
          reward = rw?.[0] || null;
        }
      }
    }
    return json({ ok: true, reward });
  }

  if (b.action === "invoice_delete") {
    await supabase.from("crm_referral_rewards").delete().eq("invoice_id", b.id).eq("status", "tertunda");
    const { error } = await supabase.from("crm_invoices").delete().eq("id", b.id);
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  if (b.action === "reward_given") {
    const { error } = await supabase.from("crm_referral_rewards").update({ status: "diberikan", given_at: new Date().toISOString() }).eq("id", b.id);
    if (error) return json({ error: error.message }, 400);
    return json({ ok: true });
  }

  return json({ error: "Aksi tidak dikenal." }, 400);
};
