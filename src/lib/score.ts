/**
 * Skor Ketahanan Pangan 5 Pilar (PRD bagian 10).
 *
 * S_p      = sum_i w_i * clamp((x_i - b_i) / (a_i - b_i), 0, 1) * 100   (a = terbaik, b = terburuk)
 * S_total  = sum_p W_p * S_p                                            (W_p awal 0,2 sama rata)
 *
 * Fungsi di berkas ini murni (tanpa efek samping) dan diuji dengan data tetap di tests/score.test.ts.
 */

export type PillarKey = 'cukup' | 'aman' | 'bergizi' | 'merata' | 'terjangkau';
export type DataStatus = 'resmi' | 'proksi' | 'simulasi';

export interface IndicatorDef {
  key: string;
  pillar: PillarKey;
  label: string;
  unit: string;
  /** batas terburuk (b) dan terbaik (a); tetap, bukan min-maks sampel */
  worst: number;
  best: number;
  /** bobot indikator di dalam pilar (jumlah per pilar = 1) */
  weight: number;
  status: DataStatus;
  source: string;
  year: number;
  note?: string;
}

export const PILLARS: Record<PillarKey, { label: string; asp: string; blurb: string }> = {
  cukup: { label: 'Cukup', asp: 'Ketersediaan', blurb: 'Produksi dan stok memenuhi kebutuhan konsumsi.' },
  aman: { label: 'Aman', asp: 'Pemanfaatan', blurb: 'Pangan yang beredar aman dikonsumsi.' },
  bergizi: { label: 'Bergizi', asp: 'Pemanfaatan', blurb: 'Konsumsi beragam dan bebas dari masalah gizi.' },
  merata: { label: 'Merata', asp: 'Keterjangkauan (akses)', blurb: 'Pangan mudah diakses di seluruh wilayah.' },
  terjangkau: { label: 'Terjangkau', asp: 'Keterjangkauan', blurb: 'Harga pangan pokok sesuai daya beli.' },
};
export const PILLAR_KEYS = Object.keys(PILLARS) as PillarKey[];

export const BAND = [
  { key: 'prioritas', label: 'Prioritas intervensi', min: 0, color: '#d7402b', soft: '#fbe4df', ink: '#a3291a' },
  { key: 'waspada', label: 'Waspada', min: 40, color: '#e39b0b', soft: '#fcf1d6', ink: '#87570a' },
  { key: 'cukup', label: 'Cukup', min: 60, color: '#7cb342', soft: '#e9f3d9', ink: '#3f6b12' },
  { key: 'tahan', label: 'Tahan', min: 80, color: '#13753a', soft: '#d9efe0', ink: '#0a4a24' },
] as const;
export type BandKey = (typeof BAND)[number]['key'];
export const bandOf = (score: number) => [...BAND].reverse().find((b) => score >= b.min) ?? BAND[0];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Nilai satu indikator ke skala 0-100. Mendukung indikator "makin tinggi makin buruk" (best < worst). */
export function normalize(x: number, worst: number, best: number): number {
  if (best === worst) return 0;
  return clamp01((x - worst) / (best - worst)) * 100;
}

export interface PillarResult {
  key: PillarKey;
  /** null = data belum cukup (kurang dari separuh indikator tersedia) */
  score: number | null;
  available: number;
  total: number;
  /** nilai ternormalisasi per indikator (null = kosong) */
  parts: { key: string; norm: number | null; weight: number; effectiveWeight: number }[];
}

export type Values = Record<string, number | null | undefined>;

/** Skor satu pilar. Indikator kosong tidak dihitung nol: bobotnya dibagi ulang ke indikator yang ada. */
export function pillarScore(defs: IndicatorDef[], values: Values, pillar: PillarKey): PillarResult {
  const mine = defs.filter((d) => d.pillar === pillar);
  const have = mine.filter((d) => values[d.key] != null && Number.isFinite(values[d.key] as number));
  const wSum = have.reduce((s, d) => s + d.weight, 0);
  const parts = mine.map((d) => {
    const v = values[d.key];
    const ok = v != null && Number.isFinite(v);
    return {
      key: d.key,
      norm: ok ? normalize(v as number, d.worst, d.best) : null,
      weight: d.weight,
      effectiveWeight: ok && wSum > 0 ? d.weight / wSum : 0,
    };
  });
  const enough = have.length > 0 && have.length >= mine.length / 2;
  const score = enough ? parts.reduce((s, p) => s + (p.norm ?? 0) * p.effectiveWeight, 0) : null;
  return { key: pillar, score, available: have.length, total: mine.length, parts };
}

export type Weights = Record<PillarKey, number>;
export const EQUAL_WEIGHTS: Weights = { cukup: 0.2, aman: 0.2, bergizi: 0.2, merata: 0.2, terjangkau: 0.2 };

export interface TotalResult {
  total: number | null;
  pillars: Record<PillarKey, PillarResult>;
  /** jumlah pilar yang punya skor */
  covered: number;
}

/** Skor total. Pilar tanpa skor dikeluarkan dan bobot pilar lain dibagi ulang; kurang dari 3 pilar = tanpa total. */
export function totalScore(defs: IndicatorDef[], values: Values, weights: Weights = EQUAL_WEIGHTS): TotalResult {
  const pillars = Object.fromEntries(PILLAR_KEYS.map((k) => [k, pillarScore(defs, values, k)])) as Record<PillarKey, PillarResult>;
  const ok = PILLAR_KEYS.filter((k) => pillars[k].score != null);
  const wSum = ok.reduce((s, k) => s + weights[k], 0);
  const total = ok.length >= 3 && wSum > 0 ? ok.reduce((s, k) => s + (pillars[k].score as number) * (weights[k] / wSum), 0) : null;
  return { total, pillars, covered: ok.length };
}
