'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import AreaMap from '@/components/map/AreaMap';
import { useNow } from '@/components/lapak/bits';
import { KpiShortcuts } from '@/components/role/KpiShortcuts';
import { BackButton } from '@/components/ui/BackButton';
import { IconArrowLeft, IconArrowRight, IconCheck } from '@/components/ui/icons';
import { Card, CardHead, Skeleton, buttonClass } from '@/components/ui/primitives';
import { PILAR_GAYA, PROGRAM, TAHAP, buatBantuan, programBy, tahapIndex, type Bantuan, type TahapKey } from '@/lib/bantuan';
import { isActive } from '@/lib/lapak';
import { BAND, bandOf, type PillarKey } from '@/lib/score';
import { bandColor, kecamatanAreas, scoreAll } from '@/lib/score-data';
import { BAND_ARTI, PILAR_AWAM, alasan } from '@/lib/score-explain';
import { db, useDb } from '@/lib/store';
import { distKm, kecByName } from '@/lib/wilayah';

const ton = (kg: number) => (kg / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 });
function rpKata(v: number) {
  if (v >= 1e9) return `Rp${(v / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 })} miliar`;
  if (v >= 1e6) return `Rp${(v / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} juta`;
  return `Rp${Math.round(v).toLocaleString('id-ID')}`;
}
const tgl = (t: number) => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

/** Tahap penyaluran seperti melacak paket: yang sudah lewat terisi, tahap sekarang ditandai. */
function Tahapan({ tahap, riwayat, compact = false }: { tahap: TahapKey; riwayat?: Bantuan['riwayat']; compact?: boolean }) {
  const at = tahapIndex(tahap);
  return (
    <ol className="grid grid-cols-5 gap-1.5" aria-label={`Tahap sekarang: ${TAHAP[at].label}`}>
      {TAHAP.map((t, i) => {
        const lewat = i <= at;
        const kapan = riwayat?.find((r) => r.tahap === t.key)?.at;
        return (
          <li key={t.key} className="min-w-0">
            <span className="flex items-center gap-1.5">
              <span aria-hidden className={`num grid h-7 w-7 shrink-0 place-items-center rounded-full text-[13px] font-extrabold ${lewat ? (i === TAHAP.length - 1 ? 'bg-[#1f9d55] text-white' : 'bg-daun-700 text-white') : 'bg-sunken text-ink-3'}`}>{i < at || tahap === 'disalurkan' ? <IconCheck size={14} /> : i + 1}</span>
              <span className={`block h-2 flex-1 rounded-full ${lewat ? (i === TAHAP.length - 1 ? 'bg-[#1f9d55]' : 'bg-daun-700') : 'bg-sunken'}`} />
            </span>
            {!compact && (
              <span className={`mt-1.5 block text-[12px] leading-tight ${i === at ? 'font-extrabold text-ink' : lewat ? 'font-semibold text-ink-2' : 'text-ink-3'}`}>
                {t.label}
                {kapan && <span className="num block font-normal text-ink-3">{tgl(kapan)}</span>}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Bantuan wilayah (Pemerintah): satu tempat untuk melihat skor semua kecamatan di peta, memilih bantuan
 * yang cocok dengan aspek paling lemah, mengusulkannya, lalu melacaknya sampai diterima warga.
 */
export default function BantuanView() {
  const router = useRouter();
  const awal = useSearchParams().get('k');
  const d = useDb();
  const now = useNow();
  const semua = useMemo(() => scoreAll(kecamatanAreas()), []);
  const urut = useMemo(() => semua.filter((s) => s.result.total != null).sort((a, b) => (a.result.total as number) - (b.result.total as number)), [semua]);
  const [sel, setSel] = useState<string | null>(awal && kecByName.has(awal) ? awal : null);
  const [prog, setProg] = useState<string | null>(null);
  const [jumlah, setJumlah] = useState('');
  const [catatan, setCatatan] = useState('');
  const [baru, setBaru] = useState<string | null>(null);
  const [saring, setSaring] = useState<'semua' | 'kec'>('semua');
  const [legenda, setLegenda] = useState(true);

  const bantuan = useMemo(() => d?.bantuan ?? [], [d]);
  const berjalanPer = useMemo(() => {
    const m = new Map<string, number>();
    bantuan.filter((b) => b.tahap !== 'disalurkan').forEach((b) => m.set(b.kecamatan, (m.get(b.kecamatan) ?? 0) + 1));
    return m;
  }, [bantuan]);

  const fills = useMemo(() => Object.fromEntries(semua.map((a) => [a.name, bandColor(a.result.total)])), [semua]);
  const labels = useMemo(() => Object.fromEntries(semua.map((a) => [a.name, a.result.total != null ? `${a.name}\n${Math.round(a.result.total)}` : a.name])), [semua]);
  const area = sel ? semua.find((a) => a.name === sel) ?? null : null;
  const why = area ? alasan(area) : null;
  const k = sel ? kecByName.get(sel) : null;
  const focus = k ? { lon: k.lon, lat: k.lat, zoom: 11 } : null;
  const rank = sel ? urut.findIndex((s) => s.name === sel) + 1 : 0;
  const target = why ? BAND.find((b) => b.min > why.total) : null;

  // pasokan panen petani dalam 20 km: bisa dipakai untuk program serap panen atau pasar murah
  const pasokan = useMemo(() => {
    if (!d || !k) return { n: 0, kg: 0 };
    const ls = d.lapak.filter((l) => {
      const kk = kecByName.get(l.kecamatan);
      return isActive(l, now) && kk && distKm([k.lon, k.lat], [kk.lon, kk.lat]) <= 20;
    });
    return { n: ls.length, kg: ls.reduce((t, l) => t + l.jumlah, 0) };
  }, [d, k, now]);

  // program yang cocok: dua aspek paling lemah, masing-masing dua pilihan
  const pilar: PillarKey[] = why ? why.lemah.map((x) => x.k) : [];
  const cocok = PROGRAM.filter((p) => pilar.includes(p.pilar)).sort((a, b) => pilar.indexOf(a.pilar) - pilar.indexOf(b.pilar));
  const p = prog ? programBy(prog) : null;
  const n = Number(jumlah || p?.saran || 0);

  function pilihKec(name: string | null) {
    setSel(name);
    setProg(null);
    setBaru(null);
    router.replace(name ? `/pemerintah/bantuan?k=${encodeURIComponent(name)}` : '/pemerintah/bantuan', { scroll: false });
  }
  function pilihProg(key: string) {
    setProg(key);
    setJumlah(String(programBy(key)?.saran ?? ''));
    setCatatan('');
    setBaru(null);
  }
  function kirim(e: React.FormEvent) {
    e.preventDefault();
    if (!p || !sel || !why || !(n > 0)) return;
    const b = buatBantuan({ kecamatan: sel, program: p.key, jumlah: n, catatan: catatan.trim() || undefined, skorAwal: why.total });
    db.addBantuan(b);
    setBaru(b.kode);
    setProg(null);
    setSaring('kec');
  }

  const daftar = (saring === 'kec' && sel ? bantuan.filter((b) => b.kecamatan === sel) : bantuan).slice().sort((a, b) => tahapIndex(a.tahap) - tahapIndex(b.tahap) || b.createdAt - a.createdAt);
  const jalan = bantuan.filter((b) => b.tahap !== 'disalurkan').length;
  const prioritas = urut.filter((x) => (x.result.total as number) < 40).length;
  const terbantu = new Set(bantuan.map((b) => b.kecamatan)).size;
  const anggaran = bantuan.reduce((t, b) => t + b.jumlah * (programBy(b.program)?.biaya ?? 0), 0);

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-8 lg:px-8">
      <BackButton fallback="/pemerintah" className="mb-3" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <p className="text-[14px] font-bold text-sky-700">Bantuan wilayah</p>
          <h1 className="mt-1 text-[28px] font-extrabold leading-tight tracking-tight text-ink sm:text-[32px]">Bantu kecamatan yang paling rawan pangan</h1>
          <p className="mt-1 text-[15px] text-ink-2">Lihat skor tiap kecamatan di peta, pilih bantuan yang sesuai dengan masalahnya, lalu lacak sampai bantuan diterima warga.</p>
        </div>
      </div>

      {/* angka ringkas, gaya sama dengan pintasan KPI di beranda tiap peran */}
      <div className="mt-5">
        <KpiShortcuts
          tour="kpi-bantuan"
          items={[
            { href: '#lacak', label: 'Bantuan sedang berjalan', value: `${jalan} bantuan`, hint: `${bantuan.length - jalan} sudah sampai ke warga`, icon: 'lapak', bg: 'bg-sky-100' },
            { href: '/pemerintah/bantuan', label: 'Kecamatan prioritas', value: `${prioritas} kecamatan`, hint: 'Skor di bawah 40, perlu dibantu dulu', icon: 'skor', bg: 'bg-[#fdf0c8]' },
            { href: '#lacak', label: 'Perkiraan anggaran', value: rpKata(anggaran), hint: `dari ${bantuan.length} usulan bantuan`, icon: 'harga', bg: 'bg-daun-50' },
            { href: '#lacak', label: 'Kecamatan terbantu', value: `${terbantu} kecamatan`, hint: `dari ${urut.length} kecamatan di Indramayu`, icon: 'pemerintah', bg: 'bg-white' },
          ]}
        />
      </div>

      <section className="mt-5 grid gap-5 lg:grid-cols-12" aria-label="Peta skor dan kecamatan">
        <div className="relative min-h-[440px] overflow-hidden rounded-[28px] shadow-[0_18px_44px_rgba(16,35,63,0.14)] ring-1 ring-black/5 lg:col-span-7 lg:min-h-[600px]">
          <div className="absolute inset-0">
            <AreaMap scope="kecamatan" fills={fills} labels={labels} selectedArea={sel} onSelectArea={(nm) => pilihKec(nm)} base="satelit" focus={focus} />
          </div>
          <div className="glass absolute bottom-3 left-3 max-w-[270px] rounded-2xl text-[13px] shadow-[var(--shadow-float)]">
            <button onClick={() => setLegenda(!legenda)} aria-expanded={legenda} className="flex min-h-10 w-full items-center justify-between gap-6 rounded-2xl px-3 font-bold text-ink">
              Arti warna (skor 0–100) <span aria-hidden className="text-[14px] leading-none">{legenda ? '−' : '+'}</span>
            </button>
            {legenda && (
              <ul className="space-y-1.5 px-3 pb-3 text-ink-2">
                {[...BAND].reverse().map((b) => (
                  <li key={b.key} className="flex items-start gap-2">
                    <span className="mt-0.5 h-3 w-5 shrink-0 rounded" style={{ background: b.color }} />
                    <span><b className="text-ink">{b.label}</b>: {BAND_ARTI[b.key]}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="rounded-[26px] bg-white p-4 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5 lg:col-span-5 lg:max-h-[600px] lg:overflow-y-auto">
          {area && why ? (
            <div key={area.name} className="page-in">
              <button onClick={() => pilihKec(null)} className="mb-2 inline-flex min-h-9 items-center gap-1.5 rounded-full px-2 text-[13.5px] font-bold text-daun-700 hover:bg-daun-50">
                <IconArrowLeft size={15} /> Semua kecamatan
              </button>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13px] font-bold text-ink-3">Kecamatan · peringkat ke-{rank} terendah dari {urut.length}</p>
                  <h2 className="text-[24px] font-extrabold leading-tight text-ink">{area.name}</h2>
                </div>
                <span className="num rounded-full px-3 py-1 text-[16px] font-extrabold" style={{ background: why.band.soft, color: why.band.ink }}>{why.total}/100</span>
              </div>
              <div className="mt-3 flex items-center gap-3" aria-hidden>
                <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-sunken">
                  <span className="block h-full rounded-full" style={{ width: `${why.total}%`, background: why.band.color }} />
                </span>
              </div>
              <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
                Tingkat <b style={{ color: why.band.ink }}>{why.band.label}</b>: {why.arti}.{' '}
                {target ? <>Target: naik ke <b className="text-ink">{target.min}+</b> supaya masuk &ldquo;{target.label}&rdquo;.</> : 'Sudah di tingkat tertinggi.'}
              </p>
              <p className="mt-3 text-[14px] font-extrabold text-ink">Masalah utamanya</p>
              <ul className="mt-1.5 space-y-2">
                {why.lemah.map((x) => (
                  <li key={x.k} className="rounded-2xl p-3" style={{ background: PILAR_GAYA[x.k].soft }}>
                    <p className="text-[14px] font-bold text-ink"><span aria-hidden className="mr-1 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: PILAR_GAYA[x.k].bg }} />{x.nama} <span className="num font-semibold text-ink-3">(skor {Math.round(x.skor)})</span></p>
                    <p className="text-[13px] text-ink-2">Menilai {x.arti}.{x.penyebab ? ` Penyebab: ${x.penyebab.label.toLowerCase()} ${x.penyebab.nilai}.` : ''}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-3 rounded-2xl bg-sky-50 p-3">
                <p className="text-[13px] font-semibold text-ink-2">Stok panen petani dalam 20 km</p>
                <p className="num text-[18px] font-extrabold text-ink">{ton(pasokan.kg)} ton <span className="text-[13px] font-semibold text-ink-3">· {pasokan.n} hasil panen</span></p>
              </div>
              <a href="#pilih-bantuan" className={buttonClass('primary', 'md', 'mt-3 w-full')}>Pilih bantuan untuk {area.name}</a>
              <Link href={`/skor?k=${encodeURIComponent(area.name)}`} className="mt-2 inline-flex min-h-10 w-full items-center justify-center text-[13.5px] font-bold text-daun-700 hover:underline">Rincian skor lengkap</Link>
            </div>
          ) : (
            <>
              <h2 className="text-[17px] font-extrabold text-ink">Pilih kecamatan</h2>
              <p className="mb-2 text-[13px] text-ink-3">Diurutkan dari skor terendah (paling perlu dibantu). Tekan untuk melihat masalahnya dan memilih bantuan.</p>
              <ol className="space-y-1">
                {urut.map((s, i) => {
                  const b = bandOf(s.result.total as number);
                  const jl = berjalanPer.get(s.name) ?? 0;
                  return (
                    <li key={s.id}>
                      <button onClick={() => pilihKec(s.name)} className="group flex min-h-12 w-full items-center gap-3 rounded-2xl px-3 py-1.5 text-left transition-colors hover:bg-sunken">
                        <span className="num w-6 shrink-0 text-center text-[13px] font-bold text-ink-3">{i + 1}</span>
                        <span className="min-w-0 flex-1">
                          <b className="block truncate text-[14.5px] text-ink">{s.name}</b>
                          {jl > 0 && <span className="block text-[12px] font-bold text-daun-700">{jl} bantuan sedang berjalan</span>}
                        </span>
                        <span className="num rounded-full px-2.5 py-0.5 text-[13px] font-extrabold" style={{ background: b.soft, color: b.ink }}>{Math.round(s.result.total as number)}</span>
                        <IconArrowRight size={14} className="shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </div>
      </section>

      {/* alur empat langkah dalam bentuk garis waktu (bukan kartu, supaya beda dengan KPI di atas): bulatan bernomor tersambung garis progres */}
      {(() => {
        const LANGKAH = [
          ['Pilih kecamatan', 'Tekan di peta atau daftar'],
          ['Pilih bantuan', 'Sesuai aspek paling lemah'],
          ['Kirim usulan', 'Dapat kode lacak BP-'],
          ['Lacak penyaluran', 'Sampai diterima warga'],
        ];
        const tahap = baru ? 3 : prog ? 2 : sel ? 1 : 0;
        return (
          <nav aria-label="Alur bantuan" className="mt-6 rounded-[26px] bg-white/70 px-5 pb-4 pt-5 ring-1 ring-black/5 backdrop-blur">
            <ol className="relative grid grid-cols-4">
              {/* garis dasar dan garis progres, lewat tengah bulatan */}
              <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-[19px] h-1.5 rounded-full bg-sunken" />
              <span aria-hidden className="absolute left-[12.5%] top-[19px] h-1.5 rounded-full bg-daun-700 transition-all duration-500" style={{ width: `${(tahap / 3) * 75}%` }} />
              {LANGKAH.map(([t, d], i) => {
                const aktif = i === tahap;
                const lewat = i < tahap;
                return (
                  <li key={t} aria-current={aktif ? 'step' : undefined} className="relative flex flex-col items-center text-center">
                    <span className={`num relative z-10 grid h-11 w-11 place-items-center rounded-full text-[16px] font-extrabold transition ${lewat ? 'bg-daun-700 text-white' : aktif ? 'bg-white text-daun-700 ring-4 ring-daun-700 shadow-[0_6px_16px_rgba(10,58,29,0.25)]' : 'bg-white text-ink-3 ring-2 ring-line-strong'}`}>
                      {lewat ? <IconCheck size={18} /> : i + 1}
                    </span>
                    <b className={`mt-2 text-[14.5px] leading-tight ${aktif ? 'text-daun-800' : lewat ? 'text-ink' : 'text-ink-2'}`}>{t}</b>
                    <span className="mt-0.5 hidden text-[12.5px] leading-snug text-ink-3 sm:block">{d}</span>
                    {aktif && <span className="mt-1.5 rounded-full bg-daun-50 px-2.5 py-0.5 text-[12px] font-bold text-daun-700">Sekarang</span>}
                  </li>
                );
              })}
            </ol>
          </nav>
        );
      })()}

      {area && why && (
        <section id="pilih-bantuan" className="mt-6 scroll-mt-20" aria-label={`Pilih bantuan untuk ${area.name}`}>
          <Card>
            <CardHead title={`Bantuan yang cocok untuk ${area.name}`} sub={`Dipilih dari dua aspek paling lemah: ${why.lemah.map((x) => x.nama.toLowerCase()).join(' dan ')}. Tekan satu bantuan, sesuaikan jumlahnya, lalu kirim usulan.`} />
            {baru && (
              <p role="status" className="mb-4 rounded-2xl bg-[#e9f6ee] px-4 py-3 text-[14.5px] font-semibold text-[#0a4a24]">
                Usulan bantuan terkirim dengan kode lacak <b className="num">{baru}</b>. Pantau tahapnya di bagian &ldquo;Lacak bantuan&rdquo; di bawah.
              </p>
            )}
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {cocok.map((x) => {
                const on = prog === x.key;
                const g = PILAR_GAYA[x.pilar];
                return (
                  <li key={x.key}>
                    <button onClick={() => pilihProg(x.key)} aria-pressed={on} className={`lift group relative flex h-full w-full flex-col overflow-hidden rounded-[24px] bg-white text-left shadow-[0_10px_26px_rgba(16,35,63,0.08)] transition ${on ? 'ring-[3px]' : 'ring-1 ring-black/10 hover:ring-2'}`} style={{ ['--tw-ring-color' as string]: on ? g.bg : undefined }}>
                      {/* kepala kartu: gambar ilustrasi seperti kartu komoditas, label aspek di atasnya */}
                      <span className="relative block h-[118px] overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={x.img} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                        <span className="absolute bottom-0 left-0 right-0 h-1.5" style={{ background: g.bg }} />
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[12.5px] font-bold" style={{ color: g.ink }}>
                          <span className="h-2 w-2 rounded-full" style={{ background: g.bg }} /> {PILAR_AWAM[x.pilar].nama}
                        </span>
                        {on && <span aria-hidden className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full text-white ring-2 ring-white" style={{ background: g.bg }}><IconCheck size={15} /></span>}
                      </span>
                      <span className="flex flex-1 flex-col p-4">
                        <b className="text-[16px] leading-snug text-ink">{x.nama}</b>
                        <span className="mt-1 flex-1 text-[13.5px] leading-relaxed text-ink-2">{x.isi}</span>
                        <span className="mt-3 grid grid-cols-2 gap-2">
                          <span className="rounded-2xl px-3 py-2" style={{ background: g.soft }}>
                            <span className="block text-[12px] font-semibold text-ink-2">Saran</span>
                            <b className="num block text-[14px] text-ink">{x.saran.toLocaleString('id-ID')} {x.satuan}</b>
                          </span>
                          <span className="rounded-2xl bg-sunken px-3 py-2">
                            <span className="block text-[12px] font-semibold text-ink-2">Biaya</span>
                            <b className="num block text-[14px] text-ink">{rpKata(x.saran * x.biaya)}</b>
                          </span>
                        </span>
                        <span className="mt-2 text-[12.5px] text-ink-3">Pelaksana: {x.pelaksana}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {p && (
              <form onSubmit={kirim} className="page-in mt-5 grid gap-4 rounded-[22px] bg-sunken/60 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold text-ink-2">Jumlah {p.nama.toLowerCase().split(' (')[0]} ({p.satuan})</span>
                  <input inputMode="numeric" value={jumlah} onChange={(e) => setJumlah(e.target.value.replace(/\D/g, ''))} className="h-11 rounded-xl border border-line-strong bg-white px-3.5 text-[15px]" />
                  <span className="num text-[12.5px] text-ink-3">Perkiraan biaya {rpKata(n * p.biaya)} ({rpKata(p.biaya)} per {p.satuan.split(' ')[0]})</span>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className="text-[13px] font-semibold text-ink-2">Catatan untuk pelaksana (opsional)</span>
                  <input value={catatan} onChange={(e) => setCatatan(e.target.value)} maxLength={120} placeholder="mis. utamakan desa yang jauh dari pasar" className="h-11 rounded-xl border border-line-strong bg-white px-3.5 text-[15px]" />
                  <span className="text-[12.5px] text-ink-3">Dikirim ke {p.pelaksana}</span>
                </label>
                <button type="submit" disabled={!(n > 0)} className={buttonClass('primary', 'lg', 'disabled:opacity-50')}>Kirim usulan bantuan</button>
              </form>
            )}
          </Card>
        </section>
      )}

      <section id="lacak" className="mt-6 scroll-mt-20" aria-label="Lacak bantuan">
        <Card>
          <CardHead
            title="Lacak bantuan"
            sub="Setiap bantuan punya kode lacak. Tahapnya diperbarui pelaksana di lapangan; di demo ini tekan Perbarui tahap untuk mensimulasikannya."
            right={
              sel ? (
                <div className="flex rounded-full bg-sunken p-1 text-[13px] font-bold">
                  {(['semua', 'kec'] as const).map((v) => (
                    <button key={v} onClick={() => setSaring(v)} aria-pressed={saring === v} className={`min-h-9 whitespace-nowrap rounded-full px-3 ${saring === v ? 'bg-white text-ink shadow' : 'text-ink-2'}`}>
                      {v === 'semua' ? 'Semua kecamatan' : sel}
                    </button>
                  ))}
                </div>
              ) : undefined
            }
          />
          {!d ? (
            <Skeleton className="h-32" />
          ) : daftar.length === 0 ? (
            <p className="rounded-2xl bg-sunken p-5 text-center text-[14.5px] font-semibold text-ink-2">Belum ada bantuan{saring === 'kec' && sel ? ` untuk ${sel}` : ''}. Pilih kecamatan dan bantuan di atas untuk mengusulkan.</p>
          ) : (
            <ul className="space-y-3">
              {daftar.map((b) => {
                const pr = programBy(b.program);
                const i = tahapIndex(b.tahap);
                const selesai = b.tahap === 'disalurkan';
                return (
                  <li key={b.id} className={`rounded-[22px] p-4 ring-1 ${selesai ? 'bg-[#f3faf5] ring-emerald-200' : 'bg-white ring-black/10'}`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {pr && <img src={pr.img} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-white shadow" />}
                      <div className="min-w-0">
                        <p className="text-[12.5px] font-bold text-ink-3"><span className="num">{b.kode}</span> · diusulkan {tgl(b.createdAt)}</p>
                        <p className="text-[16px] font-extrabold text-ink">
                          {pr?.nama ?? b.program} <span className="font-semibold text-ink-2">untuk</span>{' '}
                          <button onClick={() => pilihKec(b.kecamatan)} className="text-daun-700 hover:underline">{b.kecamatan}</button>
                        </p>
                        <p className="num text-[13.5px] text-ink-2">
                          {b.jumlah.toLocaleString('id-ID')} {pr?.satuan} · {rpKata(b.jumlah * (pr?.biaya ?? 0))} · {pr?.pelaksana}
                        </p>
                        {b.catatan && <p className="mt-0.5 text-[13px] text-ink-3">Catatan: {b.catatan}</p>}
                      </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-[13px] font-extrabold ${selesai ? 'bg-[#1f9d55] text-white' : 'bg-daun-50 text-daun-800'}`}>{TAHAP[i].label}</span>
                        {!selesai && (
                          <button onClick={() => db.majukanBantuan(b.id)} className={buttonClass('secondary', 'sm')}>
                            Perbarui tahap
                          </button>
                        )}
                        {!b.simulasi && b.tahap === 'rencana' && (
                          <button onClick={() => db.hapusBantuan(b.id)} className="min-h-9 rounded-full px-3 text-[13px] font-bold text-high-ink hover:bg-high-soft">Batalkan</button>
                        )}
                      </div>
                    </div>
                    <div className="mt-3">
                      <Tahapan tahap={b.tahap} riwayat={b.riwayat} />
                    </div>
                    <p className="mt-2 text-[13px] text-ink-3">{TAHAP[i].arti}{!selesai && TAHAP[i + 1] ? ` Berikutnya: ${TAHAP[i + 1].label.toLowerCase()}.` : ''}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </section>
    </div>
  );
}
