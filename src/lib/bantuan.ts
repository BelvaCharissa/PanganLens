import type { PillarKey } from './score';

/**
 * Bantuan Pemerintah untuk kecamatan yang skornya rendah: katalog program per aspek (pilar) yang lemah,
 * dan tahap penyaluran yang bisa dilacak seperti paket, dari direncanakan sampai diterima warga.
 * Nama program mengikuti program pangan yang memang ada (SPHP, GPM, PMT, P2L, CPPD); angka dan
 * penyalurannya di sini adalah simulasi untuk demo, bukan data resmi.
 */
export interface Program {
  key: string;
  pilar: PillarKey;
  nama: string;
  /** apa yang dilakukan, dalam satu kalimat sederhana */
  isi: string;
  satuan: string;
  /** jumlah awal yang disarankan untuk satu kecamatan */
  saran: number;
  pelaksana: string;
  /** perkiraan biaya per satuan (Rp), untuk total anggaran */
  biaya: number;
  /** gambar ilustrasi untuk kartu (gaya sama dengan gambar komoditas) */
  img: string;
}

export const PROGRAM: Program[] = [
  { key: 'cppd', pilar: 'cukup', nama: 'Cadangan beras pemerintah daerah', isi: 'Menambah stok beras di gudang kecamatan supaya ada cadangan saat paceklik atau bencana.', satuan: 'ton beras', saran: 10, pelaksana: 'Dinas Ketahanan Pangan + Bulog', biaya: 12_500_000, img: '/art/beras-medium.jpg' },
  { key: 'serap', pilar: 'cukup', nama: 'Serap panen petani setempat', isi: 'Pemerintah membeli hasil panen petani di PanganLens untuk mengisi cadangan pangan desa.', satuan: 'ton panen', saran: 5, pelaksana: 'Dinas Pertanian + koperasi', biaya: 11_000_000, img: '/art/role-petani.jpg' },
  { key: 'ujicepat', pilar: 'aman', nama: 'Uji cepat keamanan pangan di pasar', isi: 'Petugas memeriksa formalin, boraks, dan pewarna berbahaya di pasar dan warung.', satuan: 'pasar', saran: 3, pelaksana: 'Dinas Kesehatan + BPOM', biaya: 4_000_000, img: '/art/role-pemerintah.jpg' },
  { key: 'penjamah', pilar: 'aman', nama: 'Pelatihan penjual makanan', isi: 'Pelatihan cara menyimpan dan mengolah makanan yang aman bagi pemilik warung dan katering.', satuan: 'orang', saran: 40, pelaksana: 'Dinas Kesehatan', biaya: 250_000, img: '/art/role-usaha.jpg' },
  { key: 'pmt', pilar: 'bergizi', nama: 'Makanan tambahan balita dan ibu hamil (PMT)', isi: 'Paket makanan bergizi tiap hari selama 3 bulan untuk balita kurus dan ibu hamil kurang gizi.', satuan: 'paket', saran: 120, pelaksana: 'Puskesmas + Posyandu', biaya: 450_000, img: '/art/telur-ayam-ras.jpg' },
  { key: 'p2l', pilar: 'bergizi', nama: 'Kebun gizi pekarangan (P2L)', isi: 'Bibit sayur, ayam petelur, dan pendampingan supaya keluarga menanam pangan bergizi sendiri.', satuan: 'kelompok', saran: 4, pelaksana: 'Dinas Ketahanan Pangan', biaya: 50_000_000, img: '/art/bawang-merah.jpg' },
  { key: 'gpm', pilar: 'merata', nama: 'Pasar murah keliling (GPM)', isi: 'Truk pasar murah datang ke desa yang jauh dari pasar, menjual beras, telur, dan minyak dengan harga terkendali.', satuan: 'titik desa', saran: 6, pelaksana: 'Dinas Ketahanan Pangan + Bulog', biaya: 15_000_000, img: '/art/role-usaha.jpg' },
  { key: 'fdp', pilar: 'merata', nama: 'Ongkos angkut pangan (FDP)', isi: 'Menanggung biaya angkut supaya pangan dari kecamatan surplus sampai ke kecamatan ini.', satuan: 'ton', saran: 20, pelaksana: 'Dinas Perhubungan + Dinas Ketahanan Pangan', biaya: 600_000, img: '/art/hero.jpg' },
  { key: 'sphp', pilar: 'terjangkau', nama: 'Beras murah SPHP', isi: 'Beras SPHP dijual di warung dan pasar setempat dengan harga di bawah HAP.', satuan: 'ton beras', saran: 15, pelaksana: 'Bulog + Dinas Perdagangan', biaya: 12_000_000, img: '/art/beras-medium.jpg' },
  { key: 'bpberas', pilar: 'terjangkau', nama: 'Bantuan beras 10 kg per keluarga', isi: 'Beras 10 kg tiap bulan untuk keluarga berpenghasilan rendah selama 3 bulan.', satuan: 'keluarga', saran: 300, pelaksana: 'Bulog + Dinas Sosial', biaya: 360_000, img: '/art/role-pemerintah.jpg' },
];
export const programBy = (key: string) => PROGRAM.find((p) => p.key === key);

/** Warna tiap aspek (pilar), dipakai kartu bantuan dan daftar masalah. */
export const PILAR_GAYA: Record<PillarKey, { bg: string; soft: string; ink: string }> = {
  cukup: { bg: '#f5b21b', soft: '#fdf0c8', ink: '#7a5a06' },
  aman: { bg: '#2f9be8', soft: '#dcefff', ink: '#0d5a9a' },
  bergizi: { bg: '#2e9e2a', soft: '#e3f4df', ink: '#1d5e1a' },
  merata: { bg: '#8b5cf6', soft: '#efe7fd', ink: '#5b30b8' },
  terjangkau: { bg: '#e2562e', soft: '#fde4dc', ink: '#99301a' },
};

/** Tahap penyaluran: urut, seperti melacak paket. */
export const TAHAP = [
  { key: 'rencana', label: 'Direncanakan', arti: 'Usulan bantuan dibuat dari PanganLens.' },
  { key: 'disetujui', label: 'Disetujui', arti: 'Anggaran dan pelaksana sudah disetujui.' },
  { key: 'dikirim', label: 'Dikirim', arti: 'Barang atau petugas sedang menuju kecamatan.' },
  { key: 'diterima', label: 'Tiba di kecamatan', arti: 'Diterima kantor kecamatan atau puskesmas.' },
  { key: 'disalurkan', label: 'Sampai ke warga', arti: 'Sudah dibagikan atau dijalankan untuk warga.' },
] as const;
export type TahapKey = (typeof TAHAP)[number]['key'];
export const tahapIndex = (t: TahapKey) => TAHAP.findIndex((x) => x.key === t);

export interface Bantuan {
  id: string;
  /** kode lacak, mis. BP-7K2Q9A */
  kode: string;
  kecamatan: string;
  program: string;
  jumlah: number;
  catatan?: string;
  /** skor kecamatan saat bantuan diusulkan */
  skorAwal: number;
  tahap: TahapKey;
  riwayat: { tahap: TahapKey; at: number }[];
  createdAt: number;
  /** data contoh, bukan buatan pengguna */
  simulasi?: boolean;
}

export const kodeBaru = () => `BP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

/** Usulan bantuan baru, tahap pertama "Direncanakan". */
export function buatBantuan(x: { kecamatan: string; program: string; jumlah: number; catatan?: string; skorAwal: number }): Bantuan {
  const t = Date.now();
  return { ...x, id: `bt-${t.toString(36)}`, kode: kodeBaru(), tahap: 'rencana', riwayat: [{ tahap: 'rencana', at: t }], createdAt: t };
}

/** Contoh bantuan yang sudah berjalan, supaya layar Pemerintah tidak kosong saat pertama dibuka. */
export function seedBantuan(now: number): Bantuan[] {
  const H = 86_400_000;
  const mk = (id: string, kode: string, kecamatan: string, program: string, jumlah: number, skorAwal: number, tahap: TahapKey, hariLalu: number): Bantuan => {
    const sampai = tahapIndex(tahap);
    const riwayat = TAHAP.slice(0, sampai + 1).map((t, i) => ({ tahap: t.key, at: now - hariLalu * H + i * 2 * H }));
    return { id, kode, kecamatan, program, jumlah, skorAwal, tahap, riwayat, createdAt: now - hariLalu * H, simulasi: true };
  };
  return [
    mk('bt-seed-1', 'BP-GNT001', 'Gantar', 'pmt', 120, 39, 'dikirim', 6),
    mk('bt-seed-2', 'BP-TRS002', 'Terisi', 'gpm', 6, 41, 'disalurkan', 14),
    mk('bt-seed-3', 'BP-HRG003', 'Haurgeulis', 'sphp', 15, 44, 'disetujui', 3),
  ];
}
