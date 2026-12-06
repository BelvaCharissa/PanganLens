import { NextResponse } from 'next/server';
import snapshot from '@/data/cuaca-snapshot.json';
import { KECAMATAN } from '@/lib/wilayah';
import type { CuacaHari, CuacaResponse } from '@/lib/cuaca';

export const revalidate = 3600;

/** Prakiraan 7 hari per kecamatan dari Open-Meteo, di-cache 1 jam di server. Bila gagal, kirim data terakhir berlabel waktu. */
export async function GET() {
  try {
    const qs = new URLSearchParams({
      latitude: KECAMATAN.map((k) => k.lat).join(','),
      longitude: KECAMATAN.map((k) => k.lon).join(','),
      daily: 'precipitation_sum,precipitation_probability_max,temperature_2m_max,temperature_2m_min,weather_code,wind_speed_10m_max',
      timezone: 'Asia/Jakarta',
      forecast_days: '7',
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${qs}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(String(res.status));
    const arr = (await res.json()) as { daily: { time: string[]; precipitation_sum: number[]; precipitation_probability_max: number[]; temperature_2m_max: number[]; temperature_2m_min: number[]; weather_code: number[]; wind_speed_10m_max: number[] } }[];
    if (!Array.isArray(arr) || arr.length !== KECAMATAN.length) throw new Error('bentuk tidak sesuai');
    const kec: Record<string, CuacaHari[]> = {};
    KECAMATAN.forEach((k, i) => {
      const d = arr[i].daily;
      kec[k.name] = d.time.map((date, j) => ({
        date,
        rain: d.precipitation_sum[j] ?? 0,
        pop: d.precipitation_probability_max[j] ?? 0,
        tmax: d.temperature_2m_max[j],
        tmin: d.temperature_2m_min[j],
        code: d.weather_code[j],
        wind: d.wind_speed_10m_max[j],
      }));
    });
    const body: CuacaResponse = { fetchedAt: new Date().toISOString(), source: 'Open-Meteo', stale: false, kec };
    return NextResponse.json(body);
  } catch {
    const body: CuacaResponse = { ...(snapshot as unknown as Omit<CuacaResponse, 'stale'>), stale: true };
    return NextResponse.json(body);
  }
}
