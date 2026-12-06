'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { PageHead } from '@/components/Filters';
import { useSession } from '@/components/session/useSession';
import { IconCamera, IconInfo } from '@/components/ui/icons';
import { Button } from '@/components/ui/primitives';
import { useCommodity } from '@/lib/hooks';
import { rp } from '@/lib/format';
import { FAKE_WA, LAPAK_KOMODITAS_LIST, berlakuDari, isoDate, type Lapak, type LapakKomoditas } from '@/lib/lapak';
import { cleanPhoto } from '@/lib/photo';
import { db, ownerIdFor } from '@/lib/store';
import { KECAMATAN } from '@/lib/wilayah';

export default function LapakForm() {
  const router = useRouter();
  const { session } = useSession();
  const [k, setK] = useState<LapakKomoditas>('bawang-merah');
  const [jumlah, setJumlah] = useState('');
  const [harga, setHarga] = useState('');
  const [panen, setPanen] = useState(() => isoDate(Date.now()));
  const [kec, setKec] = useState('Sliyeg');
  const [desa, setDesa] = useState('');
  const [foto, setFoto] = useState<string | undefined>();
  const [bagi, setBagi] = useState(true);
  const [err, setErr] = useState('');
  const detail = useCommodity(k);
  const ref = detail?.provinces['12']?.kpi.last;

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      setFoto(await cleanPhoto(f));
      setErr('');
    } catch (x) {
      setErr((x as Error).message);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const j = Number(jumlah);
    const h = Number(harga);
    if (!(j > 0) || !(h > 0)) return setErr('Isi jumlah dan harga dengan angka lebih dari 0.');
    if (!desa.trim()) return setErr('Isi nama desa (lokasi hanya setingkat desa).');
    const now = Date.now();
    const lapak: Lapak = {
      id: crypto.randomUUID(),
      ownerId: ownerIdFor('petani', session?.name ?? 'Petani'),
      ownerName: session?.name ?? 'Petani',
      komoditas: k,
      jumlah: j,
      harga: h,
      tanggalPanen: panen,
      kecamatan: kec,
      desa: desa.trim(),
      foto,
      status: 'tersedia',
      createdAt: now,
      berlakuSampai: berlakuDari(panen, now),
      kontak: bagi ? FAKE_WA : '',
    };
    db.addLapak(lapak);
    router.push('/petani/lapak');
  }

  const input = 'h-11 w-full rounded-xl border border-line-strong bg-card px-3.5 text-[15px] focus:border-daun-600';
  const label = 'text-[12.5px] font-semibold text-ink-2';
  return (
    <div className="mx-auto max-w-[820px] px-5 py-8 lg:px-8">
      <PageHead eyebrow="Lapak baru" title="Unggah lapak panen" sub="Isi sekali, langsung tampil di peta pembeli. Tidak ada pembayaran di aplikasi; kesepakatan dilakukan antar pihak." />
      <form onSubmit={submit} className="mt-6 grid gap-5 rounded-[24px] bg-white ring-1 ring-black/5 shadow-[0_8px_22px_rgba(16,35,63,0.08)] p-6 shadow-[var(--shadow-card)] sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className={label}>Komoditas</span>
          <select value={k} onChange={(e) => setK(e.target.value as LapakKomoditas)} className={input}>
            {LAPAK_KOMODITAS_LIST.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={label}>Tanggal panen</span>
          <input type="date" value={panen} onChange={(e) => setPanen(e.target.value)} required className={input} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={label}>Jumlah (kg)</span>
          <input inputMode="numeric" value={jumlah} onChange={(e) => setJumlah(e.target.value.replace(/\D/g, ''))} placeholder="mis. 800" required className={input} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={label}>Harga per kg (Rp)</span>
          <input inputMode="numeric" value={harga} onChange={(e) => setHarga(e.target.value.replace(/\D/g, ''))} placeholder={ref ? String(Math.round(ref / 100) * 100) : ''} required className={input} />
          {ref && (
            <span className="text-[12px] text-ink-3">
              Harga pas {rp(Math.round(ref * 0.97 / 100) * 100)}–{rp(Math.round(ref * 1.05 / 100) * 100)}/kg (acuan Jawa Barat {rp(ref)}){' '}
              <button type="button" onClick={() => setHarga(String(Math.round(ref / 100) * 100))} className="font-bold text-daun-700 hover:underline">
                pakai
              </button>
            </span>
          )}
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={label}>Kecamatan</span>
          <select value={kec} onChange={(e) => setKec(e.target.value)} className={input}>
            {KECAMATAN.map((c) => (
              <option key={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={label}>Desa</span>
          <input value={desa} onChange={(e) => setDesa(e.target.value)} maxLength={60} placeholder="mis. Sliyeg Lor" required className={input} />
        </label>
        <div className="sm:col-span-2">
          <span className={label}>Foto (opsional)</span>
          <label className="mt-1.5 flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-line-strong p-4 hover:border-daun-600">
            {foto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={foto} alt="Pratinjau foto lapak" className="h-20 w-20 rounded-xl object-cover" />
            ) : (
              <span className="grid h-20 w-20 place-items-center rounded-xl bg-sunken text-ink-3">
                <IconCamera size={26} />
              </span>
            )}
            <span className="text-[13.5px] text-ink-2">
              Ketuk untuk memilih foto. Foto diperkecil dan data lokasi (EXIF) dibuang otomatis.
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={pick} className="sr-only" />
            </span>
          </label>
        </div>
        <label className="flex items-start gap-3 sm:col-span-2">
          <input type="checkbox" checked={bagi} onChange={(e) => setBagi(e.target.checked)} className="mt-1 h-5 w-5 accent-[#13753a]" />
          <span className="text-[13.5px] leading-relaxed text-ink-2">Bagikan tombol WhatsApp ke Pelaku Usaha. Kontak hanya dibagikan atas pilihanmu; Pemerintah tidak melihat kontak. (Pada demo ini nomor yang dipakai tiruan.)</span>
        </label>
        {err && (
          <p role="alert" className="rounded-xl bg-high-soft px-3.5 py-2.5 text-[13.5px] font-semibold text-high-ink sm:col-span-2">
            {err}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <Button type="submit" size="lg">
            Unggah lapak
          </Button>
          <span className="inline-flex items-center gap-1.5 text-[12.5px] text-ink-3">
            <IconInfo size={14} /> Lapak berlaku 7 hari lalu kedaluwarsa otomatis.
          </span>
        </div>
      </form>
    </div>
  );
}
