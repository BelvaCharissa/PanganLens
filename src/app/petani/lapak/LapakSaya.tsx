'use client';

import Link from 'next/link';
import { CommodityArt } from '@/components/ui/CommodityArt';
import { StatusPill, shortName, useNow } from '@/components/lapak/bits';
import { HargaPas } from '@/components/lapak/HargaPas';
import { useSession } from '@/components/session/useSession';
import { IconPlus, IconTrash } from '@/components/ui/icons';
import { Card, Skeleton, buttonClass } from '@/components/ui/primitives';
import { PageHead } from '@/components/Filters';
import { dLong, rp } from '@/lib/format';
import { statusOf } from '@/lib/lapak';
import { db, ownerIdFor, useDb } from '@/lib/store';

export default function LapakSaya() {
  const { session } = useSession();
  const d = useDb();
  const now = useNow();
  const mine = d && session?.name ? d.lapak.filter((l) => l.ownerId === ownerIdFor('petani', session.name!)) : null;

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-8 lg:px-8">
      <PageHead
        eyebrow="Lapak saya"
        title="Kelola lapak panen"
        sub="Lapak yang tersedia tampil di peta Pelaku Usaha dan masuk hitungan dampak Pemerintah. Lokasi hanya setingkat desa dan kecamatan."
        right={
          <Link href="/petani/lapak/baru" className={buttonClass('primary', 'md')}>
            <IconPlus size={18} /> Lapak baru
          </Link>
        }
      />
      <div className="mt-6 space-y-3">
        {!mine ? (
          <Skeleton className="h-32" />
        ) : mine.length === 0 ? (
          <Card className="text-center">
            <p className="text-[15px] font-semibold text-ink">Belum ada lapak.</p>
          </Card>
        ) : (
          mine.map((l) => {
            const st = statusOf(l, now);
            return (
              <Card key={l.id} className="!p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-4">
                    {l.foto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={l.foto} alt={`Foto ${shortName(l.komoditas)}`} className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
                    ) : (
                      <span className="block h-20 w-24 shrink-0 overflow-hidden rounded-2xl">
                        <CommodityArt slug={l.komoditas} />
                      </span>
                    )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[17px] font-extrabold text-ink">{shortName(l.komoditas)}</h3>
                        <StatusPill status={st} />
                        
                      </div>
                      <p className="num mt-1 text-[14px] text-ink-2">
                        {l.jumlah.toLocaleString('id-ID')} kg · {rp(l.harga)}/kg
                      </p>
                      <p className="text-[13px] text-ink-3">
                        {l.desa}, {l.kecamatan} · panen {dLong(l.tanggalPanen)}
                      </p>
                      {(st === 'tersedia' || st === 'dipesan') && <HargaPas slug={l.komoditas} harga={l.harga} className="mt-2 max-w-xl" />}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {st === 'tersedia' && (
                      <button onClick={() => db.updateLapak(l.id, { status: 'dipesan' })} className={buttonClass('secondary', 'sm')}>
                        Tandai dipesan
                      </button>
                    )}
                    {(st === 'tersedia' || st === 'dipesan') && (
                      <button onClick={() => db.updateLapak(l.id, { status: 'terjual' })} className={buttonClass('primary', 'sm')}>
                        Tandai terjual
                      </button>
                    )}
                    {st === 'dipesan' && (
                      <button onClick={() => db.updateLapak(l.id, { status: 'tersedia' })} className={buttonClass('ghost', 'sm')}>
                        Tersedia lagi
                      </button>
                    )}
                    <button onClick={() => db.removeLapak(l.id)} aria-label="Hapus lapak" className={buttonClass('ghost', 'sm', 'text-high-ink')}>
                      <IconTrash size={16} />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
