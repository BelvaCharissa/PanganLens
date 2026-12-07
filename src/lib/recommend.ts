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

const rpx = (v: number) => `Rp${(Math.round(v / 100) * 100).toLocaleString('id-ID')}`;
const minggu = (h: number) => (h === 7 ? 'seminggu ke depan' : `${h} hari ke depan`);

/** Saran per peran dalam bahasa sehari-hari: apa yang dilakukan, dan kenapa. */
export function decide(role: RoleKey, f: PickedForecast, commodity: string): Decision {
  if (f.confidence === 'rendah') {
    return {
      action: 'Belum bisa disarankan',
      tone: 'netral',
      reason: `Harga ${commodity.toLowerCase()} ${minggu(f.horizon)} sulit diperkirakan (bisa antara ${rpx(f.lo80)} sampai ${rpx(f.hi80)}/kg). Patokan saja harga di pasar terdekat hari ini.`,
      confidence: 'rendah',
    };
  }
  const arah = f.changePct >= 0 ? 'naik' : 'turun';
  const besar = `${Math.abs(f.changePct).toFixed(1).replace('.', ',')}%`;
  const kisaran = `${rpx(f.lo80)}–${rpx(f.hi80)}/kg`;
  if (role === 'petani') {
    if (f.lo80 > f.base) return { action: 'Tahan dulu, jangan buru-buru jual', tone: 'naik', confidence: 'normal', reason: `Harga ${commodity.toLowerCase()} diperkirakan naik ${besar} ${minggu(f.horizon)} (sekitar ${kisaran}). Kalau hasil panenmu tahan lama, menjual beberapa hari lagi bisa dapat harga lebih baik.` };
    if (f.hi80 < f.base) return { action: 'Jual sekarang', tone: 'turun', confidence: 'normal', reason: `Harga ${commodity.toLowerCase()} diperkirakan turun ${besar} ${minggu(f.horizon)} (sekitar ${kisaran}). Lebih untung menjual secepatnya sebelum harga turun.` };
    return { action: 'Jual sedikit-sedikit', tone: 'tunggu', confidence: 'normal', reason: `Harga ${commodity.toLowerCase()} diperkirakan ${arah} tipis ${besar} ${minggu(f.horizon)} (sekitar ${kisaran}). Tidak perlu buru-buru, tapi juga tidak perlu menahan: jual sebagian sekarang, sisanya nanti.` };
  }
  if (role === 'usaha') {
    if (f.changePct > BIZ_THRESHOLD) return { action: 'Beli stok sekarang', tone: 'naik', confidence: 'normal', reason: `Harga ${commodity.toLowerCase()} diperkirakan naik ${besar} ${minggu(f.horizon)}. Membeli stok sekarang lebih hemat daripada menunggu.` };
    if (f.changePct < -BIZ_THRESHOLD) return { action: 'Tunda beli, harga akan turun', tone: 'turun', confidence: 'normal', reason: `Harga ${commodity.toLowerCase()} diperkirakan turun ${besar} ${minggu(f.horizon)}. Beli secukupnya untuk hari ini saja, lalu belanja stok besar setelah harga turun.` };
    return { action: 'Beli seperlunya', tone: 'tunggu', confidence: 'normal', reason: `Harga ${commodity.toLowerCase()} diperkirakan hanya ${arah} ${besar} ${minggu(f.horizon)}, jadi tidak perlu menimbun. Beli sesuai kebutuhan usahamu.` };
  }
  if (Math.abs(f.changePct) > GOV_THRESHOLD) {
    return f.changePct > 0
      ? { action: 'Waspada lonjakan', tone: 'naik', confidence: 'normal', reason: `Harga ${commodity.toLowerCase()} diperkirakan naik ${besar} ${minggu(f.horizon)}, lebih dari batas aman ${GOV_THRESHOLD}%. Siapkan operasi pasar atau pasokan cadangan.` }
      : { action: 'Waspada harga jatuh', tone: 'turun', confidence: 'normal', reason: `Harga ${commodity.toLowerCase()} diperkirakan turun ${besar} ${minggu(f.horizon)}, lebih dari batas ${GOV_THRESHOLD}%. Petani bisa merugi: bantu penyerapan hasil panen.` };
  }
  return { action: 'Pantau', tone: 'tunggu', confidence: 'normal', reason: `Harga ${commodity.toLowerCase()} diperkirakan hanya ${arah} ${besar} ${minggu(f.horizon)}, masih di bawah batas waspada ${GOV_THRESHOLD}%. Belum perlu tindakan.` };
}
