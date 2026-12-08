'use client';

import { useSyncExternalStore } from 'react';
import { TAHAP, seedBantuan, tahapIndex, type Bantuan } from './bantuan';
import { ALASAN_CONTOH, DEMO_BUYER_NAME, DEMO_OWNER, seedLapak, seedPermintaan, type Lapak, type Permintaan } from './lapak';

/**
 * Penyimpanan lokal-pertama (localStorage) untuk lapak panen dan akun buatan pengguna.
 * Satu perangkat = satu basis data; tab lain ikut diperbarui lewat event "storage", sehingga
 * lapak yang diunggah Petani langsung tampil di layar Pelaku Usaha dan Pemerintah.
 * Seluruh akses lewat berkas ini agar mudah diganti ke basis data server (lihat supabase/schema.sql).
 */
export interface LocalUser {
  id: string;
  email: string;
  name: string;
  role: 'petani' | 'usaha';
  kecamatan: string;
  komoditas: string[];
  salt: string;
  hash: string;
  createdAt: number;
}
export interface Db {
  v: 1;
  lapak: Lapak[];
  /** permintaan ambil dari Pelaku Usaha; tidak ada pada data lama */
  permintaan?: Permintaan[];
  /** bantuan Pemerintah ke kecamatan; tidak ada pada data lama */
  bantuan?: Bantuan[];
  users: LocalUser[];
  seededAt: number;
}

const KEY = 'pangansense.db.v1';
let state: Db | null = null;
let loaded = false;
const listeners = new Set<() => void>();

function read(): Db {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw) as Db;
      if (d?.v === 1 && Array.isArray(d.lapak)) {
        // data lama belum punya pesanan atau lapak contoh Petani yang baru: lengkapi tanpa menghapus lapak buatan pengguna
        const now = Date.now();
        if (!d.permintaan) d.permintaan = seedPermintaan(now);
        if (!d.bantuan) d.bantuan = seedBantuan(now);
        // pesanan contoh lama yang ditolak tanpa alasan: lengkapi supaya pembeli tahu kenapa ditolak
        d.permintaan = d.permintaan.map((p) => {
          const asal = Object.keys(ALASAN_CONTOH).find((k) => p.id === k || p.id.startsWith(`${k}-`));
          return p.status === 'ditolak' && !p.alasanTolak && asal ? { ...p, alasanTolak: ALASAN_CONTOH[asal] } : p;
        });
        const have = new Set(d.lapak.map((l) => l.id));
        const baru = seedLapak(now).filter((l) => l.ownerId === DEMO_OWNER && !have.has(l.id));
        if (baru.length) d.lapak = [...d.lapak, ...baru];
        return d;
      }
    }
  } catch {
    /* data rusak: mulai dari data contoh */
  }
  const now = Date.now();
  return { v: 1, lapak: seedLapak(now), permintaan: seedPermintaan(now), bantuan: seedBantuan(now), users: [], seededAt: now };
}

function emit() {
  listeners.forEach((l) => l());
}

function persist(next: Db) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // kuota penuh (biasanya karena foto): simpan tanpa foto lapak buatan pengguna
    const slim: Db = { ...next, lapak: next.lapak.map((l) => (l.simulasi ? l : { ...l, foto: undefined })) };
    try {
      localStorage.setItem(KEY, JSON.stringify(slim));
      state = slim;
    } catch {
      /* tetap di memori untuk sesi ini */
    }
  }
  emit();
}

function ensure(): Db {
  if (!loaded) {
    state = read();
    loaded = true;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* abaikan */
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (e) => {
        if (e.key === KEY) {
          state = read();
          emit();
        }
      });
    }
  }
  return state!;
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

/** null di server dan saat hidrasi; data nyata setelah terpasang di klien. */
export function useDb(): Db | null {
  return useSyncExternalStore(subscribe, ensure, () => null);
}

export const db = {
  addLapak(l: Lapak) {
    const d = ensure();
    persist({ ...d, lapak: [l, ...d.lapak] });
  },
  updateLapak(id: string, patch: Partial<Lapak>) {
    const d = ensure();
    persist({ ...d, lapak: d.lapak.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
  },
  removeLapak(id: string) {
    const d = ensure();
    persist({ ...d, lapak: d.lapak.filter((l) => l.id !== id) });
  },
  /** Pelaku Usaha mengajukan untuk mengambil sebagian atau seluruh lapak. */
  ambil(l: Lapak, pembeli: { id: string; nama: string }, jumlah: number) {
    const d = ensure();
    const p: Permintaan = {
      id: `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      lapakId: l.id,
      komoditas: l.komoditas,
      harga: l.harga,
      petaniId: l.ownerId,
      petaniNama: l.ownerName,
      pembeliId: pembeli.id,
      pembeliNama: pembeli.nama,
      jumlah,
      status: 'menunggu',
      createdAt: Date.now(),
    };
    persist({ ...d, permintaan: [p, ...(d.permintaan ?? [])] });
  },
  /** Petani menerima atau menolak; bila diterima, lapak ditandai dipesan. */
  jawab(id: string, status: 'diterima' | 'ditolak', alasanTolak?: string) {
    const d = ensure();
    const p = (d.permintaan ?? []).find((x) => x.id === id);
    if (!p) return;
    persist({
      ...d,
      permintaan: (d.permintaan ?? []).map((x) => (x.id === id ? { ...x, status, ...(alasanTolak ? { alasanTolak } : {}) } : x)),
      lapak: status === 'diterima' ? d.lapak.map((l) => (l.id === p.lapakId && l.status === 'tersedia' ? { ...l, status: 'dipesan' as const } : l)) : d.lapak,
    });
  },
  /** Akun yang belum punya pesanan diberi contoh pesanan (dan lapak untuk Petani) agar layarnya tidak kosong. */
  isiContoh(role: 'petani' | 'usaha', me: string, nama: string) {
    const d = ensure();
    const ada = (d.permintaan ?? []).some((p) => (role === 'petani' ? p.petaniId === me : p.pembeliId === me));
    if (ada) return;
    const now = Date.now();
    const seed = seedPermintaan(now);
    const tag = me.replace(/\W+/g, '').slice(-8);
    if (role === 'petani') {
      const asli = me === DEMO_OWNER;
      const idL = (id: string) => (asli ? id : `${id}-${tag}`);
      const lapakSeed = seedLapak(now).filter((l) => l.ownerId === DEMO_OWNER);
      const punya = d.lapak.some((l) => l.ownerId === me);
      const lapakBaru = punya ? [] : lapakSeed.map((l) => ({ ...l, id: idL(l.id), ownerId: me, ownerName: nama })).filter((l) => !d.lapak.some((x) => x.id === l.id));
      const baru = seed.filter((p) => p.petaniId === DEMO_OWNER).map((p) => ({ ...p, id: asli ? p.id : `${p.id}-${tag}`, lapakId: punya ? p.lapakId : idL(p.lapakId), petaniId: me, petaniNama: nama }));
      persist({ ...d, lapak: [...lapakBaru, ...d.lapak], permintaan: [...baru, ...(d.permintaan ?? [])] });
    } else {
      const asli = nama === DEMO_BUYER_NAME;
      const baru = seed.filter((p) => p.petaniId !== 'seed:none' && p.id !== 'req-seed-1' && p.id !== 'req-seed-2').map((p) => ({ ...p, id: asli ? p.id : `${p.id}-${tag}`, pembeliId: me, pembeliNama: nama }));
      const sudah = new Set((d.permintaan ?? []).map((p) => p.id));
      persist({ ...d, permintaan: [...baru.filter((p) => !sudah.has(p.id)), ...(d.permintaan ?? [])] });
    }
  },
  /** Kembalikan ke data awal demo (hanya akun admin/Pemerintah). Akun buatan pengguna dipertahankan. */
  resetDemo() {
    const d = ensure();
    const now = Date.now();
    persist({ ...d, lapak: seedLapak(now), permintaan: seedPermintaan(now), bantuan: seedBantuan(now), seededAt: now });
  },
  /** Pemerintah mengusulkan bantuan untuk satu kecamatan. */
  addBantuan(b: Bantuan) {
    const d = ensure();
    persist({ ...d, bantuan: [b, ...(d.bantuan ?? [])] });
  },
  /** Majukan bantuan ke tahap berikutnya (simulasi pembaruan dari pelaksana di lapangan). */
  majukanBantuan(id: string) {
    const d = ensure();
    persist({
      ...d,
      bantuan: (d.bantuan ?? []).map((b) => {
        const next = TAHAP[tahapIndex(b.tahap) + 1];
        return b.id === id && next ? { ...b, tahap: next.key, riwayat: [...b.riwayat, { tahap: next.key, at: Date.now() }] } : b;
      }),
    });
  },
  hapusBantuan(id: string) {
    const d = ensure();
    persist({ ...d, bantuan: (d.bantuan ?? []).filter((b) => b.id !== id) });
  },
  addUser(u: LocalUser) {
    const d = ensure();
    persist({ ...d, users: [...d.users, u] });
  },
  findUser(email: string) {
    return ensure().users.find((u) => u.email === email.trim().toLowerCase());
  },
};

export async function hashPassword(password: string, salt: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${salt}:${password}`));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

export const ownerIdFor = (role: string, name: string) => (name === 'Pak Darsono' && role === 'petani' ? DEMO_OWNER : `${role}:${name}`);
