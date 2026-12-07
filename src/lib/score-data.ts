import { summary } from './data';
import { KECAMATAN, kabGeo, rng, type Tipologi } from './wilayah';
import { EQUAL_WEIGHTS, PILLAR_KEYS, bandOf, totalScore, type IndicatorDef, type PillarKey, type TotalResult, type Values, type Weights } from './score';

/**
 * Definisi indikator + pembangkit nilai per wilayah.
 * Hanya dua indikator memakai data nyata (harga Bapanas tingkat provinsi Jawa Barat); sisanya SIMULASI yang
 * dibangkitkan deterministik dari tipologi wilayah. Status ditampilkan di UI, metodologi, dan proposal.
 */
export const INDICATORS: IndicatorDef[] = [
  { key: 'neraca', pillar: 'cukup', label: 'Rasio produksi terhadap kebutuhan konsumsi', unit: '%', worst: 40, best: 100, weight: 0.6, status: 'simulasi', source: 'Simulasi dari tipologi wilayah (sawah, pesisir, kota, hutan)', year: 2026, note: 'Dibatasi maksimum 100' },
  { key: 'stok', pillar: 'cukup', label: 'Estimasi stok pangan', unit: 'hari', worst: 0, best: 30, weight: 0.4, status: 'simulasi', source: 'Simulasi (stok daerah umumnya tidak terbuka)', year: 2026 },
  { key: 'tidakAman', pillar: 'aman', label: 'Laporan pangan tidak aman', unit: 'per 10.000 jiwa', worst: 12, best: 0, weight: 0.6, status: 'simulasi', source: 'Simulasi data pengawasan', year: 2026, note: 'Makin tinggi makin buruk' },
  { key: 'pengawasan', pillar: 'aman', label: 'Cakupan pengawasan pasar dan warung', unit: '%', worst: 20, best: 100, weight: 0.4, status: 'simulasi', source: 'Simulasi data pengawasan', year: 2026 },
  { key: 'pph', pillar: 'bergizi', label: 'Skor keragaman konsumsi pangan', unit: 'skor 0-100', worst: 55, best: 95, weight: 0.5, status: 'simulasi', source: 'Simulasi (rujukan: Pola Pangan Harapan)', year: 2026 },
  { key: 'stunting', pillar: 'bergizi', label: 'Prevalensi stunting', unit: '%', worst: 30, best: 5, weight: 0.5, status: 'simulasi', source: 'Simulasi (rujukan survei status gizi nasional)', year: 2026, note: 'Makin tinggi makin buruk' },
  { key: 'disparitas', pillar: 'merata', label: 'Selisih harga pangan pokok dengan median nasional', unit: '% (mutlak)', worst: 25, best: 0, weight: 0.5, status: 'resmi', source: 'Panel Harga Pangan Bapanas, tingkat provinsi Jawa Barat', year: 2026, note: 'Sama untuk seluruh wilayah di provinsi (data kabupaten belum terbuka)' },
  { key: 'jarakPasar', pillar: 'merata', label: 'Jarak rata-rata ke pasar', unit: 'km', worst: 12, best: 1, weight: 0.5, status: 'simulasi', source: 'Simulasi dari sebaran pasar', year: 2026, note: 'Makin tinggi makin buruk' },
  { key: 'hargaHap', pillar: 'terjangkau', label: 'Harga beras, telur, minyak goreng terhadap HAP/HET', unit: '% di atas acuan', worst: 20, best: 0, weight: 0.6, status: 'resmi', source: 'Panel Harga Pangan Bapanas, tingkat provinsi Jawa Barat', year: 2026, note: 'Sama untuk seluruh wilayah di provinsi' },
  { key: 'porsiPangan', pillar: 'terjangkau', label: 'Porsi pengeluaran untuk pangan', unit: '%', worst: 70, best: 40, weight: 0.4, status: 'simulasi', source: 'Simulasi (rujukan survei sosial ekonomi)', year: 2026, note: 'Makin tinggi makin buruk' },
];
export const INDICATOR_BY_KEY = new Map(INDICATORS.map((d) => [d.key, d]));

export interface Area {
  id: string;
  name: string;
  level: 'kecamatan' | 'kabupaten';
  tipologi: Tipologi;
  values: Values;
}

/** Nilai nyata tingkat provinsi dari data Bapanas (rata-rata beras medium, telur, minyak goreng di Jawa Barat). */
function realValues() {
  const rows = summary.risk.filter((r) => r.p === 12 && ['beras-medium', 'telur-ayam-ras', 'minyakita'].includes(r.c));
  const vs = rows.map((r) => r.vsHap).filter((v): v is number => v != null);
  const disp = rows.map((r) => Math.abs(r.disp));
  const mean = (a: number[]) => (a.length ? a.reduce((s, v) => s + v, 0) / a.length : null);
  const hargaHap = mean(vs);
  return { hargaHap: hargaHap == null ? null : Math.max(0, hargaHap), disparitas: mean(disp) };
}

/** Rata-rata dan simpangan tiap indikator simulasi per tipologi. */
const PROFIL: Record<Tipologi, Record<string, [number, number]>> = {
  sawah: { neraca: [104, 16], stok: [19, 6], tidakAman: [4.5, 1.8], pengawasan: [66, 12], pph: [78, 5], stunting: [15, 4], jarakPasar: [4.2, 1.4], porsiPangan: [56, 4] },
  pesisir: { neraca: [74, 14], stok: [13, 5], tidakAman: [6.5, 2.2], pengawasan: [58, 12], pph: [74, 5], stunting: [19, 4.5], jarakPasar: [4.8, 1.6], porsiPangan: [60, 4] },
  kota: { neraca: [48, 10], stok: [10, 4], tidakAman: [3.2, 1.4], pengawasan: [86, 7], pph: [86, 4], stunting: [11, 3], jarakPasar: [1.4, 0.5], porsiPangan: [50, 4] },
  hutan: { neraca: [82, 16], stok: [9, 5], tidakAman: [8, 2.5], pengawasan: [44, 12], pph: [66, 6], stunting: [24, 4.5], jarakPasar: [8.2, 2.2], porsiPangan: [62, 4] },
};
const RANGE: Record<string, [number, number]> = {
  neraca: [20, 130], stok: [0, 40], tidakAman: [0, 16], pengawasan: [10, 100], pph: [45, 98], stunting: [3, 36], jarakPasar: [0.4, 16], porsiPangan: [35, 75],
};

function simulated(seed: string, tip: Tipologi, missing: string[]): Values {
  const r = rng(seed);
  const gauss = () => (r() + r() + r() + r() - 2) * 1.73; // ~N(0,1)
  const out: Values = {};
  for (const [k, [mu, sd]] of Object.entries(PROFIL[tip])) {
    const [lo, hi] = RANGE[k];
    let v = Math.min(hi, Math.max(lo, mu + gauss() * sd));
    if (k === 'neraca') v = Math.min(100, v);
    out[k] = +v.toFixed(1);
    // sekitar 6% sel kosong, agar aturan "indikator kosong bukan nol" terlihat di data
    if (r() < 0.06 || missing.includes(k)) out[k] = null;
  }
  return out;
}

/** Kecamatan yang sengaja minim data (kasus "data belum cukup"). */
const MINIM: Record<string, string[]> = { Gantar: ['tidakAman', 'pengawasan'], Pasekan: ['stok'] };

let _kec: Area[] | null = null;
export function kecamatanAreas(): Area[] {
  if (_kec) return _kec;
  const real = realValues();
  _kec = KECAMATAN.map((k) => ({
    id: k.id,
    name: k.name,
    level: 'kecamatan' as const,
    tipologi: k.tipologi,
    values: { ...simulated(`kec-${k.name}`, k.tipologi, MINIM[k.name] ?? []), disparitas: real.disparitas, hargaHap: real.hargaHap },
  }));
  return _kec;
}

const KAB_TIP: Record<string, Tipologi> = {
  Karawang: 'sawah', Subang: 'sawah', Cirebon: 'sawah', Majalengka: 'sawah', Bekasi: 'sawah', Purwakarta: 'sawah', Sumedang: 'sawah', Ciamis: 'sawah',
  Sukabumi: 'hutan', Cianjur: 'hutan', Garut: 'hutan', Tasikmalaya: 'hutan', Pangandaran: 'pesisir', Kuningan: 'hutan', 'Bandung Barat': 'hutan', Bandung: 'sawah', Bogor: 'hutan',
};

let _kab: Area[] | null = null;
export function kabupatenAreas(): Area[] {
  if (_kab) return _kab;
  const real = realValues();
  const kec = kecamatanAreas();
  _kab = kabGeo.features.map((f) => {
    const name = f.properties.name;
    if (name === 'Indramayu') {
      // kabupaten pilot = rata-rata kecamatan (indikator kosong dilewati)
      const values: Values = {};
      for (const d of INDICATORS) {
        const xs = kec.map((a) => a.values[d.key]).filter((v): v is number => v != null);
        values[d.key] = xs.length ? +(xs.reduce((s, v) => s + v, 0) / xs.length).toFixed(1) : null;
      }
      return { id: 'kab-Indramayu', name, level: 'kabupaten' as const, tipologi: 'sawah' as Tipologi, values };
    }
    const tip: Tipologi = name.startsWith('Kota ') ? 'kota' : (KAB_TIP[name] ?? 'sawah');
    return {
      id: `kab-${name}`,
      name,
      level: 'kabupaten' as const,
      tipologi: tip,
      values: { ...simulated(`kab-${name}`, tip, []), disparitas: real.disparitas, hargaHap: real.hargaHap },
    };
  });
  return _kab;
}

export interface Scored extends Area {
  result: TotalResult;
}
export function scoreAll(areas: Area[], weights: Weights = EQUAL_WEIGHTS): Scored[] {
  return areas.map((a) => ({ ...a, result: totalScore(INDICATORS, a.values, weights) }));
}

/** Nilai yang ditampilkan untuk satu pilihan pilar ("total" atau satu pilar). */
export function shown(s: Scored, pillar: PillarKey | 'total'): number | null {
  return pillar === 'total' ? s.result.total : s.result.pillars[pillar].score;
}

/** Pilar terlemah dan saran intervensi berbasis aturan (tingkat Nilai Tambah). */
const ADVICE: Record<PillarKey, string> = {
  cukup: 'Perkuat cadangan pangan dan percepat serapan panen lokal lewat penjualan panen di PanganLens dan koperasi.',
  aman: 'Tingkatkan pengawasan pasar dan warung, serta edukasi keamanan pangan.',
  bergizi: 'Dorong konsumsi pangan beragam, bergizi, seimbang dan aman, serta program gizi untuk anak dan ibu hamil.',
  merata: 'Perbaiki akses dan distribusi: pasar murah keliling, titik kumpul hasil panen, jalur angkut.',
  terjangkau: 'Pantau harga dan siapkan operasi pasar atau bantuan pangan bila harga prediksi melampaui acuan.',
};
export const LANGKAH: Record<PillarKey, { t: string; who: string }[]> = {
  cukup: [
    { t: 'Data stok desa dan cadangan pangan dikumpulkan bulan ini', who: 'Dinas Pangan' },
    { t: 'Buka titik serap panen lewat PanganLens dan koperasi', who: 'Dinas Pertanian' },
    { t: 'Siapkan cadangan pangan pemerintah daerah (CPPD) kecamatan', who: 'Kecamatan' },
  ],
  aman: [
    { t: 'Uji sampel pangan di pasar dan warung', who: 'Dinas Kesehatan / BPOM' },
    { t: 'Edukasi keamanan pangan untuk pedagang dan PKK', who: 'Puskesmas' },
  ],
  bergizi: [
    { t: 'Gerakan konsumsi pangan B2SA dan kebun gizi desa', who: 'TP-PKK / Dinas Pangan' },
    { t: 'Tambah sasaran PMT untuk balita dan ibu hamil', who: 'Puskesmas' },
  ],
  merata: [
    { t: 'Jadwalkan pasar murah keliling ke desa terjauh', who: 'Dinas Perdagangan' },
    { t: 'Perbaiki jalur angkut dan titik kumpul hasil panen', who: 'Dinas PU / Desa' },
  ],
  terjangkau: [
    { t: 'Pantau harga mingguan, siapkan operasi pasar bila melewati HAP', who: 'TPID' },
    { t: 'Salurkan bantuan pangan atau SPHP ke kelompok rentan', who: 'Bulog / Dinsos' },
  ],
};
export function weakest(s: Scored): { pillar: PillarKey; score: number; advice: string } | null {
  let best: { pillar: PillarKey; score: number } | null = null;
  for (const k of PILLAR_KEYS) {
    const v = s.result.pillars[k].score;
    if (v != null && (best == null || v < best.score)) best = { pillar: k, score: v };
  }
  return best ? { ...best, advice: ADVICE[best.pillar] } : null;
}

export const bandColor = (v: number | null) => (v == null ? '#cbd5c9' : bandOf(v).color);
