import type { DemoSlug } from './wilayah';

/**
 * Jendela tanam berbasis musim dan curah hujan (PRD D7). Kalender di sini adalah pola umum
 * pesisir utara Jawa Barat, bukan kalender tanam resmi; periksa kalender tanam terpadu Kementerian Pertanian.
 */
export interface Fase {
  label: string;
  /** bulan 1-12 */
  months: number[];
  need: 'basah' | 'kering';
}
export interface Tanam {
  /** slug komoditas demo, atau 'jagung' (palawija, tidak dijual di lapak) */
  slug: DemoSlug | 'jagung';
  name: string;
  fase: Fase[];
}

export const KALENDER: Tanam[] = [
  {
    slug: 'beras-medium',
    name: 'Padi',
    fase: [
      { label: 'Tanam musim hujan (rendeng)', months: [11, 12, 1], need: 'basah' },
      { label: 'Tanam musim kemarau (gadu)', months: [3, 4], need: 'basah' },
    ],
  },
  { slug: 'bawang-merah', name: 'Bawang merah', fase: [{ label: 'Tanam musim kemarau', months: [5, 6, 7, 8], need: 'kering' }] },
  { slug: 'cabai-rawit-merah', name: 'Cabai rawit', fase: [{ label: 'Tanam awal kemarau', months: [4, 5, 6], need: 'kering' }] },
  {
    slug: 'jagung',
    name: 'Jagung',
    fase: [
      { label: 'Tanam palawija setelah panen padi rendeng', months: [3, 4], need: 'basah' },
      { label: 'Tanam lahan kering awal musim hujan', months: [10, 11], need: 'basah' },
    ],
  },
];

export type Jendela = 'sekarang' | 'segera' | 'tunggu' | 'hindari';
export interface JendelaTanam {
  name: string;
  status: Jendela;
  title: string;
  detail: string;
}

/** Bulan terdekat berikutnya yang masuk jendela tanam (0 = bulan ini). */
function bulanKeJendela(month: number, months: number[]) {
  for (let i = 0; i < 12; i++) if (months.includes(((month - 1 + i) % 12) + 1)) return i;
  return 12;
}

/** Saran jendela tanam dari bulan berjalan dan total hujan 7 hari ke depan (mm). */
export function jendelaTanam(month: number, rain7: number): JendelaTanam[] {
  return KALENDER.map((t) => {
    const nearest = t.fase
      .map((f) => ({ f, gap: bulanKeJendela(month, f.months) }))
      .sort((a, b) => a.gap - b.gap)[0];
    const { f, gap } = nearest;
    const basah = rain7 >= 40;
    const kering = rain7 < 15;
    if (gap === 0) {
      if (f.need === 'basah' && kering) return { name: t.name, status: 'tunggu' as const, title: 'Musim tanam, tunggu hujan', detail: `${f.label}. Hujan 7 hari ke depan baru ±${Math.round(rain7)} mm, tunggu hujan pertama yang merata sebelum menyemai.` };
      if (f.need === 'kering' && basah) return { name: t.name, status: 'hindari' as const, title: 'Hujan terlalu banyak', detail: `${f.label}. Hujan 7 hari ke depan ±${Math.round(rain7)} mm berisiko penyakit busuk dan genangan; tunda atau siapkan bedengan tinggi.` };
      return { name: t.name, status: 'sekarang' as const, title: 'Waktu tanam', detail: `${f.label}. Hujan 7 hari ke depan ±${Math.round(rain7)} mm, sesuai kebutuhan.` };
    }
    if (gap <= 2) return { name: t.name, status: 'segera' as const, title: `Siapkan lahan, tanam ${gap} bulan lagi`, detail: `${f.label} dimulai ${gap} bulan lagi. Mulai siapkan benih dan saluran air.` };
    return { name: t.name, status: 'tunggu' as const, title: 'Belum musimnya', detail: `${f.label} berikutnya sekitar ${gap} bulan lagi.` };
  });
}
