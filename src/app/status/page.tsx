import type { Metadata } from 'next';
import snapshot from '@/data/cuaca-snapshot.json';
import { summary } from '@/lib/data';
import { dLong } from '@/lib/format';
import { Tag } from '@/components/ui/primitives';
import { PublicPage } from '@/components/ui/PublicPage';

export const metadata: Metadata = { title: 'Status Data' };

export default function Page() {
  const rows = [
    { name: 'Harga pangan (riwayat & model)', src: 'Panel Harga Pangan, Badan Pangan Nasional', upd: `${dLong(summary.dataEnd)} (snapshot di repositori)`, stat: 'Resmi', note: `Model dilatih ${dLong(summary.generatedAt.slice(0, 10))}; model yang kalah dari baseline otomatis diganti baseline berlabel.` },
    { name: 'Harga hari ini', src: 'Bapanas, diambil langsung dari peramban', upd: 'Saat halaman dibuka (cache 30 menit)', stat: 'Resmi', note: 'Bila gagal, tampil snapshot terakhir berlabel tanggal.' },
    { name: 'Cuaca 7 hari per kecamatan', src: 'Open-Meteo', upd: `Cache 1 jam di server; cadangan ${new Date(snapshot.fetchedAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}`, stat: 'Proksi', note: 'Belum memakai BMKG; bila Open-Meteo gagal tampil data terakhir dengan label waktu.' },
    { name: 'Peringatan dini cuaca', src: 'BMKG, feed nowcast resmi', upd: 'Cache 10 menit di server', stat: 'Resmi', note: 'Disaring untuk Jawa Barat dan nama kecamatan Indramayu. Prakiraan per desa BMKG menolak klien otomatis (403), jadi belum dipakai.' },
    { name: 'Skor ketahanan pangan', src: 'Harga Bapanas (resmi) + indikator lain', upd: 'Dihitung saat halaman dibuka', stat: 'Sebagian simulasi', note: 'Indikator simulasi diberi label di setiap angka.' },
    { name: 'Lapak panen & pelaku pangan', src: 'Pengguna aplikasi dan data contoh', upd: 'Langsung', stat: 'Simulasi', note: 'Disimpan di perangkat pengguna; contoh berlabel.' },
    { name: 'Batas wilayah', src: 'geoBoundaries (BPS, CC BY 3.0 IGO); batas kecamatan data terbuka', upd: 'Statis', stat: 'Resmi', note: 'Disederhanakan agar ringan.' },
  ];
  const hitung = (k: string) => rows.filter((r) => r.stat === k).length;
  return (
    <PublicPage eyebrow="Status data" title="Dari mana angka berasal, dan seberapa baru" sub="Setiap data tampil dengan sumber, tanggal pembaruan, dan status (resmi, proksi, simulasi).">
      <ul className="flex flex-wrap justify-center gap-2.5" aria-label="Ringkasan status">
        {[['Resmi', 'Dari sumber pemerintah', 'daun'], ['Proksi', 'Pendekatan, belum resmi', 'neutral'], ['Sebagian simulasi', 'Sebagian angka contoh', 'padi'], ['Simulasi', 'Data contoh berlabel', 'padi']].map(([k, d, tone]) => (
          <li key={k} className="inline-flex items-center gap-2 rounded-full bg-white/85 py-1.5 pl-2 pr-4 text-[14px] font-bold text-[#12301f] shadow-[0_8px_20px_rgba(40,80,40,0.1)] ring-1 ring-white backdrop-blur">
            <Tag tone={tone as 'daun' | 'neutral' | 'padi'}>{k}</Tag>
            <span className="font-semibold text-ink-2">{d} · <b className="num text-[#12301f]">{hitung(k)}</b></span>
          </li>
        ))}
      </ul>
      <ol className="mt-6 grid gap-5 md:grid-cols-2">
        {rows.map((r, i) => (
          <li key={r.name} className="lift flex flex-col rounded-[26px] bg-white/85 p-6 shadow-[0_12px_30px_rgba(40,80,40,0.12)] ring-1 ring-white backdrop-blur">
            <div className="flex items-start justify-between gap-3">
              <span className="num grid h-10 w-10 shrink-0 place-items-center rounded-full bg-daun-700 text-[15px] font-extrabold text-white" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
              <Tag tone={r.stat === 'Resmi' ? 'daun' : r.stat === 'Simulasi' || r.stat === 'Sebagian simulasi' ? 'padi' : 'neutral'}>{r.stat}</Tag>
            </div>
            <h2 className="mt-4 text-[18px] font-extrabold leading-snug text-[#12301f]">{r.name}</h2>
            <p className="mt-1 text-[14.5px] leading-snug text-ink-2">{r.src}</p>
            <dl className="mt-4 space-y-1 border-t border-black/5 pt-3 text-[14.5px]">
              <dt className="text-[13px] font-bold text-ink-3">Pembaruan</dt>
              <dd className="font-semibold text-[#12301f]">{r.upd}</dd>
            </dl>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">{r.note}</p>
          </li>
        ))}
      </ol>
    </PublicPage>
  );
}
