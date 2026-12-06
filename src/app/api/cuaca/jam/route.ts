import { NextResponse, type NextRequest } from 'next/server';
import { KECAMATAN } from '@/lib/wilayah';

export const revalidate = 3600;

/** Prakiraan per jam satu kecamatan (Open-Meteo), dikelompokkan per 2 jam di klien. Di-cache 1 jam. */
export async function GET(req: NextRequest) {
  const name = req.nextUrl.searchParams.get('kec') ?? '';
  const k = KECAMATAN.find((x) => x.name === name);
  if (!k) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const qs = new URLSearchParams({
      latitude: String(k.lat),
      longitude: String(k.lon),
      hourly: 'temperature_2m,precipitation,precipitation_probability,weather_code',
      timezone: 'Asia/Jakarta',
      forecast_days: '7',
    });
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${qs}`, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(String(res.status));
    const j = (await res.json()) as { hourly: { time: string[]; temperature_2m: number[]; precipitation: number[]; precipitation_probability: number[]; weather_code: number[] } };
    const h = j.hourly;
    return NextResponse.json({ ok: true, t: h.time, temp: h.temperature_2m, rain: h.precipitation, pop: h.precipitation_probability, code: h.weather_code });
  } catch {
    return NextResponse.json({ ok: false });
  }
}
