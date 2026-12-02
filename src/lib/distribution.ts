import type { CommodityDetail, Province } from './types';

export interface DistParams {
  costPer100km: number; // Rp per kg per 100 km jalan darat
  seaSurcharge: number; // Rp per kg bila beda pulau (penyeberangan/kapal)
  fixedCost: number; // Rp per pengiriman (bongkar muat, retribusi)
  volumeKg: number;
  buyLevel: 'konsumen' | 'produsen';
}

export const DEFAULT_DIST: DistParams = { costPer100km: 150, seaSurcharge: 900, fixedCost: 1_500_000, volumeKg: 2000, buyLevel: 'konsumen' };

export function haversineKm(a: Pick<Province, 'lat' | 'lon'>, b: Pick<Province, 'lat' | 'lon'>) {
  const R = 6371;
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export interface SupplierOption {
  province: Province;
  buyPrice: number;
  distanceKm: number;
  sea: boolean;
  transportPerKg: number;
  landedPerKg: number;
  savingPerKg: number;
  savingTotal: number;
  savingPct: number;
  forecast7: number | null;
}

export const lastValue = (arr: (number | null)[] | null | undefined) => {
  if (!arr) return null;
  for (let i = arr.length - 1; i >= 0; i--) if (arr[i] != null) return arr[i] as number;
  return null;
};

/** Peringkat provinsi pemasok untuk tujuan tertentu, berdasarkan selisih bersih per kg. */
export function rankSuppliers(detail: CommodityDetail, provinces: Province[], destId: number, p: DistParams): SupplierOption[] {
  const dest = provinces.find((x) => x.id === destId);
  const destSeries = detail.provinces[String(destId)];
  if (!dest || !destSeries) return [];
  const destPrice = destSeries.kpi.last;
  const out: SupplierOption[] = [];
  for (const prov of provinces) {
    if (prov.id === destId) continue;
    const s = detail.provinces[String(prov.id)];
    if (!s) continue;
    let buy = s.kpi.last;
    if (p.buyLevel === 'produsen') {
      const lp = lastValue(s.producer);
      if (!lp) continue;
      buy = lp;
    }
    const road = haversineKm(prov, dest) * 1.3;
    const sea = prov.island !== dest.island;
    const transport = (road / 100) * p.costPer100km + (sea ? p.seaSurcharge : 0) + p.fixedCost / Math.max(1, p.volumeKg);
    const landed = buy + transport;
    const saving = destPrice - landed;
    out.push({
      province: prov,
      buyPrice: buy,
      distanceKm: road,
      sea,
      transportPerKg: transport,
      landedPerKg: landed,
      savingPerKg: saving,
      savingTotal: saving * p.volumeKg,
      savingPct: (saving / destPrice) * 100,
      forecast7: s.forecast ? s.forecast[6][0] : null,
    });
  }
  return out.sort((a, b) => b.savingPerKg - a.savingPerKg);
}
