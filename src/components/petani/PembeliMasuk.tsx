'use client';

import { SimBadge, useNow } from '@/components/lapak/bits';
import { PERMINTAAN_TAG } from '@/components/lapak/Ambil';
import { useSession } from '@/components/session/useSession';
import { artSrc } from '@/components/ui/CommodityArt';
import { Card, CardHead } from '@/components/ui/primitives';
import { PERMINTAAN_LABEL } from '@/lib/lapak';
import { db, ownerIdFor, useDb } from '@/lib/store';
import { demoName } from '@/lib/wilayah';

const waktu = (t: number, now: number) => {
  const m = Math.max(1, Math.round((now - t) / 60000));
  return m < 60 ? `${m} menit lalu` : m < 1440 ? `${Math.round(m / 60)} jam lalu` : `${Math.round(m / 1440)} hari lalu`;
};

/** Pesanan masuk dari Pelaku Usaha untuk lapak milik Petani: konfirmasi atau tolak. */
export function PembeliMasuk() {
  const { session } = useSession();
  const d = useDb();
  const now = useNow();
  if (!d || !session?.name) return null;
  const me = ownerIdFor('petani', session.name);
  const list = (d.permintaan ?? []).filter((p) => p.petaniId === me).sort((a, b) => Number(b.status === 'menunggu') - Number(a.status === 'menunggu') || b.createdAt - a.createdAt);
  const menunggu = list.filter((p) => p.status === 'menunggu').length;

  return (
    <div data-tour="pembeli">
      <Card>
        <CardHead title="Pesanan masuk" sub={menunggu ? `${menunggu} menunggu konfirmasimu` : 'Pesanan Pelaku Usaha untuk lapakmu muncul di sini'} />
        {list.length === 0 ? (
          <p className="rounded-2xl bg-sunken p-5 text-center text-[14.5px] font-semibold text-ink-2">Belum ada pesanan. Unggah panen supaya Pelaku Usaha bisa memesannya.</p>
        ) : (
          <ul className="divide-y divide-black/5">
            {list.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 py-3.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={artSrc(p.komoditas)} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="text-[15.5px] font-extrabold text-ink">{p.pembeliNama} <span className="font-semibold text-ink-2">memesan</span> {p.simulasi && <SimBadge>Contoh</SimBadge>}</p>
                  <p className="num text-[14.5px] text-ink-2">
                    {demoName(p.komoditas)} · <b className="text-ink">{p.jumlah.toLocaleString('id-ID')} kg</b> · Rp{(p.jumlah * p.harga).toLocaleString('id-ID')} · {waktu(p.createdAt, now)}
                  </p>
                </div>
                {p.status === 'menunggu' ? (
                  <div className="flex gap-2">
                    <button onClick={() => db.jawab(p.id, 'ditolak')} className="inline-flex h-11 items-center rounded-full border border-line-strong px-4 text-[14px] font-bold text-ink hover:bg-sunken">Tolak</button>
                    <button onClick={() => db.jawab(p.id, 'diterima')} className="grad-padi inline-flex h-11 items-center rounded-full px-5 text-[14px] font-extrabold">Konfirmasi</button>
                  </div>
                ) : (
                  <span className={`rounded-full px-3 py-1.5 text-[13.5px] font-extrabold ${PERMINTAAN_TAG[p.status]}`}>{PERMINTAAN_LABEL[p.status]}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
