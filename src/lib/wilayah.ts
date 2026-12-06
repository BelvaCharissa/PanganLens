import kecJson from '@/data/geo/indramayu-kec.json';
import kabJson from '@/data/geo/jabar-kab.json';
import type { Feature, FeatureCollection, Geometry } from 'geojson';

/** Wilayah percontohan: Kabupaten Indramayu (31 kecamatan), dengan konteks 27 kabupaten/kota Jawa Barat. */
export const PILOT = { name: 'Kabupaten Indramayu', province: 'Jawa Barat', provinceId: 12, center: [108.25, -6.42] as [number, number] };

/** Lima komoditas demo (PRD): slug sesuai data Bapanas di aplikasi. */
export const DEMO_COMMODITIES = [
  { slug: 'beras-medium', name: 'Beras medium', short: 'Beras', lapak: true },
  { slug: 'cabai-rawit-merah', name: 'Cabai rawit merah', short: 'Cabai rawit', lapak: true },
  { slug: 'bawang-merah', name: 'Bawang merah', short: 'Bawang merah', lapak: true },
  { slug: 'telur-ayam-ras', name: 'Telur ayam ras', short: 'Telur', lapak: true },
  { slug: 'minyakita', name: 'Minyak goreng (Minyakita)', short: 'Minyak goreng', lapak: false },
] as const;
export type DemoSlug = (typeof DEMO_COMMODITIES)[number]['slug'];
export const LAPAK_COMMODITIES = DEMO_COMMODITIES.filter((c) => c.lapak);
export const demoName = (slug: string) => DEMO_COMMODITIES.find((c) => c.slug === slug)?.name ?? slug;

export type Tipologi = 'sawah' | 'pesisir' | 'kota' | 'hutan';
export interface Kecamatan {
  id: string;
  name: string;
  lon: number;
  lat: number;
  tipologi: Tipologi;
}

/** Tipologi kecamatan: dasar pembangkit data simulasi (bukan data statistik). */
const TIPOLOGI: Record<string, Tipologi> = {
  Indramayu: 'kota',
  Jatibarang: 'kota',
  Sindang: 'kota',
  Balongan: 'pesisir',
  Cantigi: 'pesisir',
  Pasekan: 'pesisir',
  Losarang: 'pesisir',
  Kandanghaur: 'pesisir',
  Sukra: 'pesisir',
  Patrol: 'pesisir',
  Anjatan: 'pesisir',
  Krangkeng: 'pesisir',
  Juntinyuat: 'pesisir',
  Karangampel: 'pesisir',
  'Kedokan Bunder': 'pesisir',
  Gantar: 'hutan',
  Terisi: 'hutan',
  Cikedung: 'hutan',
  Haurgeulis: 'hutan',
};

type KecProps = { id: string; name: string; c: [number, number] };
export const kecGeo = kecJson as unknown as FeatureCollection<Geometry, KecProps>;
export const kabGeo = kabJson as unknown as FeatureCollection<Geometry, { name: string; c: [number, number] }>;

export const KECAMATAN: Kecamatan[] = kecGeo.features
  .map((f) => ({ id: f.properties.id, name: f.properties.name, lon: f.properties.c[0], lat: f.properties.c[1], tipologi: TIPOLOGI[f.properties.name] ?? 'sawah' }))
  .sort((a, b) => a.name.localeCompare(b.name, 'id'));
export const kecByName = new Map(KECAMATAN.map((k) => [k.name, k]));

/** Titik lapak di sekitar pusat kecamatannya; tetap sama untuk satu lapak (tidak bergeser saat filter berubah) dan dekat pusat agar tidak jatuh ke laut. */
export function titikLapak(id: string, k: { lon: number; lat: number }) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  const a = ((h >>> 0) % 3600) / 3600 * Math.PI * 2;
  const r = 0.003 + (((h >>> 12) % 100) / 100) * 0.006;
  return { lon: k.lon + Math.cos(a) * r, lat: k.lat + Math.sin(a) * r };
}

/** Pembangkit acak deterministik (mulberry32) supaya data simulasi selalu sama. */
export function rng(seed: string) {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Jarak (km) antara dua titik [lon, lat]. */
export function distKm(a: [number, number], b: [number, number]) {
  const dx = (b[0] - a[0]) * 111.32 * Math.cos(((a[1] + b[1]) / 2) * (Math.PI / 180));
  const dy = (b[1] - a[1]) * 110.57;
  return Math.hypot(dx, dy);
}

export type KecFeature = Feature<Geometry, KecProps>;
