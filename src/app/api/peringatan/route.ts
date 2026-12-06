import { NextResponse } from 'next/server';
import { KECAMATAN } from '@/lib/wilayah';

export const revalidate = 600;

export interface Peringatan {
  title: string;
  link: string;
  /** teks ringkas: waktu dan dampak */
  summary: string;
  /** kecamatan Indramayu yang disebut di peringatan */
  kecamatan: string[];
  jabar: boolean;
}

const tag = (s: string, t: string) => s.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`))?.[1]?.replace(/<!\[CDATA\[|\]\]>/g, '').trim() ?? '';

/** Peringatan dini cuaca resmi BMKG (RSS nowcast), disaring untuk Jawa Barat dan kecamatan Indramayu. Cache 10 menit. */
export async function GET() {
  try {
    const res = await fetch('https://www.bmkg.go.id/alerts/nowcast/id', { next: { revalidate: 600 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(String(res.status));
    const xml = await res.text();
    const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1]);
    const all = items.map((it) => {
      const desc = tag(it, 'description');
      const upper = desc.toUpperCase();
      return {
        title: tag(it, 'title'),
        link: tag(it, 'link'),
        summary: desc.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 2).join(' '),
        kecamatan: KECAMATAN.filter((k) => upper.includes(k.name.toUpperCase())).map((k) => k.name),
        jabar: tag(it, 'title').includes('Jawa Barat'),
      } satisfies Peringatan;
    });
    const relevan = all.filter((a) => a.jabar || (a.kecamatan.length > 0 && a.title.includes('Jawa')));
    return NextResponse.json({ ok: true, fetchedAt: new Date().toISOString(), total: all.length, items: relevan });
  } catch {
    return NextResponse.json({ ok: false, fetchedAt: new Date().toISOString(), total: 0, items: [] });
  }
}
