# PRD — PanganLens

**AI-Powered Food Security Intelligence** · *Turning Food Data Into Smarter Decisions*

Versi 1.0 · 2 Desember 2026 · Pemilik: Belva
Status: MVP kompetisi web development (subtema Pertanian dan Ketahanan Pangan)

> Dokumen ini adalah rencana awal. Beberapa fitur di dalamnya (asisten AI, rekomendasi distribusi, dasbor analis) tidak ada di versi akhir. Fitur yang berlaku ada di [README](../README.md).

---

## 1. Ringkasan produk

PanganLens adalah aplikasi web *decision intelligence* untuk harga pangan Indonesia. PanganLens tidak berhenti di "menampilkan harga" seperti panel pemantauan yang sudah ada; ia menjawab tiga pertanyaan yang selama ini dijawab terlambat:

1. **Ke mana harga akan bergerak?** Prediksi harga 7–14 hari per komoditas per provinsi, lengkap dengan rentang keyakinan.
2. **Di mana risikonya?** Skor risiko per wilayah (Rendah / Sedang / Tinggi) yang menggabungkan prediksi kenaikan, jarak dari harga acuan (HAP), volatilitas, disparitas antarwilayah, dan curah hujan.
3. **Apa yang sebaiknya dilakukan?** Rekomendasi tindakan, termasuk provinsi pemasok alternatif dengan estimasi selisih harga bersih setelah ongkos angkut, dan asisten AI yang menjelaskan *mengapa* dengan merujuk data.

| Aspek | Isi |
| --- | --- |
| Nama produk | PanganLens |
| Tagline | Turning Food Data Into Smarter Decisions |
| Jenis | Aplikasi web interaktif, desktop-first, responsif |
| Pengguna utama | Analis pemerintah daerah (Dinas Ketahanan Pangan, TPID), pelaku UMKM kuliner, distributor/pedagang grosir, petani/kelompok tani |
| Inovasi inti | Dari *monitoring* ke *decision*: forecast ML + skor risiko + rekomendasi pemasok + penjelasan AI yang selalu merujuk angka |
| Data utama | Panel Harga Pangan Bapanas (harian, 38 provinsi, tingkat konsumen dan produsen), curah hujan harian (Open-Meteo ERA5) |
| Status model | Alat bantu keputusan, bukan prediksi resmi. Semua angka ditampilkan dengan sumber dan tanggal. |

## 2. Latar belakang dan masalah

Indonesia sebenarnya kaya data pangan: Bapanas memantau harga harian di ratusan kabupaten/kota pada tingkat produsen, grosir, dan eceran; BPS merilis inflasi dan produksi; BMKG memantau cuaca. Masalahnya bukan ketiadaan data, melainkan **jarak antara data dan keputusan**:

- Data tersebar di banyak portal dengan format berbeda dan hanya menampilkan kondisi *hari ini*.
- Kenaikan harga cabai atau bawang biasanya baru disadari setelah viral; operasi pasar dan distribusi antardaerah datang terlambat.
- Di saat yang sama, provinsi lain sering punya harga jauh lebih murah (disparitas bisa >100% untuk cabai), tetapi informasi itu tidak diterjemahkan menjadi "ambil pasokan dari mana".
- UMKM kuliner (warung, katering, pedagang makanan) tidak punya alat untuk memperkirakan biaya bahan baku minggu depan.
- Petani tidak melihat margin antara harga produsen dan harga konsumen di wilayahnya.

**Pertanyaan inti:** *Bagaimana jika kita bisa tahu daerah mana yang berpotensi mengalami kenaikan harga pangan, mengapa, dan tindakan apa yang sebaiknya diambil sebelum dampaknya membesar?*

## 3. Tujuan dan non-tujuan

### Tujuan
- G1. Pengguna dapat melihat kondisi harga 11 komoditas strategis di 38 provinsi dalam satu layar, < 3 detik.
- G2. Pengguna mendapat prediksi harga 7 dan 14 hari ke depan dengan interval keyakinan dan akurasi historis (backtest) yang ditampilkan terbuka.
- G3. Pengguna dapat mengidentifikasi wilayah berisiko tinggi beserta alasannya (faktor penyumbang skor).
- G4. Pengguna mendapat rekomendasi pemasok alternatif yang memperhitungkan ongkos angkut.
- G5. Pengguna dapat bertanya dalam bahasa sehari-hari dan mendapat jawaban yang selalu didukung angka dari dataset.

### Non-tujuan (MVP)
- Bukan pengganti sistem resmi Bapanas/BPS; tidak menerbitkan "harga resmi".
- Tidak melakukan transaksi jual-beli atau logistik nyata.
- Tidak memprediksi di level pasar individual (granularitas terkecil: provinsi; kabupaten/kota menjadi roadmap).

## 4. Pengguna dan persona

### P1 — Rina, Analis Dinas Ketahanan Pangan Provinsi (pengguna utama)
- **Konteks:** Menyiapkan bahan rapat TPID mingguan; harus menjelaskan ke pimpinan kenapa harga naik dan apa langkahnya.
- **Kebutuhan:** Peringatan dini per komoditas, perbandingan dengan provinsi tetangga, bahan laporan yang bisa langsung dikutip.
- **Frustrasi:** Mengunduh data dari beberapa portal lalu mengolah di Excel; tahu masalah setelah terjadi.
- **Fitur kunci:** Peta Risiko, Forecast, Rekomendasi Distribusi, Asisten AI ("buatkan ringkasan untuk rapat").

### P2 — Pak Darto, pemilik warung makan / katering (UMKM)
- **Konteks:** Belanja cabai, bawang, telur, beras tiap 2–3 hari; margin tipis.
- **Kebutuhan:** Tahu apakah harga minggu depan naik supaya bisa stok lebih awal atau menyesuaikan menu.
- **Frustrasi:** Harga naik mendadak, tidak tahu harus stok kapan.
- **Fitur kunci:** Dashboard komoditas, Forecast 7 hari, Simulasi Biaya Bahan Baku (berapa kenaikan biaya belanja mingguan).

### P3 — Bu Sari, distributor / pedagang grosir antarprovinsi
- **Konteks:** Mengambil komoditas dari sentra produksi dan menjual ke kota.
- **Kebutuhan:** Peluang arbitrase yang realistis: provinsi mana yang murah, berapa selisih bersih setelah ongkos angkut.
- **Fitur kunci:** Rekomendasi Distribusi (pemasok alternatif, jarak, ongkos, selisih bersih), Peta Disparitas.

### P4 — Mas Joko, ketua kelompok tani hortikultura
- **Konteks:** Menjual cabai/bawang ke pengepul.
- **Kebutuhan:** Tahu harga produsen di provinsi lain dan selisih produsen–konsumen (margin rantai pasok).
- **Fitur kunci:** Tab Rantai Pasok (harga produsen vs konsumen), Forecast.

### P5 — Juri / publik / jurnalis (pengguna sekunder)
- **Kebutuhan:** Memahami situasi pangan nasional dengan cepat dan percaya pada metodologinya.
- **Fitur kunci:** Beranda, halaman Metodologi & Data, tanda sumber di setiap angka.

## 5. User stories (prioritas MoSCoW)

| ID | Sebagai | Saya ingin | Supaya | Prioritas |
| --- | --- | --- | --- | --- |
| US-01 | Analis | memilih komoditas dan provinsi lalu melihat harga terkini, perubahan 7/30 hari, dan posisi terhadap HAP | tahu kondisi saat ini | Must |
| US-02 | Analis | melihat tren historis 120 hari dengan garis nasional sebagai pembanding | tahu apakah kenaikan lokal atau nasional | Must |
| US-03 | Analis | melihat peta 38 provinsi berwarna sesuai skor risiko | tahu wilayah prioritas | Must |
| US-04 | Analis | melihat faktor penyumbang skor risiko per provinsi | bisa menjelaskan alasan ke pimpinan | Must |
| US-05 | UMKM | melihat prediksi 7–14 hari beserta rentang keyakinan | memutuskan kapan stok | Must |
| US-06 | Semua | melihat akurasi model (MAPE backtest vs baseline naif) | percaya atau tidak pada prediksi | Must |
| US-07 | Distributor | melihat 5 provinsi pemasok termurah dengan jarak, ongkos angkut, dan selisih bersih | memilih sumber pasokan | Must |
| US-08 | Analis | mendapat daftar tindakan yang disarankan sesuai level risiko | punya langkah konkret | Must |
| US-09 | Semua | bertanya ke asisten AI dalam bahasa Indonesia | mendapat penjelasan cepat | Should |
| US-10 | UMKM | memasukkan kebutuhan belanja mingguan dan melihat proyeksi biaya | mengatur anggaran | Should |
| US-11 | Petani | membandingkan harga produsen dan konsumen | tahu margin rantai pasok | Should |
| US-12 | Analis | mengatur ongkos angkut per kg-km sendiri | simulasi sesuai kondisi daerah | Should |
| US-13 | Analis | mengunduh data/ringkasan (CSV) | dipakai di laporan | Could |
| US-14 | Analis | berlangganan notifikasi risiko wilayah | tidak perlu cek manual | Won't (MVP) |

## 6. Fitur dan kriteria penerimaan

### F1. Beranda (landing)
- Hero dengan pesan nilai, angka ringkas langsung dari data (jumlah komoditas, provinsi, hari data, jumlah provinsi berisiko tinggi hari ini).
- Kartu "Sorotan hari ini": 3 temuan otomatis (kenaikan terbesar, disparitas terbesar, provinsi risiko tertinggi).
- Penjelasan alur Data → Prediksi → Aksi, perbandingan "Platform biasa vs PanganLens", sumber data.
- **AC:** semua angka di beranda dihitung dari dataset terbaru, bukan teks statis.

### F1b. Papan harga realtime (beranda)
- Daftar harga pokok hari ini vs kemarin (naik/turun, %), tingkat konsumen atau produsen, nasional atau per provinsi.
- Diambil langsung dari Panel Harga Pangan Bapanas di server, di-cache 30 menit (batas server 60 permintaan/menit).
- **AC:** menampilkan tanggal pembanding; bila Bapanas tidak merespons, tampil pesan jelas (tidak kosong diam-diam).

### F2. Food Market Dashboard (`/dasbor`)
- Filter: komoditas (11), provinsi (38 + Nasional), rentang (30/90/120 hari).
- KPI: harga terkini, Δ7 hari, Δ30 hari, posisi terhadap HAP (status Aman/Waspada/Intervensi), volatilitas 30 hari (CV).
- Grafik tren provinsi vs nasional.
- Tabel peringkat provinsi (harga, Δ7 hari, status) yang bisa diurutkan.
- Indikator wilayah tidak stabil (volatilitas tertinggi).
- **AC:** ganti filter memperbarui semua kartu < 300 ms; sumbu dan legenda berlabel; angka tabular.

### F3. Geographic Food Risk Mapping (`/peta`)
- Peta MapLibre; tiap provinsi berupa lingkaran berwarna sesuai level risiko dan berukuran sesuai harga.
- Mode tampilan: Risiko / Harga / Disparitas terhadap nasional.
- Klik provinsi → panel detail: skor 0–100, level, 5 faktor penyumbang (bar), harga, prediksi, tombol "Lihat rekomendasi".
- **AC:** legenda selalu tampak; warna risiko konsisten di seluruh aplikasi (hijau/kuning/merah).

### F4. AI Price Forecasting (`/prediksi`)
- Model: Gradient Boosting (scikit-learn `HistGradientBoostingRegressor`) global per komoditas, dikalibrasi terhadap baseline naif (bobot α per horizon dipilih di periode validasi 21 hari), memprediksi *log-return* harga h hari ke depan (h = 1…14) dengan fitur lag, rata-rata bergerak, volatilitas, selisih ke nasional, hari dalam minggu, dan curah hujan 7/30 hari.
- Interval keyakinan 80% dari kuantil residu backtest per horizon.
- Grafik aktual (60 hari terakhir) + prediksi + pita interval.
- Kartu akurasi: MAPE model vs MAPE baseline naif (harga tetap) pada horizon 7 hari, di periode uji 21 hari terakhir yang terpisah dari pelatihan dan kalibrasi.
- Deteksi anomali: lonjakan harian dengan z-score > 2,5 terhadap 30 hari sebelumnya ditandai di grafik.
- **AC:** setiap prediksi menampilkan tanggal data terakhir dan metrik akurasinya; tidak ada angka prediksi tanpa interval.

### F5. Smart Distribution Recommendation (`/distribusi`)
- Input: komoditas, provinsi tujuan, volume (kg), ongkos angkut (Rp/kg per 100 km; bawaan Rp 150, dapat diubah), biaya tetap per pengiriman.
- Output: peringkat provinsi pemasok berdasarkan **selisih bersih** = (harga tujuan − harga asal) − ongkos angkut; jarak haversine × faktor jalan 1,3; tanda "lintas laut" bila beda pulau (ditambah biaya penyeberangan).
- Garis rute di peta mini dari pemasok ke tujuan.
- **AC:** asumsi ongkos selalu tampak dan bisa diubah; label "estimasi, bukan penawaran logistik".

### F6. Action Intelligence (di semua halaman detail)
- Mesin aturan menerjemahkan skor & faktor menjadi tindakan per persona: pemerintah (cek stok, operasi pasar/SPHP, koordinasi antardaerah), UMKM (stok lebih awal, substitusi bahan), distributor (ambil dari provinsi X), petani (waktu jual).
- **AC:** setiap tindakan menyebut alasan berbasis angka (mis. "Prediksi +12% dalam 7 hari; 38% di atas HAP").

### F7. AI Decision Assistant (`/asisten` + widget)
- Pertanyaan bebas, contoh: "Kenapa harga cabai di Jawa Barat naik?", "Provinsi mana pemasok bawang termurah untuk DKI?", "Buat ringkasan rapat TPID minggu ini".
- Pipeline: deteksi entitas (komoditas, provinsi) → ambil konteks data (harga, tren, prediksi, risiko, pemasok, hujan) → LLM (Gemini) menyusun jawaban **hanya** dari konteks itu → jika LLM tidak tersedia, jawaban templat berbasis aturan.
- Jawaban menampilkan "Data yang dipakai" (kartu angka) di bawahnya.
- **AC:** asisten menolak menjawab topik di luar pangan; tidak mengarang angka di luar konteks.

### F8. Simulasi Biaya Bahan Baku (`/simulasi`) — Should
- UMKM memasukkan kebutuhan mingguan (mis. 5 kg cabai, 10 kg beras, 3 kg bawang).
- Output: biaya minggu ini vs proyeksi minggu depan (rentang), komoditas penyumbang kenaikan terbesar, saran.

### F9. Rantai Pasok (tab di Dasbor) — Should
- Harga produsen vs konsumen untuk cabai merah keriting, cabai rawit, bawang merah, telur, beras medium; margin (%) per provinsi.

### F10. Metodologi & Data (`/metodologi`)
- Sumber data, tanggal pengambilan, cakupan, cara hitung skor risiko, model, akurasi, keterbatasan.

## 7. Skor risiko (definisi)

Skor 0–100 per komoditas × provinsi, rata-rata berbobot dari lima faktor yang masing-masing dinormalisasi 0–1:

| Faktor | Definisi | Bobot |
| --- | --- | --- |
| Prediksi kenaikan | % perubahan prediksi 7 hari (0% → 0, ≥ 15% → 1) | 0,30 |
| Tekanan terhadap HAP | % harga di atas batas atas HAP (0% → 0, ≥ 40% → 1) | 0,25 |
| Momentum | Δ harga 14 hari terakhir (0% → 0, ≥ 20% → 1) | 0,15 |
| Volatilitas | Koefisien variasi 30 hari (≤ 2% → 0, ≥ 12% → 1) | 0,15 |
| Disparitas | % di atas median nasional antarprovinsi (0% → 0, ≥ 50% → 1) | 0,15 |

Level: **Rendah** < 35, **Sedang** 35–59, **Tinggi** ≥ 60. Curah hujan ekstrem (30 hari > persentil 90 provinsi) ditampilkan sebagai faktor konteks, tidak masuk skor (korelasinya belum diuji kuat; transparan).

## 8. Alur pengguna utama

1. **Analis:** Beranda → klik "Lihat peta risiko" → pilih Cabai Merah Keriting → klik provinsi merah → baca faktor → "Lihat rekomendasi" → daftar pemasok → tanya asisten "buat ringkasan untuk rapat" → salin.
2. **UMKM:** Beranda → Simulasi → isi belanja mingguan → lihat proyeksi → buka Prediksi komoditas penyumbang terbesar.
3. **Distributor:** Distribusi → pilih tujuan DKI Jakarta, komoditas Bawang Merah, 2 ton → lihat 5 pemasok + selisih bersih → ubah ongkos angkut.

## 9. Data

Lihat `docs/DATA.md` untuk katalog lengkap. Ringkas:

| Sumber | Data | Status di MVP |
| --- | --- | --- |
| Panel Harga Pangan Bapanas | Harga harian per provinsi, konsumen & produsen, HAP/HET, status | **Dipakai** (120 hari, 16 seri komoditas, 38 provinsi; harga hari ini diambil live) |
| Open-Meteo (reanalisis ERA5) | Curah hujan harian di titik pusat provinsi | **Dipakai** (pengganti BMKG yang belum punya API historis terbuka) |
| BPS | Inflasi, produksi, populasi | Roadmap (butuh API key) |
| BMKG | Prakiraan cuaca | Roadmap |
| NASA FIRMS | Titik panas | Roadmap (gangguan produksi) |

## 10. Arsitektur ringkas

- **Pipeline data & ML (Python):** `pipeline/collect_bapanas.py` → `pipeline/collect_weather.py` → `pipeline/build_dataset.py` (pembersihan, fitur, model, backtest, skor risiko) → JSON terkompresi di `src/data/`.
- **Web (Next.js 16, App Router, TypeScript, Tailwind 4):** halaman server-rendered membaca JSON; interaksi di klien; grafik Recharts; peta MapLibre GL.
- **API:** `/api/ask` (asisten; Gemini dengan fallback aturan), `/api/data/[commodity]` (CSV unduhan).
- **Deploy:** Vercel. Pembaruan data: jalankan pipeline lalu redeploy (roadmap: Vercel Cron harian).

Detail: `docs/ARCHITECTURE.md`.

## 10b. Realtime

| Lapis | Frekuensi | Isi |
| --- | --- | --- |
| Live | 30 menit | Harga hari ini per provinsi (kartu KPI, peringkat, titik hijau di grafik) dan papan harga |
| Snapshot | Harian 10.00 WIB (GitHub Actions) | Riwayat 120 hari, model dilatih ulang, prediksi, skor risiko |

## 10c. Identitas visual

Logo resmi: bulir padi emas, daun dan sawah hijau, batang grafik naik di dalam lingkaran (`public/brand/`). Palet web mengikuti logo: **hijau tua** #0a3d22 (tulisan "Pangan", hero), **hijau aksi** #13753a, **hijau daun** #2e9e2a (tulisan "Lens"), **limau** #8fd11a (dekorasi), **emas padi** #f5b21b (sorotan tunggal), latar #f7f8f2. Warna risiko: toska #0f9488 (rendah, sengaja bukan hijau brand), jagung #e39b0b (sedang), cabai #d7402b (tinggi). Huruf: Plus Jakarta Sans. Gaya: kartu putih bayangan tipis, tombol membulat, satu sorotan per layar (mengikuti prinsip desain ApiRimba).

## 11. Kebutuhan non-fungsional

- Performa: LCP < 2,5 s di desktop; ukuran data per halaman < 600 KB gzip.
- Aksesibilitas: kontras AA, fokus terlihat, warna risiko selalu disertai teks.
- Kejujuran data: setiap angka punya sumber & tanggal; prediksi selalu dengan interval & akurasi; data contoh (ongkos angkut) diberi label.
- Keamanan: API key hanya di server; rate limit sederhana di `/api/ask`.
- Bahasa: Indonesia (EN di roadmap).

## 12. Metrik keberhasilan

| Metrik | Target MVP |
| --- | --- |
| MAPE prediksi 7 hari | Lebih rendah dari baseline naif pada mayoritas komoditas (ditampilkan apa adanya) |
| Waktu ke insight pertama (juri) | < 30 detik dari beranda ke "provinsi mana berisiko & kenapa" |
| Jawaban asisten berdasar data | 100% jawaban menampilkan kartu "data yang dipakai" |
| Fitur berjalan saat dibuka juri | Semua halaman tanpa login, tanpa error |

## 13. Ruang lingkup MVP vs roadmap

**MVP (dikerjakan):** F1–F7, F8, F9, F10.
**Roadmap:** level kabupaten/kota (Bapanas punya data 514 kab/kota), integrasi BPS & BMKG, notifikasi risiko (email/WhatsApp), Vercel Cron pembaruan harian, model per kabupaten, optimasi rute multi-pemasok, mode bahasa Inggris, akun & langganan wilayah.

## 14. Risiko & mitigasi

| Risiko | Mitigasi |
| --- | --- |
| Endpoint Bapanas berubah/terbatas | Data disimpan sebagai snapshot di repo; skrip bisa diulang; sumber dicantumkan |
| Prediksi meleset saat kejutan (cuaca ekstrem, hari raya) | Interval keyakinan, akurasi ditampilkan, label "alat bantu" |
| Data provinsi bolong pada hari tertentu | Interpolasi maks. 3 hari, provinsi dengan cakupan < 60% ditandai |
| LLM mengarang angka | Konteks terbatas + instruksi ketat + kartu data + fallback aturan |
| Ongkos angkut tidak akurat | Parameter terbuka yang bisa diubah pengguna |

## 15. Etika & atribusi

- Data harga milik Badan Pangan Nasional (Panel Harga Pangan), dipakai untuk tujuan riset/edukasi dengan atribusi.
- Data cuaca: Open-Meteo (CC BY 4.0), reanalisis ERA5 Copernicus.
