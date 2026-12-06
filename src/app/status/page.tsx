import type { Metadata } from 'next';
import snapshot from '@/data/cuaca-snapshot.json';
import { summary } from '@/lib/data';
import { dLong } from '@/lib/format';
import { Card, CardHead, Tag } from '@/components/ui/primitives';
import { PageHead } from '@/components/Filters';

export const metadata: Metadata = { title: 'Status data' };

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
  return (
    <div className="mx-auto max-w-[1000px] px-5 py-8 lg:px-8">
      <PageHead eyebrow="Status data" title="Dari mana angka berasal, dan seberapa baru" sub="Setiap data tampil dengan sumber, tanggal pembaruan, dan status (resmi, proksi, simulasi)." />
      <Card className="mt-6">
        <CardHead title="Sumber data" />
        <ul className="divide-y divide-line">
          {rows.map((r) => (
            <li key={r.name} className="grid gap-1 py-3.5 sm:grid-cols-12 sm:gap-4">
              <div className="sm:col-span-4">
                <b className="text-[14.5px] text-ink">{r.name}</b>
                <p className="text-[12.5px] text-ink-3">{r.src}</p>
              </div>
              <p className="text-[13px] text-ink-2 sm:col-span-4">{r.upd}</p>
              <div className="sm:col-span-4">
                <Tag tone={r.stat === 'Resmi' ? 'daun' : r.stat === 'Simulasi' ? 'padi' : 'neutral'}>{r.stat}</Tag>
                <p className="mt-1 text-[12.5px] leading-snug text-ink-3">{r.note}</p>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
