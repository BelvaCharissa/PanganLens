import { rng } from './wilayah';

export type LapakKomoditas = 'beras-medium' | 'cabai-rawit-merah' | 'bawang-merah' | 'telur-ayam-ras';
export type LapakStatus = 'tersedia' | 'dipesan' | 'terjual' | 'kedaluwarsa';

export interface Lapak {
  id: string;
  ownerId: string;
  ownerName: string;
  komoditas: LapakKomoditas;
  /** jumlah dalam kg (telur juga dalam kg, sama seperti satuan harga Bapanas) */
  jumlah: number;
  /** harga per kg */
  harga: number;
  /** YYYY-MM-DD */
  tanggalPanen: string;
  kecamatan: string;
  desa: string;
  foto?: string;
  status: LapakStatus;
  createdAt: number;
  /** lapak otomatis kedaluwarsa setelah waktu ini */
  berlakuSampai: number;
  /** nomor WhatsApp (format internasional tanpa +); kosong = pemilik belum membagikan kontak */
  kontak: string;
  /** data contoh, bukan dari pengguna */
  simulasi?: boolean;
}

/** Pesanan Pelaku Usaha ke satu lapak; Petani yang mengonfirmasi. (Nama tipe tetap Permintaan di data.) */
export type PermintaanStatus = 'menunggu' | 'diterima' | 'ditolak';
export interface Permintaan {
  id: string;
  lapakId: string;
  komoditas: LapakKomoditas;
  harga: number;
  petaniId: string;
  petaniNama: string;
  pembeliId: string;
  pembeliNama: string;
  /** kg yang ingin diambil */
  jumlah: number;
  status: PermintaanStatus;
  /** alasan jika ditolak petani */
  alasanTolak?: string;
  createdAt: number;
  /** data contoh, bukan dari pengguna */
  simulasi?: boolean;
}
export const PERMINTAAN_LABEL: Record<PermintaanStatus, string> = { menunggu: 'Menunggu jawaban petani', diterima: 'Diterima petani', ditolak: 'Ditolak petani' };

export const DAY = 86_400_000;
export const MASA_BERLAKU_HARI = 7;

export const STATUS_LABEL: Record<LapakStatus, string> = { tersedia: 'Tersedia', dipesan: 'Dipesan', terjual: 'Terjual', kedaluwarsa: 'Kedaluwarsa' };

/** Status efektif: lapak tersedia yang lewat masa berlaku otomatis kedaluwarsa. */
export function statusOf(l: Lapak, now: number): LapakStatus {
  if (l.status === 'tersedia' && now > l.berlakuSampai) return 'kedaluwarsa';
  return l.status;
}
export const isActive = (l: Lapak, now: number) => statusOf(l, now) === 'tersedia';

export function berlakuDari(tanggalPanen: string, now: number): number {
  const panen = new Date(`${tanggalPanen}T00:00:00+07:00`).getTime();
  return Math.max(panen, now) + MASA_BERLAKU_HARI * DAY;
}

export const isoDate = (t: number) => new Date(t + 7 * 3_600_000).toISOString().slice(0, 10);

/** Nomor tiruan yang tidak terhubung ke siapa pun (tautan WhatsApp demo tidak mengirim apa-apa). */
export const FAKE_WA = '628000000000';

const SEED: { k: LapakKomoditas; kec: string; desa: string; jumlah: number; harga: number; nama: string; off: number }[] = [
  { k: 'bawang-merah', kec: 'Kandanghaur', desa: 'Eretan Kulon', jumlah: 1800, harga: 31500, nama: 'Kelompok Tani Mekar Jaya', off: 1 },
  { k: 'bawang-merah', kec: 'Losarang', desa: 'Santing', jumlah: 950, harga: 33000, nama: 'Pak Warsa', off: 0 },
  { k: 'bawang-merah', kec: 'Lohbener', desa: 'Langut', jumlah: 2400, harga: 32000, nama: 'Gapoktan Sari Tani', off: 2 },
  { k: 'beras-medium', kec: 'Kroya', desa: 'Kroya', jumlah: 5000, harga: 12600, nama: 'Koperasi Tani Kroya', off: 1 },
  { k: 'beras-medium', kec: 'Gabuswetan', desa: 'Gabuswetan', jumlah: 3200, harga: 12800, nama: 'Bu Rumsih', off: 3 },
  { k: 'beras-medium', kec: 'Sliyeg', desa: 'Sliyeg Lor', jumlah: 4100, harga: 12700, nama: 'Penggilingan Padi Makmur', off: 0 },
  { k: 'beras-medium', kec: 'Haurgeulis', desa: 'Haurkolot', jumlah: 2600, harga: 12900, nama: 'Pak Carda', off: 2 },
  { k: 'cabai-rawit-merah', kec: 'Gantar', desa: 'Gantar', jumlah: 320, harga: 61000, nama: 'Kelompok Tani Wanasari', off: 0 },
  { k: 'cabai-rawit-merah', kec: 'Terisi', desa: 'Terisi', jumlah: 210, harga: 63000, nama: 'Bu Karsinah', off: 1 },
  { k: 'cabai-rawit-merah', kec: 'Cikedung', desa: 'Cikedung Lor', jumlah: 450, harga: 60000, nama: 'Pak Rasmin', off: 2 },
  { k: 'telur-ayam-ras', kec: 'Bangodua', desa: 'Bangodua', jumlah: 900, harga: 25000, nama: 'Peternak Ayam Barokah', off: 0 },
  { k: 'telur-ayam-ras', kec: 'Widasari', desa: 'Widasari', jumlah: 600, harga: 25500, nama: 'Pak Dulrahim', off: 1 },
  { k: 'bawang-merah', kec: 'Anjatan', desa: 'Anjatan Utara', jumlah: 1200, harga: 32500, nama: 'Kelompok Tani Bina Usaha', off: 1 },
  { k: 'beras-medium', kec: 'Lelea', desa: 'Lelea', jumlah: 3800, harga: 12750, nama: 'Gapoktan Tani Subur', off: 4 },
];

export const DEMO_OWNER = 'petani:Pak Darsono';
export const DEMO_BUYER_NAME = 'Bu Rina (Warung & Katering)';
export const DEMO_BUYER = `usaha:${DEMO_BUYER_NAME}`;

/** Lapak contoh (SIMULASI), tanggal dihitung dari hari ini. Dua lapak milik akun demo Petani. */
export function seedLapak(now: number): Lapak[] {
  const r = rng('lapak-seed');
  const out: Lapak[] = SEED.map((s, i) => {
    const panen = isoDate(now - s.off * DAY);
    return {
      id: `seed-${i + 1}`,
      ownerId: `seed:${s.nama}`,
      ownerName: s.nama,
      komoditas: s.k,
      jumlah: s.jumlah,
      harga: s.harga,
      tanggalPanen: panen,
      kecamatan: s.kec,
      desa: s.desa,
      status: 'tersedia' as const,
      createdAt: now - (s.off + 1) * DAY + Math.floor(r() * 3_600_000),
      berlakuSampai: berlakuDari(panen, now - s.off * DAY),
      kontak: FAKE_WA,
      simulasi: true,
    };
  });
  const own = (id: string, k: LapakKomoditas, kec: string, desa: string, jumlah: number, harga: number, status: LapakStatus, off: number): Lapak => ({
    id,
    ownerId: DEMO_OWNER,
    ownerName: 'Pak Darsono',
    komoditas: k,
    jumlah,
    harga,
    tanggalPanen: isoDate(now - off * DAY),
    kecamatan: kec,
    desa,
    status,
    createdAt: now - (off + 1) * DAY,
    berlakuSampai: berlakuDari(isoDate(now - off * DAY), now - off * DAY),
    kontak: FAKE_WA,
    simulasi: true,
  });
  out.push(
    own('seed-own-1', 'beras-medium', 'Sliyeg', 'Sliyeg Kidul', 2000, 12800, 'tersedia', 1),
    own('seed-own-2', 'bawang-merah', 'Kandanghaur', 'Ilir', 600, 32000, 'terjual', 6),
    own('seed-own-3', 'cabai-rawit-merah', 'Sliyeg', 'Sliyeg Lor', 180, 61500, 'tersedia', 0),
    own('seed-own-4', 'telur-ayam-ras', 'Kandanghaur', 'Ilir', 400, 25200, 'dipesan', 2),
    own('seed-own-5', 'beras-medium', 'Sliyeg', 'Sliyeg Kidul', 1500, 12700, 'terjual', 9),
    // sudah lewat masa berlaku 7 hari, jadi tampil kedaluwarsa
    own('seed-own-6', 'bawang-merah', 'Losarang', 'Santing', 350, 31800, 'tersedia', 12),
  );
  return out;
}

/** Alasan penolakan pada pesanan contoh, juga dipakai untuk melengkapi data lama yang belum punya alasan. */
export const ALASAN_CONTOH: Record<string, string> = {
  'req-seed-7': 'Stok beras sudah dipesan pembeli lain lebih dulu. Panen berikutnya sekitar 2 minggu lagi.',
};

/** Pesanan contoh (SIMULASI) yang menyambung Pelaku Usaha demo dengan Petani demo, supaya kedua layar tidak kosong. */
export function seedPermintaan(now: number): Permintaan[] {
  const mk = (id: string, lapakId: string, k: LapakKomoditas, harga: number, petaniId: string, petaniNama: string, pembeliId: string, pembeliNama: string, jumlah: number, status: PermintaanStatus, jam: number): Permintaan => ({
    id, lapakId, komoditas: k, harga, petaniId, petaniNama, pembeliId, pembeliNama, jumlah, status, createdAt: now - jam * 3_600_000, simulasi: true,
  });
  const P = [DEMO_OWNER, 'Pak Darsono'] as const;
  return [
    mk('req-seed-1', 'seed-own-1', 'beras-medium', 12800, ...P, DEMO_BUYER, DEMO_BUYER_NAME, 300, 'menunggu', 2),
    mk('req-seed-2', 'seed-own-1', 'beras-medium', 12800, ...P, 'usaha:Katering Sari Rasa', 'Katering Sari Rasa', 500, 'menunggu', 5),
    mk('req-seed-3', 'seed-own-3', 'cabai-rawit-merah', 61500, ...P, 'usaha:Warung Makan Bu Yati', 'Warung Makan Bu Yati', 60, 'menunggu', 1),
    mk('req-seed-4', 'seed-own-4', 'telur-ayam-ras', 25200, ...P, DEMO_BUYER, DEMO_BUYER_NAME, 150, 'diterima', 20),
    mk('req-seed-5', 'seed-own-2', 'bawang-merah', 32000, ...P, 'usaha:Depot Sambal Pak Joko', 'Depot Sambal Pak Joko', 600, 'diterima', 150),
    mk('req-seed-6', 'seed-own-5', 'beras-medium', 12700, ...P, DEMO_BUYER, DEMO_BUYER_NAME, 400, 'diterima', 220),
    { ...mk('req-seed-7', 'seed-4', 'beras-medium', 12600, 'seed:Koperasi Tani Kroya', 'Koperasi Tani Kroya', DEMO_BUYER, DEMO_BUYER_NAME, 800, 'ditolak', 48), alasanTolak: ALASAN_CONTOH['req-seed-7'] },
  ];
}

export function distanceLabel(km: number) {
  return km < 1 ? '< 1 km' : `${km.toFixed(km < 10 ? 1 : 0).replace('.', ',')} km`;
}

export function waLink(l: Lapak, pesan: string) {
  return `https://wa.me/${l.kontak}?text=${encodeURIComponent(pesan)}`;
}

export const KOMODITAS_COLOR: Record<string, string> = {
  'beras-medium': '#c99a2e',
  'cabai-rawit-merah': '#d7402b',
  'bawang-merah': '#8e3b9c',
  'telur-ayam-ras': '#e8833a',
  minyakita: '#3b82a0',
};

export const LAPAK_KOMODITAS_LIST: { slug: LapakKomoditas; name: string }[] = [
  { slug: 'bawang-merah', name: 'Bawang merah' },
  { slug: 'beras-medium', name: 'Beras / gabah' },
  { slug: 'cabai-rawit-merah', name: 'Cabai rawit merah' },
  { slug: 'telur-ayam-ras', name: 'Telur ayam ras' },
];
