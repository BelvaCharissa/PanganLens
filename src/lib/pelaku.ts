import { KECAMATAN, rng, type Kecamatan } from './wilayah';

export type PelakuTipe = 'pasar' | 'umkm' | 'koperasi' | 'toko-tani' | 'bank-pangan';
export const PELAKU_TIPE: Record<PelakuTipe, { label: string; color: string }> = {
  pasar: { label: 'Pasar', color: '#2563a8' },
  umkm: { label: 'UMKM olahan', color: '#c2410c' },
  koperasi: { label: 'Koperasi tani', color: '#7c3aed' },
  'toko-tani': { label: 'Toko tani', color: '#0f766e' },
  'bank-pangan': { label: 'Bank pangan', color: '#be185d' },
};

export interface Pelaku {
  id: string;
  name: string;
  tipe: PelakuTipe;
  kecamatan: string;
  lon: number;
  lat: number;
}

const UMKM = ['Keripik Singkong', 'Olahan Ikan Asin', 'Dapur Katering', 'Warung Makan', 'Kue Basah', 'Sambal Rumahan'];

/** Pelaku pangan SIMULASI (nama dan titik fiktif, tersebar di tiap kecamatan). Wajib berlabel simulasi di UI. */
function build(): Pelaku[] {
  const out: Pelaku[] = [];
  const jitter = (r: () => number, k: Kecamatan, spread: number): [number, number] => [k.lon + (r() - 0.5) * spread, k.lat + (r() - 0.5) * spread];
  for (const k of KECAMATAN) {
    const r = rng(`pelaku-${k.name}`);
    const add = (tipe: PelakuTipe, name: string, spread = 0.07) => {
      const [lon, lat] = jitter(r, k, spread);
      out.push({ id: `pl-${out.length}`, name, tipe, kecamatan: k.name, lon: +lon.toFixed(4), lat: +lat.toFixed(4) });
    };
    add('pasar', `Pasar ${k.name}`, 0.03);
    add('toko-tani', `Toko Tani ${k.name} Makmur`);
    if (r() < 0.55 || k.tipologi === 'sawah') add('koperasi', `Koperasi Tani ${k.name}`);
    const n = k.tipologi === 'kota' ? 3 : 1 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++) add('umkm', `${UMKM[Math.floor(r() * UMKM.length)]} ${k.name}`);
  }
  for (const nm of ['Indramayu', 'Jatibarang', 'Haurgeulis']) {
    const k = KECAMATAN.find((x) => x.name === nm);
    if (k) out.push({ id: `pl-${out.length}`, name: `Bank Pangan ${nm}`, tipe: 'bank-pangan', kecamatan: k.name, lon: k.lon + 0.012, lat: k.lat + 0.01 });
  }
  return out;
}
export const PELAKU: Pelaku[] = build();
