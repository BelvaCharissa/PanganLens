import Link from 'next/link';
import { summary, provName } from '@/lib/data';
import { dLong, pct, rp } from '@/lib/format';
import { RISK } from '@/lib/risk';
import { Spark } from '@/components/charts/Spark';
import { PriceBoard } from '@/components/PriceBoard';
import { ButtonLink } from '@/components/ui/primitives';
import { IconArrowRight, IconBasket, IconChart, IconChat, IconMap, IconSpark, IconTruck } from '@/components/ui/icons';

const cname = (slug: string) => summary.commodities.find((c) => c.slug === slug)?.name ?? slug;

export default function Home() {
  const risk = summary.risk;
  const high = risk.filter((r) => r.level === 'tinggi');
  const top = [...risk].sort((a, b) => b.score - a.score)[0];
  const biggestRise = [...risk].sort((a, b) => b.f7 - a.f7)[0];
  const biggestDisp = [...summary.commodities]
    .map((c) => {
      const rows = risk.filter((r) => r.c === c.slug);
      const min = rows.reduce((a, b) => (b.last < a.last ? b : a), rows[0]);
      const max = rows.reduce((a, b) => (b.last > a.last ? b : a), rows[0]);
      return { c, min, max, gap: max && min ? (max.last / min.last - 1) * 100 : 0 };
    })
    .sort((a, b) => b.gap - a.gap)[0];

  const highlights = [
    top && {
      tag: 'Risiko tertinggi',
      color: RISK.tinggi.color,
      title: `${cname(top.c)} di ${provName(top.p)}`,
      body: `Skor ${top.score}/100 · ${rp(top.last)}/kg · prediksi 7 hari ${pct(top.f7)}`,
      href: `/peta?c=${top.c}&p=${top.p}`,
    },
    biggestRise && {
      tag: 'Prediksi naik terbesar',
      color: '#e2562e',
      title: `${cname(biggestRise.c)} di ${provName(biggestRise.p)}`,
      body: `Diprediksi ${pct(biggestRise.f7)} dalam 7 hari dari ${rp(biggestRise.last)}/kg`,
      href: `/prediksi?c=${biggestRise.c}&p=${biggestRise.p}`,
    },
    biggestDisp?.min && {
      tag: 'Disparitas terbesar',
      color: '#f5b21b',
      title: `${biggestDisp.c.name}: selisih ${pct(biggestDisp.gap, 0, false)}`,
      body: `${provName(biggestDisp.max.p)} ${rp(biggestDisp.max.last)} vs ${provName(biggestDisp.min.p)} ${rp(biggestDisp.min.last)}`,
      href: `/distribusi?c=${biggestDisp.c.slug}&p=${biggestDisp.max.p}`,
    },
  ].filter(Boolean) as { tag: string; color: string; title: string; body: string; href: string }[];

  return (
    <>
      {/* HERO */}
      <section className="grad-hero relative overflow-hidden text-white">
        <div className="dots absolute inset-0 opacity-60" aria-hidden />
        <div className="relative mx-auto grid max-w-[1280px] gap-10 px-5 pb-16 pt-14 lg:grid-cols-12 lg:px-8 lg:pb-20 lg:pt-20">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[12.5px] font-semibold text-white/85">
              <span className="h-2 w-2 rounded-full bg-padi" /> AI-Powered Food Security Intelligence
            </p>
            <h1 className="mt-5 text-[40px] font-extrabold leading-[1.05] tracking-tight sm:text-[54px]">
              Tahu harga pangan <span className="text-padi">akan naik</span>, di mana, dan apa yang harus dilakukan.
            </h1>
            <p className="mt-5 max-w-xl text-[17px] leading-relaxed text-white/80">
              PanganLens mengubah data harga harian Bapanas dari {summary.provinces.length} provinsi menjadi prediksi 14 hari, peta risiko, rekomendasi pemasok, dan
              penjelasan AI, supaya pemerintah daerah, UMKM, distributor, dan petani bertindak sebelum harga melonjak.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/peta" variant="padi" size="lg">
                Lihat peta risiko <IconArrowRight size={18} />
              </ButtonLink>
              <ButtonLink href="/asisten" variant="onDark" size="lg">
                Tanya asisten AI
              </ButtonLink>
            </div>
            <dl className="mt-10 grid max-w-xl grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-4">
              {[
                [summary.commodities.length, 'komoditas strategis'],
                [summary.provinces.length, 'provinsi dipantau'],
                [summary.days, 'hari data harian'],
                [high.length, 'titik risiko tinggi'],
              ].map(([v, l]) => (
                <div key={String(l)}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="num text-[30px] font-extrabold leading-none">{v}</dd>
                  <dd className="mt-1.5 text-[13px] text-white/70">{l}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-[24px] border border-white/12 bg-white/[0.06] p-5 backdrop-blur">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-[15px] font-bold">Sorotan hari ini</h2>
                <span className="text-[12px] text-white/60">data s.d. {dLong(summary.dataEnd)}</span>
              </div>
              <ul className="space-y-3">
                {highlights.map((h) => (
                  <li key={h.tag}>
                    <Link href={h.href} className="group block rounded-2xl bg-white p-4 text-ink transition-transform hover:-translate-y-0.5">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] font-bold uppercase tracking-wider" style={{ color: h.color === '#f5b21b' ? '#a76f00' : h.color }}>
                        <span className="h-2 w-2 rounded-full" style={{ background: h.color }} />
                        {h.tag}
                      </span>
                      <p className="mt-1 text-[16px] font-extrabold leading-snug">{h.title}</p>
                      <p className="num mt-0.5 text-[13px] text-ink-2">{h.body}</p>
                      <span className="mt-2 inline-flex items-center gap-1 text-[12.5px] font-bold text-daun-700 group-hover:gap-2">
                        Lihat analisis <IconArrowRight size={14} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* PAPAN HARGA */}
      <section className="mx-auto max-w-[1280px] px-5 pt-14 lg:px-8">
        <SectionHead eyebrow="Harga pokok hari ini" title="Papan harga realtime" sub="Harga rata-rata hari ini dibanding kemarin, langsung dari Panel Harga Pangan Bapanas. Pilih provinsi untuk melihat harga daerahmu." />
        <div className="rounded-[24px] border border-line bg-card p-5 shadow-[var(--shadow-card)]">
          <PriceBoard compact />
        </div>
      </section>

      {/* KOMODITAS */}
      <section className="mx-auto max-w-[1280px] px-5 pt-16 lg:px-8">
        <SectionHead
          eyebrow="Pantauan nasional"
          title="11 komoditas, satu pandangan"
          sub="Rata-rata nasional 60 hari terakhir, prediksi 7 hari dari model, dan jumlah provinsi berisiko tinggi."
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {summary.commodities.map((c) => (
            <Link
              key={c.slug}
              href={`/dasbor?c=${c.slug}`}
              className="group rounded-[20px] border border-line bg-card p-4 shadow-[var(--shadow-card)] transition-colors hover:border-daun-600"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-[15px] font-bold text-ink">{c.name}</h3>
                {c.high > 0 ? (
                  <span className="rounded-full bg-high-soft px-2 py-0.5 text-[11px] font-bold text-high-ink">{c.high} tinggi</span>
                ) : c.medium > 0 ? (
                  <span className="rounded-full bg-mid-soft px-2 py-0.5 text-[11px] font-bold text-mid-ink">{c.medium} sedang</span>
                ) : (
                  <span className="rounded-full bg-low-soft px-2 py-0.5 text-[11px] font-bold text-low-ink">aman</span>
                )}
              </div>
              <div className="mt-2 flex items-end justify-between gap-2">
                <div>
                  <div className="num text-[22px] font-extrabold leading-tight text-ink">{rp(c.national)}</div>
                  <div className="num text-[12.5px] text-ink-3">
                    30 hari <b className={c.nationalD30 > 0 ? 'text-high-ink' : 'text-low-ink'}>{pct(c.nationalD30)}</b> · prediksi{' '}
                    <b className={(c.nationalF7 ?? 0) > 0 ? 'text-high-ink' : 'text-low-ink'}>{pct(c.nationalF7)}</b>
                  </div>
                </div>
                <Spark values={c.spark} width={92} height={34} color={c.nationalD30 > 0 ? '#e2562e' : '#13753a'} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CARA KERJA */}
      <section className="mx-auto max-w-[1280px] px-5 pt-20 lg:px-8">
        <SectionHead eyebrow="Cara kerja" title="Dari data tersebar menjadi keputusan" sub="Tiga lapis kecerdasan yang saling menyambung." />
        <ol className="grid gap-4 md:grid-cols-3">
          {[
            {
              n: '01',
              t: 'Data Intelligence',
              d: `Harga harian konsumen & produsen dari Panel Harga Pangan Bapanas (${summary.rows.toLocaleString('id-ID')} baris) digabung dengan curah hujan harian per provinsi, lalu dibersihkan dan diselaraskan.`,
              icon: <IconChart />,
            },
            {
              n: '02',
              t: 'Predictive Intelligence',
              d: 'Model gradient boosting memprediksi harga 1–14 hari dengan rentang keyakinan 80%, diuji terbuka terhadap baseline naif. Lonjakan tidak wajar ditandai otomatis.',
              icon: <IconSpark />,
            },
            {
              n: '03',
              t: 'Action Intelligence',
              d: 'Skor risiko 0–100 per wilayah, faktor penyebabnya, pemasok alternatif setelah ongkos angkut, dan tindakan per peran, dijelaskan oleh asisten AI.',
              icon: <IconTruck />,
            },
          ].map((s) => (
            <li key={s.n} className="rounded-[20px] border border-line bg-card p-6 shadow-[var(--shadow-card)]">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-daun-50 text-daun-700">{s.icon}</span>
                <span className="num text-[28px] font-extrabold text-sunken">{s.n}</span>
              </div>
              <h3 className="mt-4 text-[18px] font-extrabold text-ink">{s.t}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* PEMBEDA */}
      <section className="mx-auto max-w-[1280px] px-5 pt-20 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHead eyebrow="Bukan sekadar dasbor" title="Platform pemantauan menampilkan. PanganLens memutuskan." />
            <p className="-mt-4 text-[15px] leading-relaxed text-ink-2">
              Panel harga pemerintah sudah ada dan sangat berharga. PanganLens berdiri di atasnya sebagai lapisan keputusan: memprediksi, menjelaskan, dan merekomendasikan.
            </p>
          </div>
          <div className="overflow-hidden rounded-[20px] border border-line bg-card shadow-[var(--shadow-card)] lg:col-span-8">
            <table className="w-full text-[14.5px]">
              <thead>
                <tr className="bg-sunken text-left">
                  <th className="px-5 py-3 font-semibold text-ink-3">Platform pemantauan biasa</th>
                  <th className="px-5 py-3 font-bold text-daun-700">PanganLens</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Menampilkan harga hari ini', 'Memprediksi harga 14 hari ke depan + rentang keyakinan'],
                  ['Menampilkan data per wilayah', 'Memberi skor risiko 0–100 dan faktor penyebabnya'],
                  ['Menampilkan grafik', 'Menandai lonjakan tidak wajar dan menjelaskan polanya'],
                  ['Menampilkan informasi', 'Merekomendasikan tindakan per peran dan pemasok alternatif'],
                  ['Satu sumber data', 'Menggabungkan harga konsumen, produsen, dan curah hujan'],
                ].map(([a, b]) => (
                  <tr key={a} className="border-t border-line">
                    <td className="px-5 py-3.5 text-ink-3">{a}</td>
                    <td className="px-5 py-3.5 font-semibold text-ink">{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* PERSONA */}
      <section className="mx-auto max-w-[1280px] px-5 pt-20 lg:px-8">
        <SectionHead eyebrow="Untuk siapa" title="Satu data, empat keputusan berbeda" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { t: 'Pemerintah daerah', d: 'Peringatan dini untuk rapat TPID, operasi pasar, dan kerja sama antardaerah.', href: '/peta', cta: 'Buka peta risiko', icon: <IconMap /> },
            { t: 'UMKM kuliner', d: 'Proyeksi biaya belanja bahan baku minggu depan dan kapan sebaiknya stok.', href: '/simulasi', cta: 'Simulasi belanja', icon: <IconBasket /> },
            { t: 'Distributor', d: 'Provinsi pemasok termurah setelah ongkos angkut dan lintas laut.', href: '/distribusi', cta: 'Cari pemasok', icon: <IconTruck /> },
            { t: 'Petani', d: 'Harga produsen vs konsumen dan arah harga untuk menentukan waktu jual.', href: '/dasbor', cta: 'Lihat rantai pasok', icon: <IconChart /> },
          ].map((p) => (
            <Link key={p.t} href={p.href} className="group rounded-[20px] border border-line bg-card p-5 shadow-[var(--shadow-card)] hover:border-daun-600">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-padi-soft text-padi-deep">{p.icon}</span>
              <h3 className="mt-4 text-[16px] font-extrabold text-ink">{p.t}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-2">{p.d}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[13px] font-bold text-daun-700 group-hover:gap-2">
                {p.cta} <IconArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-[1280px] px-5 pt-20 lg:px-8">
        <div className="grad-hero relative overflow-hidden rounded-[28px] px-6 py-12 text-white sm:px-12">
          <div className="dots absolute inset-0 opacity-50" aria-hidden />
          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="text-[28px] font-extrabold leading-tight sm:text-[34px]">Tanyakan apa saja tentang harga pangan.</h2>
              <p className="mt-2 text-[15.5px] text-white/80">“Kenapa harga cabai di Jawa Barat naik?” “Pemasok bawang termurah untuk DKI?” Jawaban selalu disertai angka dari data.</p>
            </div>
            <ButtonLink href="/asisten" variant="padi" size="lg">
              <IconChat size={18} /> Buka asisten AI
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mb-6 max-w-3xl">
      <p className="text-[12.5px] font-bold uppercase tracking-[0.14em] text-daun-600">{eyebrow}</p>
      <h2 className="mt-1.5 text-[28px] font-extrabold leading-tight text-ink sm:text-[32px]">{title}</h2>
      {sub && <p className="mt-2 text-[15px] leading-relaxed text-ink-2">{sub}</p>}
    </div>
  );
}
