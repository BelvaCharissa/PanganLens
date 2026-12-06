export interface CuacaHari {
  date: string;
  /** curah hujan harian (mm) */
  rain: number;
  /** peluang hujan tertinggi (%) */
  pop: number;
  tmax: number;
  tmin: number;
  /** kode cuaca WMO */
  code: number;
  /** kecepatan angin maksimum (km/jam) */
  wind: number;
}
export interface CuacaResponse {
  fetchedAt: string;
  source: string;
  /** true = sumber luar gagal, ini data terakhir yang tersimpan */
  stale: boolean;
  kec: Record<string, CuacaHari[]>;
}

/** Kondisi cuaca dalam bahasa awam. */
/** Nama berkas ilustrasi cuaca untuk kondisi tertentu. */
export function cuacaArt(code: number, rain: number): 'w-cerah' | 'w-berawan' | 'w-hujan' | 'w-petir' {
  if (code >= 95) return 'w-petir';
  const k = kondisi(code, rain).tone;
  return k === 'cerah' ? 'w-cerah' : k === 'berawan' ? 'w-berawan' : 'w-hujan';
}

export function kondisi(code: number, rain: number): { label: string; tone: 'cerah' | 'berawan' | 'hujan' | 'lebat' } {
  if (code >= 95) return { label: 'Hujan petir', tone: 'lebat' };
  if (rain >= 50) return { label: 'Hujan sangat lebat', tone: 'lebat' };
  if (rain >= 20 || code === 65 || code === 82) return { label: 'Hujan lebat', tone: 'lebat' };
  if (rain >= 5 || (code >= 61 && code <= 67) || (code >= 80 && code <= 81)) return { label: 'Hujan', tone: 'hujan' };
  if (rain >= 1 || (code >= 51 && code <= 57)) return { label: 'Hujan ringan', tone: 'hujan' };
  if (code <= 1) return { label: 'Cerah', tone: 'cerah' };
  if (code === 2) return { label: 'Cerah berawan', tone: 'berawan' };
  return { label: 'Berawan', tone: 'berawan' };
}

/** Peringatan cuaca ekstrem sederhana: hujan harian lebat, hujan beruntun, atau angin kencang. */
export function peringatan(days: CuacaHari[]): string[] {
  const out: string[] = [];
  const lebat = days.find((d) => d.rain >= 50);
  if (lebat) out.push(`Hujan sangat lebat (±${Math.round(lebat.rain)} mm) diperkirakan pada ${lebat.date}. Waspada banjir di sawah dan jalan desa.`);
  const total = days.reduce((s, d) => s + d.rain, 0);
  if (!lebat && total >= 150) out.push(`Total hujan 7 hari ±${Math.round(total)} mm, cukup tinggi. Pastikan saluran drainase lancar.`);
  const angin = days.find((d) => d.wind >= 40);
  if (angin) out.push(`Angin kencang (±${Math.round(angin.wind)} km/jam) pada ${angin.date}. Amankan tanaman muda dan kandang.`);
  return out;
}
