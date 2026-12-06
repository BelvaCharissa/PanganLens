import type { CommodityDetail, ForecastPoint } from './types';

/**
 * Pemilihan model terhadap baseline dan aturan rekomendasi per peran (PRD bagian 9).
 * Semua fungsi murni dan diuji di tests/recommend.test.ts.
 */

const Z80 = 1.2816;
const Z95 = 1.96;

export interface PickedForecast {
  horizon: number;
  base: number;
  mid: number;
  lo80: number;
  hi80: number;
  lo95: number;
  hi95: number;
  /** model dipakai hanya bila mengalahkan baseline pada backtest */
  source: 'model' | 'baseline';
  mapeModel: number | null;
  mapeBaseline: number | null;
  /** interval lebar atau data kurang = keyakinan rendah, tanpa saran tegas */
  confidence: 'normal' | 'rendah';
  changePct: number;
}

/** Interval lebih lebar dari ini (rentang 80% / harga) dianggap keyakinan rendah. */
export const WIDE_INTERVAL = 0.2;

export function pickForecast(
  last: number,
  fc: ForecastPoint[] | null,
  metrics: CommodityDetail['metrics'],
  horizon: number,
): PickedForecast | null {
  const m = metrics[String(horizon)];
  const p = fc?.[horizon - 1];
  const mapeModel = m?.mape_model ?? null;
  const mapeBaseline = m?.mape_naive ?? null;
  const modelWins = p != null && mapeModel != null && mapeBaseline != null && mapeModel < mapeBaseline;

  let mid: number;
  let half80: number;
  let source: 'model' | 'baseline';
  if (modelWins && p) {
    mid = p[0];
    half80 = Math.max(p[0] - p[1], p[2] - p[0]);
    source = 'model';
  } else if (mapeBaseline != null) {
    // baseline naif: harga tetap; sebaran galat ditaksir dari MAPE baseline (|e| rata-rata ≈ 0,8 sigma)
    mid = last;
    half80 = last * (mapeBaseline / 100 / 0.8) * Z80;
    source = 'baseline';
  } else {
    return null;
  }
  const half95 = half80 * (Z95 / Z80);
  const wide = (2 * half80) / last > WIDE_INTERVAL;
  return {
    horizon,
    base: last,
    mid,
    lo80: mid - half80,
    hi80: mid + half80,
    lo95: mid - half95,
    hi95: mid + half95,
    source,
    mapeModel,
    mapeBaseline,
    confidence: wide || (m?.n ?? 0) < 100 ? 'rendah' : 'normal',
    changePct: (mid / last - 1) * 100,
  };
}

export type RoleKey = 'petani' | 'usaha' | 'pemerintah';
export interface Decision {
  /** judul pendek kartu "Keputusan hari ini" */
  action: string;
  tone: 'naik' | 'turun' | 'tunggu' | 'netral';
  reason: string;
  confidence: 'normal' | 'rendah';
}

export const GOV_THRESHOLD = 10;
export const BIZ_THRESHOLD = 10;

const fmtPct = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(1).replace('.', ',')}%`;

export function decide(role: RoleKey, f: PickedForecast, commodity: string): Decision {
  const basis = f.source === 'model' ? 'model prediksi' : 'baseline (model belum mengalahkan harga tetap)';
  if (f.confidence === 'rendah') {
    return {
      action: 'Keyakinan rendah',
      tone: 'netral',
      reason: `Rentang prediksi ${commodity} ${f.horizon} hari terlalu lebar untuk saran tegas (${basis}). Pantau harga harian dan putuskan dengan harga pasar terdekat.`,
      confidence: 'rendah',
    };
  }
  const ch = fmtPct(f.changePct);
  if (role === 'petani') {
    if (f.lo80 > f.base) return { action: 'Tahan atau tunda jual', tone: 'naik', confidence: 'normal', reason: `Batas bawah rentang 80% (${Math.round(f.lo80).toLocaleString('id-ID')}) masih di atas harga sekarang; prediksi ${ch} dalam ${f.horizon} hari.` };
    if (f.hi80 < f.base) return { action: 'Jual lebih awal', tone: 'turun', confidence: 'normal', reason: `Batas atas rentang 80% (${Math.round(f.hi80).toLocaleString('id-ID')}) di bawah harga sekarang; prediksi ${ch} dalam ${f.horizon} hari.` };
    return { action: 'Jual bertahap', tone: 'tunggu', confidence: 'normal', reason: `Harga sekarang masih di dalam rentang 80% prediksi (${ch} dalam ${f.horizon} hari). Tidak ada sinyal kuat untuk menahan atau terburu-buru.` };
  }
  if (role === 'usaha') {
    if (f.changePct > BIZ_THRESHOLD) return { action: 'Beli stok sekarang', tone: 'naik', confidence: 'normal', reason: `Harga diprediksi naik ${ch} dalam ${f.horizon} hari (di atas ambang ${BIZ_THRESHOLD}%).` };
    if (f.changePct < -BIZ_THRESHOLD) return { action: 'Tunggu', tone: 'turun', confidence: 'normal', reason: `Harga diprediksi turun ${ch} dalam ${f.horizon} hari (melewati ambang ${BIZ_THRESHOLD}%).` };
    return { action: 'Beli seperlunya', tone: 'tunggu', confidence: 'normal', reason: `Perubahan prediksi ${ch} dalam ${f.horizon} hari masih di bawah ambang ${BIZ_THRESHOLD}%.` };
  }
  if (Math.abs(f.changePct) > GOV_THRESHOLD) {
    return f.changePct > 0
      ? { action: 'Waspada lonjakan', tone: 'naik', confidence: 'normal', reason: `Prediksi ${ch} dalam ${f.horizon} hari melewati ambang ${GOV_THRESHOLD}%. Siapkan operasi pasar atau pasokan penyangga.` }
      : { action: 'Waspada harga jatuh', tone: 'turun', confidence: 'normal', reason: `Prediksi ${ch} dalam ${f.horizon} hari melewati ambang ${GOV_THRESHOLD}%. Lindungi harga di tingkat petani.` };
  }
  return { action: 'Pantau', tone: 'tunggu', confidence: 'normal', reason: `Perubahan prediksi ${ch} dalam ${f.horizon} hari masih di bawah ambang ${GOV_THRESHOLD}%.` };
}
