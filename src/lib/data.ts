import summaryJson from '@/data/summary.json';
import type { CommodityDetail, Province, Summary } from './types';

export const summary = summaryJson as unknown as Summary;

export const provinceById = new Map<number, Province>(summary.provinces.map((p) => [p.id, p]));
export const commodityBySlug = new Map(summary.commodities.map((c) => [c.slug, c]));

export const DEFAULT_COMMODITY = 'cabai-merah-keriting';
export const DEFAULT_PROVINCE = summary.provinces.find((p) => p.name === 'Jawa Barat')?.id ?? summary.provinces[0]?.id ?? 0;

/** Muat detail satu komoditas (chunk JSON terpisah, dimuat sesuai kebutuhan; dipakai di server & klien). */
export async function loadCommodity(slug: string): Promise<CommodityDetail> {
  const safe = commodityBySlug.has(slug) ? slug : DEFAULT_COMMODITY;
  const mod = await import(`@/data/c/${safe}.json`);
  return (mod.default ?? mod) as CommodityDetail;
}

export const provName = (id: number | string) => provinceById.get(Number(id))?.name ?? `Provinsi ${id}`;

export function sortedProvinces() {
  return [...summary.provinces].sort((a, b) => a.name.localeCompare(b.name, 'id'));
}
