'use client';

import Link from 'next/link';
import { useNow } from '@/components/lapak/bits';
import { PanenCard } from '@/components/lapak/PanenCard';
import { useSession } from '@/components/session/useSession';
import { IconPlus } from '@/components/ui/icons';
import { Card, Skeleton, buttonClass } from '@/components/ui/primitives';
import { PageHead } from '@/components/Filters';
import { ownerIdFor, useDb } from '@/lib/store';

export default function LapakSaya() {
  const { session } = useSession();
  const d = useDb();
  const now = useNow();
  const mine = d && session?.name ? d.lapak.filter((l) => l.ownerId === ownerIdFor('petani', session.name!)) : null;

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-8 lg:px-8">
      <PageHead
        back="/petani"
        eyebrow="Hasil panen saya"
        title="Kelola hasil panen yang kamu jual"
        sub="Hasil panen yang berstatus Tersedia tampil di peta Pelaku Usaha supaya bisa dipesan. Lokasi hanya ditampilkan setingkat desa dan kecamatan."
        right={
          <Link href="/petani/lapak/baru" className={buttonClass('primary', 'md')}>
            <IconPlus size={18} /> Unggah panen
          </Link>
        }
      />
      <div className="mt-6 space-y-3">
        {!mine ? (
          <Skeleton className="h-32" />
        ) : mine.length === 0 ? (
          <Card className="text-center">
            <p className="text-[15px] font-semibold text-ink">Belum ada hasil panen yang diunggah.</p>
          </Card>
        ) : (
          mine.map((l) => <PanenCard key={l.id} l={l} now={now} lebar />)
        )}
      </div>
    </div>
  );
}
