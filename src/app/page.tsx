import Image from 'next/image';
import Link from 'next/link';
import { ArtIcon } from '@/components/ui/ArtIcon';
import { CommodityArt } from '@/components/ui/CommodityArt';
import { CountUp, Reveal } from '@/components/ui/Motion';
import { summary, commodityBySlug } from '@/lib/data';
import { pct, rp } from '@/lib/format';
import { ButtonLink } from '@/components/ui/primitives';
import { IconArrowRight } from '@/components/ui/icons';

/**
 * Landing: satu latar menyambung dari atas ke bawah (sesuai desain Figma):
 * ladang pagi, kabut, rumput, tanah dan akar, langit malam, ladang malam, lalu halaman cerita.
 */
export default function Home() {
  return (
    <>
      {/* 1. Hero: di atas ladang */}
      <section className="relative -mt-[64px] h-[780px] overflow-hidden bg-[#f7f9ee]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/l-ladang.jpg" alt="" className="kenburns absolute left-0 top-0 h-[810px] w-full object-cover object-bottom" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(221,241,243,0.94)_0%,rgba(221,241,243,0.6)_36%,rgba(221,241,243,0)_66%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[260px] bg-[linear-gradient(180deg,rgba(247,249,238,0)_0%,rgba(247,249,238,0.08)_25%,rgba(247,249,238,0.3)_50%,rgba(247,249,238,0.65)_75%,#f7f9ee_100%)]" />
        {[['14%', 70, 0], ['26%', 110, 45]].map(([t, d, dl]) => (
          <div key={String(t)} className="cloud pointer-events-none absolute left-0 h-9 w-36 rounded-full bg-white/60 blur-[3px]" style={{ top: t as string, ['--d' as string]: `${d}s`, ['--delay' as string]: `${-(dl as number)}s` }} />
        ))}
        {/* kabut di belakang teks agar judul, tombol, dan angka terbaca */}
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_46%_at_50%_58%,rgba(238,246,238,0.55)_0%,rgba(238,246,238,0.34)_45%,rgba(238,246,238,0)_100%)]" />
        <div aria-hidden className="cloud pointer-events-none absolute left-[8%] top-[52%] h-24 w-[46%] rounded-full bg-white/30 blur-[36px]" style={{ ['--d' as string]: '90s', ['--delay' as string]: '-20s' }} />
        <div aria-hidden className="cloud pointer-events-none absolute left-[40%] top-[66%] h-28 w-[52%] rounded-full bg-white/28 blur-[44px]" style={{ ['--d' as string]: '120s', ['--delay' as string]: '-70s' }} />
        <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col items-center px-5 pt-[150px] text-center lg:px-8">
          <Reveal>
            <span className="bob mx-auto grid h-16 w-16 place-items-center rounded-full bg-white shadow-[0_10px_30px_rgba(16,35,63,0.2)]">
              <Image src="/brand/mark.png" alt="" width={44} height={44} priority />
            </span>
          </Reveal>
          <Reveal delay={100}>
            <h1 className="mx-auto mt-6 max-w-3xl text-[40px] font-extrabold leading-[1.06] text-[#12301f] sm:text-[58px]">Dari lahan sampai piring, data jadi keputusan.</h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mx-auto mt-4 max-w-xl text-[17px] font-semibold leading-relaxed text-[#1c3a2a]">PanganLens menghubungkan Petani, Pelaku Usaha, dan Pemerintah di Indramayu: prediksi harga yang jujur soal akurasinya, peta lapak panen, dan skor ketahanan pangan yang bisa ditelusuri.</p>
          </Reveal>
          <Reveal delay={300}>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <ButtonLink href="/masuk?demo=1" variant="padi" size="lg">
                Coba demo <IconArrowRight size={18} />
              </ButtonLink>
              <Link href="/masuk" className="inline-flex h-13 items-center rounded-full bg-white/80 px-7 text-base font-semibold text-[#12301f] shadow-[0_8px_22px_rgba(16,35,63,0.14)] backdrop-blur transition-transform hover:-translate-y-0.5">
                Masuk
              </Link>
            </div>
          </Reveal>
          <Reveal delay={400}>
            <dl className="mt-8 grid grid-cols-2 gap-x-10 gap-y-3 sm:grid-cols-4">
              {([
                [summary.commodities.length, 'komoditas strategis'],
                [summary.provinces.length, 'provinsi dipantau'],
                [summary.days, 'hari data harian'],
                [31, 'kecamatan Indramayu'],
              ] as [number, string][]).map(([v, l]) => (
                <div key={l}>
                  <dd className="text-[34px] font-extrabold leading-none text-daun-700 [text-shadow:0_1px_0_rgba(255,255,255,0.9),0_2px_14px_rgba(255,255,255,0.8)]"><CountUp to={v} /></dd>
                  <dt className="mt-1 text-[14px] font-bold text-[#12301f] [text-shadow:0_1px_10px_rgba(255,255,255,0.9)]">{l}</dt>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* 2. Fitur */}
      <section id="fitur" className="scroll-mt-16 bg-[linear-gradient(180deg,#f7f9ee_0%,#edf4e6_74%,#d9efc9_100%)]">
        <div className="mx-auto max-w-[1280px] px-5 pb-36 pt-12 lg:px-8">
          <Reveal>
            <h2 className="text-center text-[32px] text-[#12301f] sm:text-[40px]">Apa yang ada di PanganLens</h2>
          </Reveal>
          <div className="mt-10 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
            {([
              ['harga', 'Harga & prediksi', 'Kapan jual, kapan beli.'],
              ['cuaca', 'Cuaca & tanam', 'Prakiraan 7 hari per kecamatan.'],
              ['peta', 'Peta pangan', 'Lapak dan pelaku di sekitarmu.'],
              ['lapak', 'Lapak panen', 'Unggah hasil panen sendiri.'],
              ['skor', 'Skor ketahanan', 'Wilayah mana yang perlu dibantu.'],
            ] as const).map(([icon, t, d], i) => (
              <Reveal key={icon} delay={i * 80}>
                <div className="lift flex h-full flex-col items-center rounded-[26px] bg-white/85 p-5 text-center shadow-[0_12px_30px_rgba(40,80,40,0.12)] ring-1 ring-white backdrop-blur">
                  <ArtIcon name={icon} size={84} className="bob" />
                  <h3 className="mt-4 text-[16px] font-extrabold text-[#12301f]">{t}</h3>
                  <p className="mt-1 text-[13.5px] leading-snug text-[#455a4c]">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 2b. Satu aksi, tiga layar */}
      <section className="bg-[#d9efc9]">
        <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-5 pb-40 pt-4 lg:grid-cols-12 lg:px-8">
          <div className="relative h-[430px] lg:col-span-7">
            {[
              { slug: 'bawang-merah', t: 'Bawang merah', loc: 'Kandanghaur, Indramayu', price: 'Rp31.500', pct: 72, kg: '1,8 ton', cls: 'left-0 top-24 -rotate-6', delay: 0 },
              { slug: 'beras-medium', t: 'Beras medium', loc: 'Kroya, Indramayu', price: 'Rp12.600', pct: 52, kg: '5 ton', cls: 'left-[28%] top-0 rotate-3', delay: 150 },
              { slug: 'cabai-rawit-merah', t: 'Cabai rawit', loc: 'Gantar, Indramayu', price: 'Rp61.000', pct: 88, kg: '320 kg', cls: 'left-[34%] top-[190px] -rotate-2', delay: 300 },
            ].map((c) => (
              <Reveal key={c.t} delay={c.delay} className={`absolute w-[270px] sm:w-[300px] ${c.cls}`}>
                <div className="lift rounded-[22px] bg-white p-3.5 shadow-[0_18px_40px_rgba(16,35,63,0.18)]">
                  <div className="relative h-[110px] overflow-hidden rounded-[16px]"><CommodityArt slug={c.slug} /></div>
                  <p className="mt-3 text-[17px] font-extrabold text-ink">{c.t}</p>
                  <p className="text-[12.5px] text-ink-3">{c.loc}</p>
                  <div className="mt-3 flex items-center justify-between text-[12.5px]">
                    <span className="text-ink-3">Harga per kg</span>
                    <b className="num text-daun-700">{c.price}</b>
                  </div>
                  <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-sunken">
                    <div className="bar-grow h-full rounded-full" style={{ width: `${c.pct}%`, background: 'linear-gradient(90deg,#3a9a2c,#c9d93f)' }} />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[12px] text-ink-3">
                    <span>Stok tersedia</span>
                    <b className="num text-daun-700">{c.kg}</b>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="lg:col-span-5">
            <h2 className="text-[32px] leading-tight text-[#12301f] sm:text-[40px]">Satu aksi, tiga layar</h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[#2f4a3a]">Petani mengunggah lapak panen, Pelaku Usaha langsung melihatnya di peta, Pemerintah melihat dampaknya di dasbor. Bukan tiga aplikasi, satu lingkaran keputusan.</p>
            <ButtonLink href="/masuk?demo=1" variant="padi" size="lg" className="mt-7">
              Masuk sebagai peran <IconArrowRight size={18} />
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      {/* 3. Di bawah tanah: tiga peran */}
      <section id="peran" className="relative -mt-px scroll-mt-16 overflow-hidden bg-[linear-gradient(180deg,#d9efc9_0%,#9a8a5a_9%,#4c2418_22%,#4c2418_78%,#2c2540_90%,#142447_100%)]">
        {/* gambar tanah memudar di atas (ke rumput) dan di bawah (ke langit malam) */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/art/l-akar.jpg" alt="" className="absolute inset-0 h-full w-full object-cover [mask-image:linear-gradient(180deg,transparent_0%,rgba(0,0,0,0.5)_6%,black_16%,black_74%,rgba(0,0,0,0.45)_88%,transparent_100%)]" />
        <div className="absolute inset-x-0 top-[120px] bottom-[160px] bg-[linear-gradient(180deg,rgba(50,25,15,0)_0%,rgba(50,25,15,0.38)_22%,rgba(50,25,15,0.57)_73%,rgba(50,25,15,0.12)_100%)]" />
        <div className="relative mx-auto max-w-[1280px] px-5 pb-52 pt-40 lg:px-8">
          <Reveal>
            <h2 className="text-center text-[34px] text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.45)] sm:text-[42px]">Tumbuh dari tiga akar</h2>
            <p className="mx-auto mt-2 max-w-xl text-center text-[15.5px] text-white/85 [text-shadow:0_1px_10px_rgba(0,0,0,0.5)]">Wilayah percontohan Kabupaten Indramayu, 31 kecamatan, lima komoditas.</p>
          </Reveal>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {([
              ['petani', 'Petani', 'Keputusan hari ini, cuaca desa, jendela tanam, lalu unggah lapak panen dengan satu formulir.'],
              ['usaha', 'Pelaku Usaha', 'Lapak yang baru diunggah muncul di peta, lengkap dengan filter jarak, harga, dan tombol WhatsApp.'],
              ['pemerintah', 'Pemerintah', 'Lapak aktif dan volume bertambah langsung, skor 5 pilar yang bisa dibongkar, serta saran intervensi.'],
            ] as const).map(([icon, t, d], i) => (
              <Reveal as="li" key={t} delay={i * 120}>
                <Link href="/masuk?demo=1" className="lift group block h-full rounded-[26px] bg-white/80 p-6 shadow-[0_18px_40px_rgba(0,0,0,0.3)] ring-1 ring-white/70 backdrop-blur-md">
                  <ArtIcon name={icon} size={72} />
                  <h3 className="mt-5 text-[19px] font-extrabold text-[#12301f]">{t}</h3>
                  <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#35503f]">{d}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-[13.5px] font-bold text-daun-700 group-hover:gap-2">
                    Coba <IconArrowRight size={14} />
                  </span>
                </Link>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. Ladang malam: komoditas */}
      <section id="komoditas" className="relative -mt-px scroll-mt-16 overflow-hidden bg-[linear-gradient(180deg,#142447_0%,#1b3860_53%,#183c58_86%,#f6f5e9_100%)]">
        <div className="absolute inset-x-0 bottom-0 h-[632px] [mask-image:linear-gradient(180deg,transparent_0%,black_30%)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/l-malam.jpg" alt="" className="h-full w-full object-cover object-bottom" />
          <div className="absolute inset-0 bg-[rgba(14,50,104,0.66)]" />
        </div>
        <div className="absolute inset-x-0 top-0 h-[534px] bg-[linear-gradient(180deg,#182d52_0%,rgba(24,45,82,0.98)_20%,rgba(23,52,93,0.65)_47%,rgba(25,58,99,0.14)_76%,rgba(25,58,99,0)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-[300px] bg-[linear-gradient(180deg,rgba(246,245,233,0)_0%,rgba(246,245,233,0.05)_25%,rgba(246,245,233,0.25)_50%,rgba(246,245,233,0.65)_78%,#f6f5e9_100%)]" />
        <div className="relative mx-auto max-w-[1280px] px-5 pb-[260px] pt-20 lg:px-8">
          <Reveal>
            <h2 className="text-center text-[32px] text-white sm:text-[40px]">Lima komoditas, dipantau tiap hari</h2>
            <p className="mx-auto mt-2 max-w-xl text-center text-[15px] text-white/80">Rata-rata nasional terbaru dan perubahan 30 hari, dari Panel Harga Pangan Bapanas.</p>
          </Reveal>
          <div className="mt-9 grid grid-cols-2 gap-4 md:grid-cols-5">
            {([
              ['beras-medium', 'Beras', '#e0a31b'],
              ['cabai-rawit-merah', 'Cabai rawit', '#e0372b'],
              ['bawang-merah', 'Bawang merah', '#a23b8f'],
              ['telur-ayam-ras', 'Telur ayam', '#f08a3a'],
              ['minyakita', 'Minyak goreng', '#d9a800'],
            ] as const).map(([slug, name, c], i) => (
              <Reveal key={slug} delay={i * 90}>
                <Link href="/masuk?demo=1" className="lift group relative block aspect-[3/4] overflow-hidden rounded-[26px] ring-1 ring-white/30" style={{ boxShadow: `0 16px 36px ${c}66` }}>
                  <CommodityArt slug={slug} className="transition-transform duration-700 group-hover:scale-110" />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 pt-14 text-white">
                    <span className="block text-[16px] font-extrabold">{name}</span>
                    {commodityBySlug.get(slug) && (
                      <span className="num block text-[12.5px] font-semibold text-white/90">
                        {rp(commodityBySlug.get(slug)!.national)} · 30 hari {pct(commodityBySlug.get(slug)!.nationalD30)}
                      </span>
                    )}
                  </span>
                  <span className="absolute left-3 top-3 h-3 w-3 rounded-full ring-4 ring-white/70" style={{ background: c }} />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Cara kerja + penutup */}
      <section id="cara-kerja" className="scroll-mt-16 bg-[linear-gradient(180deg,#f6f5e9_0%,#f6f5e9_72%,#e7ebd9_100%)]">
        <div className="mx-auto max-w-[1280px] px-5 pt-6 lg:px-8">
          <Reveal>
            <h2 className="text-center text-[32px] text-[#12301f] sm:text-[40px]">Dari data tersebar menjadi keputusan</h2>
          </Reveal>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {[
              { n: '01', t: 'Data Intelligence', d: `Harga harian konsumen dan produsen Bapanas (${summary.rows.toLocaleString('id-ID')} baris) digabung dengan curah hujan, lalu dibersihkan dan diselaraskan.`, icon: 'peta' as const },
              { n: '02', t: 'Predictive Intelligence', d: 'Model memprediksi harga 7 sampai 14 hari dengan rentang keyakinan, diuji terbuka terhadap baseline. Lonjakan tidak wajar ditandai otomatis.', icon: 'harga' as const },
              { n: '03', t: 'Action Intelligence', d: 'Skor risiko per wilayah, faktor penyebabnya, pemasok alternatif setelah ongkos angkut, dan tindakan per peran.', icon: 'skor' as const },
            ].map((x, i) => (
              <Reveal as="li" key={x.n} delay={i * 100}>
                <div className="lift h-full rounded-[24px] bg-white p-6 shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5">
                  <div className="flex items-center justify-between">
                    <ArtIcon name={x.icon} size={60} />
                    <span className="num grid h-11 w-11 place-items-center rounded-full bg-daun-700 text-[16px] font-extrabold text-white" aria-label={`Langkah ${x.n}`}>{x.n}</span>
                  </div>
                  <h3 className="mt-4 text-[18px] font-extrabold text-ink">{x.t}</h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">{x.d}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
        <div className="mx-auto max-w-[960px] px-5 pb-16 pt-12 lg:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-[28px] bg-[linear-gradient(160deg,#ffffff_0%,#edf4e6_55%,#d9efc9_100%)] px-6 py-9 text-center shadow-[0_12px_30px_rgba(16,35,63,0.08)] ring-1 ring-black/5 sm:px-10 sm:py-11">
              <div className="relative z-10 mx-auto max-w-2xl">
                <h2 className="text-[26px] font-extrabold leading-[1.12] text-[#12301f] sm:text-[32px]">Coba satu aksi, lihat tiga layar.</h2>
                <p className="mx-auto mt-2.5 max-w-lg text-[15px] leading-relaxed text-[#455a4c]">Petani unggah panen, Pelaku Usaha melihatnya di peta, Pemerintah melihat dampaknya.</p>
                <ButtonLink href="/masuk?demo=1" variant="padi" size="lg" className="mt-5">
                  Coba demo <IconArrowRight size={18} />
                </ButtonLink>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
