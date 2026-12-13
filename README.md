<p align="center"><img src="public/brand/logo-transparent.png" alt="PanganLens: Turning Food Data into Smarter Decisions" width="240"></p>

<h1 align="center">PanganLens</h1>
<p align="center"><b>Dari lahan sampai piring, data jadi keputusan.</b></p>
<p align="center">
  <a href="https://panganlens.vercel.app">Aplikasi live</a> ·
  <a href="https://youtu.be/-wLfo3c794U">Video demo</a> ·
  <a href="docs/PanganLens_Proposal.pdf">Proposal</a> ·
  <a href="#tangkapan-layar">Tangkapan layar</a> ·
  <a href="#coba-dalam-5-menit">Coba dalam 5 menit</a> ·
  <a href="#menjalankan-secara-lokal">Jalankan secara lokal</a>
</p>
<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs" alt="Next.js 16">
  <img src="https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white" alt="TypeScript 5">
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4-0ea5e9?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/Peta-MapLibre-396cb2?logo=maplibre&logoColor=white" alt="MapLibre">
  <img src="https://img.shields.io/badge/Model-scikit--learn-f7931e?logo=scikitlearn&logoColor=white" alt="scikit-learn">
</p>

<p align="center"><img src="docs/screenshots/beranda.webp" alt="Halaman depan PanganLens: dari lahan sampai piring, data jadi keputusan" width="100%"></p>

PanganLens menghubungkan **Petani, Pelaku Usaha, dan Pemerintah** di Kabupaten Indramayu dalam satu aplikasi web. Petani tahu kapan dan di harga berapa sebaiknya menjual, Pelaku Usaha menemukan stok panen terdekat, dan Pemerintah melihat kecamatan mana yang perlu dibantu lebih dulu.

Dibuat untuk **IT Competition 2026, cabang Web Development** (HIMATIF Politeknik Negeri Indramayu). Tema: **Empowering Innovation Through Technology**. Subtema: **Pertanian dan Ketahanan Pangan**. Tim: **Belva Charissa** dan **Salma Az Zahra**.

## Masalahnya, dan untuk siapa

Data pangan sebenarnya tersedia, tetapi tersebar di banyak situs, berbentuk tabel, dan tidak menjawab pertanyaan sehari-hari.

| Siapa | Masalahnya | Yang diberikan PanganLens |
|---|---|---|
| **Petani** | Tidak tahu apakah harganya pas dan kapan sebaiknya menjual | Harga pasar, prediksi 1 atau 2 minggu, saran harga jual, dan saran kerja dari cuaca |
| **Pelaku Usaha** (warung, katering, depot) | Sulit menemukan pasokan terdekat dan membandingkan harganya | Peta stok panen, perbandingan harga, dan pemesanan langsung ke petani |
| **Pemerintah** | Terlambat melihat kecamatan yang rawan dan sulit menentukan bantuan | Skor ketahanan 31 kecamatan, bantuan yang cocok, dan pelacakan penyalurannya |

## Yang membuatnya berbeda

### Satu aksi, tiga layar

Petani mengunggah hasil panen satu kali. Stok itu muncul di peta Pelaku Usaha untuk dipesan, dan angka pasokan di layar Pemerintah ikut berubah.

```mermaid
flowchart LR
  A[Petani<br/>unggah hasil panen] --> B[Pelaku Usaha<br/>lihat di peta, lalu pesan]
  B --> C[Petani<br/>terima atau tolak]
  C --> D[Pelaku Usaha<br/>dapat kabar]
  A --> E[Pemerintah<br/>angka pasokan dan peta]
```

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/screenshots/unggah-panen.webp" alt="1. Petani mengunggah: Formulir dengan saran harga" width="100%"><br><b>1. Petani mengunggah</b><br>Formulir dengan saran harga</td>
    <td width="50%" valign="top"><img src="docs/screenshots/peta-pangan.webp" alt="2. Pelaku Usaha memesan: Stok panen terdekat di peta" width="100%"><br><b>2. Pelaku Usaha memesan</b><br>Stok panen terdekat di peta</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/screenshots/pesanan-masuk.webp" alt="3. Petani menjawab: Terima, atau tolak dengan alasan" width="100%"><br><b>3. Petani menjawab</b><br>Terima, atau tolak dengan alasan</td>
    <td width="50%" valign="top"><img src="docs/screenshots/pemerintah-beranda.webp" alt="4. Pemerintah memantau: Angka pasokan dan kecamatan rawan" width="100%"><br><b>4. Pemerintah memantau</b><br>Angka pasokan dan kecamatan rawan</td>
  </tr>
</table>

### Dari kecamatan rawan sampai bantuan tiba

Pemerintah memilih kecamatan di peta skor, melihat aspek yang paling lemah, lalu memilih bantuan yang sesuai. Setiap usulan mendapat kode lacak dan melewati lima tahap: direncanakan, disetujui, dikirim, tiba di kecamatan, sampai ke warga.

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/screenshots/bantuan-wilayah.webp" alt="Lihat masalahnya: Skor dan aspek terlemah kecamatan" width="100%"><br><b>Lihat masalahnya</b><br>Skor dan aspek terlemah kecamatan</td>
    <td width="50%" valign="top"><img src="docs/screenshots/bantuan-lacak.webp" alt="Pilih dan lacak bantuan: Jumlah, biaya, dan tahap penyaluran" width="100%"><br><b>Pilih dan lacak bantuan</b><br>Jumlah, biaya, dan tahap penyaluran</td>
  </tr>
</table>

### Prediksi yang jujur

Setiap prediksi menampilkan rentang harga dan rata-rata melesetnya. Jika model tidak lebih baik daripada patokan sederhana "harga tetap sama", aplikasi memakai patokan itu dan mengatakannya kepada pengguna.

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/screenshots/prediksi.webp" alt="Harga beli: Harga wajar dan perkiraannya" width="100%"><br><b>Harga beli</b><br>Harga wajar dan perkiraannya</td>
    <td width="50%" valign="top"><img src="docs/screenshots/pantau-harga.webp" alt="Pantau harga: Posisi harga terhadap batas HAP" width="100%"><br><b>Pantau harga</b><br>Posisi harga terhadap batas HAP</td>
  </tr>
</table>

## Tangkapan layar

Hasil panen, pesanan, penjualan, dan bantuan di gambar ini adalah data contoh.

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/screenshots/petani-beranda.webp" alt="Beranda Petani: Cuaca, pintasan, dan pesanan terbaru" width="100%"><br><b>Beranda Petani</b><br>Cuaca, pintasan, dan pesanan terbaru</td>
    <td width="50%" valign="top"><img src="docs/screenshots/cuaca.webp" alt="Cuaca &amp; tanam: Prakiraan dan jendela tanam" width="100%"><br><b>Cuaca &amp; tanam</b><br>Prakiraan dan jendela tanam</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/screenshots/hasil-panen.webp" alt="Hasil panen saya: Status setiap hasil panen" width="100%"><br><b>Hasil panen saya</b><br>Status setiap hasil panen</td>
    <td width="50%" valign="top"><img src="docs/screenshots/usaha-beranda.webp" alt="Beranda Pelaku Usaha: Pesanan dan keputusan beli" width="100%"><br><b>Beranda Pelaku Usaha</b><br>Pesanan dan keputusan beli</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><img src="docs/screenshots/usaha-pesanan.webp" alt="Pesanan saya: Status dan total harga" width="100%"><br><b>Pesanan saya</b><br>Status dan total harga</td>
    <td width="50%" valign="top"><img src="docs/screenshots/penjualan-daerah.webp" alt="Penjualan daerah: Penjualan per komoditas dan waktu" width="100%"><br><b>Penjualan daerah</b><br>Penjualan per komoditas dan waktu</td>
  </tr>
</table>

### Di ponsel

<p align="center"><img src="docs/screenshots/ponsel.webp" alt="Beranda Petani, beranda Pelaku Usaha, Peta pangan, dan Bantuan wilayah di ponsel" width="100%"></p>

## Coba dalam 5 menit

Buka [panganlens.vercel.app/masuk?demo=1](https://panganlens.vercel.app/masuk?demo=1) dan pilih peran, tanpa mendaftar. Pakai **satu peramban yang sama** untuk semua langkah, karena data demo disimpan di perangkat.

| # | Masuk sebagai | Yang dilakukan | Yang terlihat |
|---|---|---|---|
| 1 | Petani | **Unggah hasil panen → Isi dengan contoh**, lalu simpan | Saran harga dari harga pasar, dan hasil panen baru di **Hasil panen saya** |
| 2 | Pelaku Usaha | Buka **Peta pangan**, pilih hasil panen, isi jumlah, lalu pesan | Total harga dihitung otomatis dan pesanan masuk ke **Pesanan saya** |
| 3 | Petani | Buka **Pesanan masuk**, terima atau tolak pesanan | Status pesanan berubah, termasuk di akun Pelaku Usaha |
| 4 | Pemerintah | Buka **Bantuan wilayah**, pilih kecamatan, lalu kirim usulan | Masalah utama, bantuan yang cocok, dan kode lacak |
| 5 | Semua peran | Buka menu harga (**Harga jual**, **Harga beli**, atau **Pantau harga**) | Harga pasar, prediksi, rentang, dan ketepatannya |

Untuk berganti peran, tekan **Keluar**, lalu masuk lagi. Untuk mengulang dari awal, tekan **Kembalikan data awal** di beranda Pemerintah.

**Akun demo** (sandi semuanya `demo123`):

| Peran | Email |
|---|---|
| Petani | `petani@panganlens.id` |
| Pelaku Usaha | `usaha@panganlens.id` |
| Pemerintah | `pemerintah@panganlens.id` |

## Fitur

### Petani

- **Cuaca di lokasimu:** prakiraan 7 hari dan per 2 jam, diterjemahkan menjadi saran kerja seperti "jemur di tempat teduh".
- **Peringatan dini:** peringatan cuaca resmi BMKG untuk Jawa Barat.
- **Kapan menanam:** jendela tanam padi, bawang merah, cabai rawit, dan jagung, serta kalender tanam dan panen.
- **Jual hasil panen:** formulir dengan saran harga dan tombol **Pakai harga pasar**.
- **Pesanan masuk:** terima pesanan, atau tolak dengan alasan.

### Pelaku Usaha

- **Peta pangan:** saring stok panen menurut komoditas dan jarak, lalu urutkan dari yang paling dekat atau paling murah.
- **Perbandingan harga:** termurah, rata-rata, dan termahal untuk setiap komoditas.
- **Pesanan saya:** status, total harga, dan tombol WhatsApp untuk menghubungi petani.
- **Harga beli:** saran membeli sekarang atau menunggu, berdasarkan prediksi.

### Pemerintah

- **Angka pasokan:** stok, berat, jumlah petani, dan pasokan setiap komoditas.
- **Bantuan wilayah:** skor kecamatan, masalah utama, sepuluh jenis bantuan dengan perkiraan biaya, dan pelacakan lima tahap.
- **Penjualan daerah:** nilai penjualan per komoditas, waktu, dan kecamatan.
- **Pantau harga:** harga terbaru dari Bapanas, posisinya terhadap Harga Acuan Pemerintah (HAP), dan saran tindakan.

### Untuk semua peran

- **Cara kerja:** panduan langkah demi langkah yang tampil saat pertama masuk dan bisa dibuka lagi dari menu.
- **Notifikasi:** kabar baru sesuai peran, dengan bunyi yang bisa dimatikan.
- **Nyaman dipakai:** tampilan untuk ponsel dan laptop, label untuk pembaca layar, dan dukungan *reduced motion*.

## Kesesuaian dengan tema

| Unsur | Wujudnya di PanganLens |
|---|---|
| **Innovation** | Tiga peran terhubung dalam satu alur, dan prediksi yang terbuka soal ketepatannya |
| **Technology** | Pembelajaran mesin untuk prediksi harga, peta interaktif, data cuaca, dan harga harian Bapanas |
| **Empowering** | Petani, warung, dan dinas mendapat analisis data dalam bahasa yang mudah dipahami |
| **Pertanian** | Saran harga jual, cuaca, jendela tanam, kalender, dan pasar langsung untuk hasil panen |
| **Ketahanan pangan** | Skor lima aspek per kecamatan yang langsung dihubungkan dengan pilihan bantuan |

## Arsitektur

Satu aplikasi Next.js berisi halaman, API route, dan penjaga akses. Model dilatih di luar aplikasi, lalu hasilnya disimpan sebagai JSON di repo.

```mermaid
flowchart LR
  S[Bapanas, Open-Meteo, BMKG] --> P[Pipeline Python<br/>bersihkan data, latih model]
  P --> J[(JSON di repo<br/>harga dan prediksi)]
  J --> W[Aplikasi Next.js<br/>di Vercel]
  S -->|cuaca dan peringatan| W
  W --> U[Peramban pengguna]
  S -->|harga terbaru| U
  U <--> L[(localStorage<br/>panen, pesanan, bantuan)]
```

| Lapisan | Teknologi |
|---|---|
| Tampilan | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Recharts |
| Peta | MapLibre GL, CARTO Positron, citra Esri World Imagery |
| Server | Route handler Next.js, `src/proxy.ts`, validasi Zod |
| Penyimpanan | `localStorage` lewat satu modul, `src/lib/store.ts` |
| Data dan model | Python, pandas, scikit-learn |
| Pengujian dan hosting | Vitest, Vercel |

### Struktur proyek

```
src/
  app/          halaman per peran dan API route
  components/   antarmuka, peta, grafik, notifikasi, panduan
  lib/          penyimpanan, sesi, rekomendasi harga, skor ketahanan
  data/         JSON siap pakai: harga, prediksi, batas kecamatan
  proxy.ts      penjaga sesi dan peran
pipeline/       pengumpulan data dan pelatihan model (Python)
data/           data mentah dan hasil uji model (CSV)
tests/          uji rekomendasi harga dan skor ketahanan
scripts/        salin worker peta dan pembaruan data
docs/           dokumen produk, katalog data, tangkapan layar
```

### Keamanan dan privasi

- **Peran dijaga di server.** Pengguna yang membuka halaman peran lain diarahkan kembali ke berandanya.
- **Cookie sesi** ditandatangani (HMAC-SHA256), `httpOnly`, dan `secure` di produksi.
- **Sandi akun lokal** disimpan sebagai hash SHA-256 dengan *salt* per akun.
- **Koordinat lokasi** hanya diolah di peramban untuk mencari kecamatan terdekat.

## Data dan model

| Data | Sumber | Keterangan |
|---|---|---|
| Harga harian | Panel Harga Pangan, Badan Pangan Nasional | 60.836 baris, 11 komoditas, 38 provinsi, 120 hari (4 Agustus sampai 1 Desember 2026) |
| Harga terbaru | Panel Harga Pangan, Badan Pangan Nasional | Diambil langsung oleh peramban di menu **Pantau harga**. Layar lain memakai riwayat di atas. |
| Cuaca | Open-Meteo | Prakiraan per kecamatan dan riwayat curah hujan |
| Peringatan dini cuaca | BMKG | Peringatan resmi untuk Jawa Barat |
| Skor ketahanan | Gabungan data resmi dan simulasi | 2 dari 10 indikator memakai data resmi Bapanas, 8 lainnya masih simulasi |
| Hasil panen, pesanan, penjualan, bantuan | Data contoh | Tersimpan di perangkat pengguna |

**Prediksi harga** memakai *HistGradientBoosting* untuk setiap komoditas, dengan jangka 1 sampai 14 hari. Tabel ini menunjukkan rata-rata meleset (MAPE) untuk prediksi 7 hari pada data uji; makin kecil makin baik.

| Komoditas | Model | Patokan "harga tetap" | Yang dipakai |
|---|---|---|---|
| Beras medium | **0,97%** | 1,02% | Model |
| Bawang merah | **2,66%** | 2,84% | Model |
| Cabai rawit merah | **5,03%** | 5,18% | Model |
| Telur ayam ras | 1,51% | 1,51% | Patokan |
| Cabai merah keriting | 5,48% | **5,38%** | Patokan |

**Skor ketahanan** bernilai 0 sampai 100 dari lima aspek: cukup, aman, bergizi, merata, dan terjangkau.

Selengkapnya: [proposal](docs/PanganLens_Proposal.pdf) · [katalog data](docs/DATA.md) · [rencana awal produk](docs/PRD.md)

## Menjalankan secara lokal

**Yang dibutuhkan:** [Node.js](https://nodejs.org) 20.9 atau lebih baru (sudah termasuk npm) dan [Git](https://git-scm.com). Bisa di Windows, macOS, atau Linux, tanpa kunci API.

1. Unduh kodenya.

   ```bash
   git clone https://github.com/BelvaCharissa/PanganLens.git
   cd PanganLens
   ```

2. Pasang pustaka yang dibutuhkan. Langkah ini juga menyiapkan berkas untuk peta.

   ```bash
   npm install
   ```

3. Jalankan aplikasinya.

   ```bash
   npm run dev
   ```

4. Buka http://localhost:3000/masuk?demo=1 dan pilih peran, atau masuk dengan [akun demo](#coba-dalam-5-menit).

**Database:** PanganLens tidak memakai server database, jadi tidak ada berkas SQL yang perlu diimpor. Data harga dan prediksi sudah ada di `src/data/` dan `data/`.

| Variabel | Wajib? | Keterangan |
|---|---|---|
| `SESSION_SECRET` | Hanya di produksi | Teks acak yang panjang untuk menandatangani sesi. Simpan di `.env.local`. |

Perintah lain:

```bash
npm test           # 22 uji otomatis
npm run lint
npm run build      # lalu npm start untuk versi produksi
```

<details>
<summary><b>Kalau ada kendala</b></summary>

| Gejala | Solusi |
|---|---|
| Terbuka di port lain, misalnya 3001 | Port 3000 sedang dipakai. Buka alamat yang tertulis di terminal. |
| Peta kosong atau abu-abu | Jalankan lagi `npm install` supaya worker peta tersalin ke `public/`. |
| Harga terbaru tidak muncul | Server Bapanas hanya menerima koneksi dari Indonesia. Aplikasi memakai riwayat harga di repo. |
| Data demo berantakan | Tekan **Kembalikan data awal** di beranda Pemerintah. |

</details>

<details>
<summary><b>Memperbarui data dan melatih ulang model</b></summary>

Langkah ini opsional. Butuh Python 3.11 atau lebih baru dan koneksi dari Indonesia.

```bash
pip install -r pipeline/requirements.txt
python pipeline/collect_bapanas.py 120     # harga 120 hari
python pipeline/collect_weather.py         # curah hujan
python pipeline/build_dataset.py           # latih model, tulis ulang src/data
```

Di Windows: `powershell -ExecutionPolicy Bypass -File scripts/update-data.ps1`

</details>

## Keterbatasan saat ini

- Data pengguna tersimpan di satu peramban, jadi belum tersinkron antarperangkat.
- Harga masih tingkat provinsi, dan prediksi dihitung dari riwayat sampai 1 Desember 2026.
- Riwayat 120 hari belum cukup untuk membaca pola musiman tahunan.
- Sebagian besar indikator skor ketahanan masih simulasi, jadi skornya belum bisa dipakai untuk keputusan resmi.

## Potensi pengembangan

| Tahap | Rencana |
|---|---|
| Jangka pendek | Akun dan database server, notifikasi WhatsApp, data resmi untuk indikator skor |
| Jangka menengah | Harga per kabupaten dan pasar, riwayat lebih panjang, mode luring |
| Jangka panjang | Kabupaten lain, integrasi program dinas, pembayaran terverifikasi |

## Lisensi dan kredit

Kode berlisensi [MIT](LICENSE). Data harga dari Panel Harga Pangan Badan Pangan Nasional, data cuaca dari [Open-Meteo](https://open-meteo.com) (CC BY 4.0), dan peringatan dini dari BMKG. Peta memakai CARTO, OpenStreetMap, dan Esri World Imagery, dengan batas wilayah dari geoBoundaries. Logo dan ilustrasi adalah karya tim.

PanganLens adalah alat bantu keputusan, bukan sumber harga resmi.
