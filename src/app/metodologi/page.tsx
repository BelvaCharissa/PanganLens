import type { Metadata } from 'next';
import { summary } from '@/lib/data';
import { FACTORS } from '@/lib/risk';
import { dLong, num } from '@/lib/format';
import { PageHead } from '@/components/Filters';
import type { FactorKey } from '@/lib/types';

export const metadata: Metadata = { title: 'Metodologi & data' };

export default function Page() {
  return (
    <div className="mx-auto max-w-[960px] px-5 py-8 lg:px-8">
      <PageHead
        eyebrow="Metodologi & data"
        title="Bagaimana PanganLens menghitung"
        sub="Transparan: sumber, cara olah, model, skor risiko, akurasi, dan keterbatasan."
      />

      <Section title="1. Sumber data">
        <table className="w-full text-[14px]">
          <tbody>
            {[
              ['Harga harian', `Panel Harga Pangan, Badan Pangan Nasional — rata-rata geometrik per provinsi, tingkat konsumen (11 komoditas) dan produsen (5 komoditas). Snapshot ${dLong(summary.dataStart)} – ${dLong(summary.dataEnd)} (${summary.days} hari, ${num(summary.rows)} baris).`],
              ['Harga live', 'Endpoint publik Panel Harga Pangan, diambil langsung oleh browser pengunjung dan di-cache 30 menit (batas server 60 permintaan/menit). Dipakai untuk papan harga hari ini dan harga terkini di dasbor.'],
              ['Harga acuan', 'HAP/HET dari Panel Harga Pangan per komoditas (rentang bawah–atas).'],
              ['Curah hujan', 'Open-Meteo Historical Weather API (reanalisis ERA5, CC BY 4.0) di titik koordinat tiap provinsi.'],
              ['Pembaruan', 'Skrip harian dari komputer di Indonesia (scripts/update-data.ps1): ambil tanggal baru (inkremental), latih ulang model, bangun ulang JSON, deploy.'],
            ].map(([a, b]) => (
              <tr key={a} className="border-t border-line align-top first:border-0">
                <td className="w-40 py-3 pr-4 font-bold text-ink">{a}</td>
                <td className="py-3 text-ink-2">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>

      <Section title="2. Pembersihan">
        <ul className="list-disc space-y-1.5 pl-5 text-[14.5px] text-ink-2">
          <li>Data dipivot menjadi tanggal × provinsi per komoditas; hari tanpa laporan diisi nilai sebelumnya maksimal 3 hari.</li>
          <li>Provinsi dengan cakupan laporan &lt; 60% dalam 60 hari terakhir tidak dimodelkan untuk komoditas tersebut.</li>
          <li>Seri nasional memakai rata-rata nasional Bapanas; bila kosong, median antarprovinsi.</li>
        </ul>
      </Section>

      <Section title="3. Model prediksi">
        <p className="text-[14.5px] leading-relaxed text-ink-2">
          Satu <b>HistGradientBoostingRegressor</b> (scikit-learn) per komoditas, dilatih bersama untuk semua provinsi dengan horizon h = 1…14 hari sebagai fitur. Target:
          log(harga[t+h] / harga[t]). Fitur: perubahan 1/3/7/14/28 hari, jarak ke rata-rata bergerak 7 & 28 hari, volatilitas 14 & 28 hari, selisih ke nasional, tren nasional 7 & 28 hari,
          posisi relatif antarprovinsi, hari dalam minggu, curah hujan 7 & 30 hari.
        </p>
        <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2">
          <b>Validasi jujur tiga tahap:</b> (1) model dilatih dengan data sebelum periode validasi 21 hari, lalu untuk tiap horizon dipilih bobot α (0–1) yang mencampur prediksi model dengan baseline
          naif (harga tetap) — α kecil berarti model “berhati-hati” saat harga cenderung lengket; (2) model dilatih ulang sampai sebelum periode uji 21 hari terakhir dan dinilai di sana
          (periode ini tidak dipakai untuk melatih maupun memilih α); (3) model final dilatih dengan semua data. Rentang 80% = kuantil 10% dan 90% kesalahan log di periode uji.</p>
        <div className="mt-4 overflow-hidden rounded-xl border border-line">
          <table className="w-full text-[13.5px]">
            <thead className="bg-sunken text-left text-[12px] text-ink-3">
              <tr>
                <th className="px-3 py-2 font-semibold">Komoditas</th>
                <th className="px-3 py-2 text-right font-semibold">MAPE model (7h)</th>
                <th className="px-3 py-2 text-right font-semibold">MAPE naif (7h)</th>
                <th className="px-3 py-2 text-right font-semibold">Provinsi</th>
              </tr>
            </thead>
            <tbody>
              {summary.commodities.map((c) => (
                <tr key={c.slug} className="border-t border-line">
                  <td className="px-3 py-2 font-semibold text-ink">{c.name}</td>
                  <td className={`num px-3 py-2 text-right font-bold ${c.mape7 != null && c.mapeNaive7 != null && c.mape7 < c.mapeNaive7 ? 'text-daun-700' : 'text-ink'}`}>{num(c.mape7, 2)}%</td>
                  <td className="num px-3 py-2 text-right">{num(c.mapeNaive7, 2)}%</td>
                  <td className="num px-3 py-2 text-right">{c.provinceCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="4. Skor risiko (0–100)">
        <table className="w-full text-[14px]">
          <thead className="text-left text-[12px] text-ink-3">
            <tr>
              <th className="py-2 font-semibold">Faktor</th>
              <th className="py-2 font-semibold">Normalisasi</th>
              <th className="py-2 text-right font-semibold">Bobot</th>
            </tr>
          </thead>
          <tbody>
            {(Object.keys(FACTORS) as FactorKey[]).map((k) => (
              <tr key={k} className="border-t border-line">
                <td className="py-2.5 font-semibold text-ink">{FACTORS[k].label}</td>
                <td className="py-2.5 text-ink-2">{FACTORS[k].hint}</td>
                <td className="num py-2.5 text-right font-bold">{FACTORS[k].weight * 100}%</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-[14px] text-ink-2">
          Level: <b className="text-low-ink">Rendah</b> &lt; 35 · <b className="text-mid-ink">Sedang</b> 35–59 · <b className="text-high-ink">Tinggi</b> ≥ 60. Curah hujan ekstrem (30 hari di atas
          persentil 90 provinsi) ditampilkan sebagai konteks, tidak masuk skor, karena hubungan sebab-akibatnya belum diuji.
        </p>
      </Section>

      <Section title="5. Rekomendasi distribusi">
        <p className="text-[14.5px] leading-relaxed text-ink-2">
          Selisih bersih per kg = harga tujuan − (harga beli di asal + ongkos angkut). Ongkos = jarak garis lurus × 1,3 × tarif per 100 km + tambahan lintas laut (beda pulau) + biaya tetap ÷
          volume. Tarif bawaan Rp150/kg/100 km, lintas laut Rp900/kg, biaya tetap Rp1,5 juta per pengiriman: <b>asumsi yang bisa diubah pengguna</b>, bukan tarif logistik resmi.
        </p>
      </Section>

      <Section title="6. Asisten AI">
        <p className="text-[14.5px] leading-relaxed text-ink-2">
          Pertanyaan dikenali komoditas, provinsi, dan maksudnya (penyebab, pemasok, prediksi, ringkasan). Sistem lalu menyusun konteks angka dari dataset (retrieval terstruktur) dan
          meminta LLM (Gemini) menjawab hanya dari konteks itu. Bila LLM tidak tersedia, jawaban disusun mesin aturan dari konteks yang sama. Setiap jawaban menampilkan kartu “data yang
          dipakai”.
        </p>
      </Section>

      <Section title="7. Keterbatasan">
        <ul className="list-disc space-y-1.5 pl-5 text-[14.5px] text-ink-2">
          <li>Granularitas provinsi; variasi antarkabupaten/kota dan antarpasar belum terlihat.</li>
          <li>Riwayat {summary.days} hari belum mencakup pola musiman tahunan (panen raya, Ramadan); model akan membaik seiring data bertambah. Untuk beberapa komoditas (mis. daging ayam) model belum mengalahkan baseline naif; angka ini ditampilkan apa adanya.</li>
          <li>Harga live diambil oleh browser pengunjung karena server Bapanas menolak koneksi dari luar Indonesia; bila gagal, dipakai snapshot harian.</li>
          <li>Kejutan pasokan (bencana, kebijakan impor, gangguan distribusi) tidak selalu terbaca dari harga dan cuaca.</li>
          <li>PanganLens alat bantu keputusan, bukan pengganti informasi resmi Bapanas, BPS, atau pemerintah daerah.</li>
        </ul>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6 rounded-[20px] bg-white ring-1 ring-black/5 shadow-[0_8px_22px_rgba(16,35,63,0.08)] p-6 shadow-[var(--shadow-card)]">
      <h2 className="mb-3 text-[18px] font-extrabold text-ink">{title}</h2>
      {children}
    </section>
  );
}
