import type { PickedForecast } from './recommend';

/**
 * Instrumen intervensi pemerintah yang dipakai Badan Pangan Nasional dan Bulog untuk menjaga harga dan pasokan
 * (rujukan: pemberitaan Bapanas/Bulog menjelang Natal 2026 dan Tahun Baru 2027). Pemetaan ke komoditas di bawah
 * adalah aturan usulan aplikasi, bukan keputusan resmi.
 */
export const INSTRUMEN = {
  sphp: { label: 'Beras SPHP', desc: 'Stabilisasi Pasokan dan Harga Pangan: Bulog menyalurkan beras ke pasar dan ritel dengan harga terkendali.' },
  bantuan: { label: 'Bantuan pangan beras', desc: 'Penyaluran beras ke keluarga penerima manfaat untuk menjaga daya beli.' },
  gpm: { label: 'Gerakan Pangan Murah', desc: 'Pasar murah keliling bersama pemerintah daerah, Bulog, dan mitra.' },
  fdp: { label: 'Fasilitasi Distribusi Pangan', desc: 'Dukungan biaya angkut agar pangan dari daerah surplus sampai ke daerah defisit.' },
  telur: { label: 'Penyerapan telur peternak', desc: 'Pemerintah menyerap telur peternak saat harga di tingkat peternak jatuh.' },
  jagung: { label: 'SPHP jagung untuk peternak', desc: 'Jagung pakan dengan harga terkendali untuk menekan biaya produksi telur dan ayam.' },
} as const;
export type InstrumenKey = keyof typeof INSTRUMEN;

export interface Saran {
  level: 'siaga' | 'pantau' | 'aman';
  headline: string;
  instrumen: InstrumenKey[];
}

/** Aturan usulan: arah dan besar prediksi 7 hari + posisi terhadap HAP menentukan instrumen yang dipertimbangkan. */
export function sarankan(slug: string, f: PickedForecast | null, vsHap: number | null): Saran {
  if (!f || f.confidence === 'rendah') return { level: 'pantau', headline: 'Keyakinan prediksi rendah: pantau harga harian', instrumen: [] };
  const naik = f.changePct > 10 || (f.changePct > 5 && (vsHap ?? 0) > 0);
  const turun = f.changePct < -10;
  const diAtasHap = (vsHap ?? -1) > 0;
  if (slug === 'beras-medium') {
    if (naik || diAtasHap) return { level: 'siaga', headline: 'Harga berpotensi melewati HAP', instrumen: ['sphp', 'gpm', 'bantuan'] };
  } else if (slug === 'telur-ayam-ras') {
    if (turun) return { level: 'siaga', headline: 'Harga turun, lindungi peternak', instrumen: ['telur', 'jagung'] };
    if (naik || diAtasHap) return { level: 'siaga', headline: 'Harga naik, jaga pasokan', instrumen: ['gpm', 'fdp'] };
  } else if (naik || diAtasHap) {
    return { level: 'siaga', headline: slug === 'minyakita' ? 'Pantau HET dan ketersediaan' : 'Lonjakan harga mungkin terjadi', instrumen: ['gpm', 'fdp'] };
  } else if (turun) {
    return { level: 'siaga', headline: 'Harga petani tertekan, fasilitasi penyerapan', instrumen: ['fdp'] };
  }
  return { level: 'aman', headline: 'Belum perlu intervensi', instrumen: [] };
}
