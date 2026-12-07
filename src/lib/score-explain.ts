import { INDICATOR_BY_KEY, type Scored } from './score-data';
import { BAND, PILLAR_KEYS, bandOf, type PillarKey } from './score';

/** Nama dan arti tiap pilar dalam bahasa sehari-hari, untuk pembaca yang baru pertama kali melihat skor. */
export const PILAR_AWAM: Record<PillarKey, { nama: string; arti: string }> = {
  cukup: { nama: 'Ketersediaan', arti: 'apakah produksi dan stok pangan cukup untuk seluruh warga' },
  aman: { nama: 'Keamanan pangan', arti: 'apakah makanan yang dijual aman dimakan (tidak basi, tidak tercemar)' },
  bergizi: { nama: 'Gizi', arti: 'apakah warga makan beragam dan bebas masalah gizi seperti stunting' },
  merata: { nama: 'Akses', arti: 'apakah pasar dan pangan mudah dijangkau dari semua desa' },
  terjangkau: { nama: 'Harga terjangkau', arti: 'apakah harga pangan pokok masih sesuai kemampuan beli warga' },
};

/** Arti tiap tingkat skor. */
export const BAND_ARTI: Record<(typeof BAND)[number]['key'], string> = {
  prioritas: 'paling rawan, perlu dibantu lebih dulu',
  waspada: 'mulai rawan, perlu diawasi',
  cukup: 'cukup baik',
  tahan: 'tahan pangan, kondisi baik',
};

const fmt = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 1 });

/** Indikator paling buruk di satu pilar, dalam kalimat (mis. "Prevalensi stunting 24%"). */
export function indikatorTerburuk(a: Scored, p: PillarKey) {
  const parts = a.result.pillars[p].parts.filter((x) => x.norm != null).sort((x, y) => (x.norm as number) - (y.norm as number));
  const w = parts[0];
  if (!w) return null;
  const def = INDICATOR_BY_KEY.get(w.key);
  const v = a.values[w.key];
  if (!def || v == null) return null;
  return { label: def.label, nilai: `${fmt(v)} ${def.unit}`, skor: Math.round(w.norm as number) };
}

/** Penjelasan kenapa satu kecamatan masuk prioritas atau tidak: skor, artinya, dan dua aspek terlemah beserta penyebabnya. */
export function alasan(a: Scored) {
  const total = a.result.total;
  if (total == null) return null;
  const band = bandOf(total);
  const lemah = PILLAR_KEYS.map((k) => ({ k, skor: a.result.pillars[k].score }))
    .filter((x): x is { k: PillarKey; skor: number } => x.skor != null)
    .sort((x, y) => x.skor - y.skor)
    .slice(0, 2)
    .map((x) => ({ ...x, ...PILAR_AWAM[x.k], penyebab: indikatorTerburuk(a, x.k) }));
  return { total: Math.round(total), band, arti: BAND_ARTI[band.key], lemah };
}
