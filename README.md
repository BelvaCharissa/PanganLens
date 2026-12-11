# PanganLens

<div align="center">

<img src="public/brand/logo-full.png" alt="PanganLens" height="84" />

### Dari lahan sampai piring, data jadi keputusan.

Platform *decision intelligence* ketahanan pangan untuk Kabupaten Indramayu: <br/>Petani, Pelaku Usaha, dan Pemerintah dalam satu lingkaran keputusan.

[![Live](https://img.shields.io/badge/live-panganlens.vercel.app-1f9d55?style=for-the-badge)](https://panganlens.vercel.app)
![Next.js](https://img.shields.io/badge/Next.js_16-000?style=for-the-badge&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=fff)
![Tailwind](https://img.shields.io/badge/Tailwind_4-0ea5e9?style=for-the-badge&logo=tailwindcss&logoColor=fff)

<img src="public/art/l-ladang.jpg" alt="Ladang Indramayu" width="100%" />

</div>

> Karya untuk **IT Competition 2026, cabang Web Development** (HIMATIF Politeknik Negeri Indramayu).
> Tema **Empowering Innovation Through Technology**, subtema **Pertanian dan Ketahanan Pangan**.
> Keluarannya adalah alat bantu keputusan, bukan sumber harga resmi. Prediksi disertai rentang keyakinan dan akurasi.

## Tautan karya

| | Tautan |
| --- | --- |
| Live demo | **https://panganlens.vercel.app** (masuk tanpa daftar: `/masuk?demo=1`) |
| Video demo | https://youtu.be/-wLfo3c794U |
| Proposal singkat (PDF) | (menyusul) |
| Repositori | https://github.com/BelvaCharissa/PanganLens |

---

## Isi

- [Tautan karya](#tautan-karya)
- [Kenapa PanganLens](#kenapa-panganlens)
- [Kesesuaian dengan tema](#kesesuaian-dengan-tema)
- [Layar](#layar)
- [Fitur](#fitur)
- [Peran dan akun demo](#peran-dan-akun-demo)
- [Alur satu aksi, tiga layar](#alur-satu-aksi-tiga-layar)
- [Arsitektur](#arsitektur)
- [Rute](#rute)
- [Keamanan](#keamanan)
- [Data dan model](#data-dan-model)
- [Menjalankan secara lokal](#menjalankan-secara-lokal)
- [Database dan data](#database-dan-data)
- [Struktur proyek](#struktur-proyek)
- [Potensi pengembangan](#potensi-pengembangan)
- [Teknologi dan lisensi](#teknologi-dan-lisensi)

## Kenapa PanganLens

Tiga pihak di rantai pangan Indramayu bekerja tanpa melihat satu sama lain:

- **Petani** menjual panen tanpa tahu apakah harganya pas, dan sering menjual di waktu yang kurang tepat.
- **Pelaku Usaha** (warung, katering, depot) sulit menemukan pasokan terdekat dan membandingkan harganya.
- **Pemerintah** terlambat melihat kecamatan yang rawan, dan tidak tahu langkah berikutnya untuk memperbaikinya.

PanganLens menyambungkan ketiganya dalam satu lingkaran keputusan: harga dan prediksi untuk memutuskan kapan menjual, jual hasil panen dan pesanan untuk mempertemukan Petani dengan Pelaku Usaha, serta skor ketahanan per kecamatan untuk menentukan langkah Pemerintah.

## Kesesuaian dengan tema

| Unsur tema | Cara PanganLens mewujudkannya |
| --- | --- |
| **Innovation** | Satu aksi Petani (unggah hasil panen) langsung terlihat di layar Pelaku Usaha dan Pemerintah. Prediksi harga 7 atau 14 hari dengan rentang 80% dan pembanding baseline. Jalur "dari rawan sampai membaik" per kecamatan. |
| **Technology** | Model *gradient boosting* untuk prediksi harga, skor ketahanan 5 pilar, peta MapLibre dengan citra satelit, cuaca di lokasi pengguna lewat geolocation, notifikasi dengan bunyi, dan penyimpanan lokal-pertama. |
| **Pertanian** | Saran harga jual, cuaca, jendela tanam, dan kalender tanam-panen per kecamatan untuk petani. Petani mendapat panduan harga jual yang pas. Pelaku Usaha membandingkan harga termurah, rata-rata, dan termahal, lalu memesan. Pemerintah mengirim bantuan yang dilacak sampai ke warga, dan menyambungkan pasokan panen ke wilayah yang membutuhkan. |
| **Ketahanan pangan** | Skor 0 sampai 100 untuk ketersediaan, keamanan, gizi, pemerataan, dan keterjangkauan tiap kecamatan, lengkap dengan pilar terlemah dan langkah berikutnya. |

## Layar

### Halaman depan

<img src="docs/screenshots/beranda.jpg" alt="Halaman depan PanganLens di atas ladang dengan tombol Coba demo" width="100%" />

### Petani: cuaca, pesanan masuk, dan jual hasil panen

Beranda Petani berisi cuaca di lokasinya, empat pintasan ringkas, dan tiga pesanan terbaru dari pembeli. Pesanan lainnya ada di menu **Pesanan masuk**.

<img src="docs/screenshots/petani-beranda.jpg" alt="Beranda Petani: cuaca hari ini, empat pintasan, pesanan masuk terbaru" width="100%" />

| Pesanan masuk | Unggah hasil panen (dengan contoh isian) |
| --- | --- |
| <img src="docs/screenshots/pesanan-masuk.jpg" alt="Pesanan masuk di beranda Petani dengan tombol Terima dan Tolak" /> | <img src="docs/screenshots/unggah-panen.jpg" alt="Formulir unggah hasil panen yang sudah diisi contoh" /> |

<img src="docs/screenshots/cuaca.jpg" alt="Cuaca dan tanam: prakiraan 7 hari, per 2 jam, jendela tanam padi, bawang merah, cabai rawit, jagung" width="100%" />

### Pelaku Usaha: cari stok panen dan pantau pesanan

<img src="docs/screenshots/usaha-beranda.jpg" alt="Beranda Pelaku Usaha: pintasan pesanan dan keputusan beli" width="100%" />

| Pesanan saya | Harga beli & prediksi |
| --- | --- |
| <img src="docs/screenshots/usaha-pesanan.jpg" alt="Pesanan saya: ringkasan jumlah per status dan daftar pesanan" /> | <img src="docs/screenshots/prediksi.jpg" alt="Harga dan prediksi 1 atau 2 minggu dengan rentang harga" /> |

### Peta pangan

Stok panen petani dan pelaku pangan di peta. Pilih kecamatanmu, peta langsung mendekat ke kecamatan itu dan jarak ke tiap hasil panen dihitung dari sana.

<img src="docs/screenshots/peta-pangan.jpg" alt="Peta pangan Indramayu dengan stok panen, filter, dan perbandingan harga" width="100%" />

### Pemerintah: bantuan wilayah dan penjualan daerah

<img src="docs/screenshots/pemerintah-beranda.jpg" alt="Beranda Pemerintah: angka pasokan, peta wilayah prioritas, lima kecamatan paling rawan" width="100%" />

Menu **Bantuan wilayah** menggabungkan peta skor dan bantuan: pilih kecamatan, pilih bantuan yang cocok dengan aspek paling lemahnya, kirim usulan, lalu lacak tahapnya (Direncanakan, Disetujui, Dikirim, Tiba di kecamatan, Sampai ke warga) dengan kode BP-.

<img src="docs/screenshots/bantuan-wilayah.jpg" alt="Bantuan wilayah: peta skor kecamatan dan masalah utama Gantar" width="100%" />

<img src="docs/screenshots/bantuan-lacak.jpg" alt="Kartu bantuan bergambar untuk Krangkeng dan daftar lacak bantuan per tahap" width="100%" />

Menu **Penjualan daerah** menunjukkan hasil panen yang terjual lewat PanganLens dan nilainya dalam rupiah, per komoditas, per bulan, dan per kecamatan.

<img src="docs/screenshots/penjualan-daerah.jpg" alt="Penjualan daerah: nilai penjualan beras per bulan di Indramayu" width="100%" />

### Di ponsel

<p>
  <img src="docs/screenshots/petani-mobile.jpg" alt="Beranda Petani di ponsel" width="270" />
  &nbsp;
  <img src="docs/screenshots/usaha-mobile.jpg" alt="Beranda Pelaku Usaha di ponsel" width="270" />
  &nbsp;
  <img src="docs/screenshots/peta-mobile.jpg" alt="Peta pangan di ponsel" width="270" />
</p>

## Fitur

### Petani

| Fitur | Detail |
| --- | --- |
| Cuaca di lokasimu | Memakai geolocation untuk memilih kecamatan terdekat. Bila izin ditolak atau di luar Indramayu, memakai kecamatan asal akun dengan catatan. Saran kerja harian di bagian paling atas. |
| Pintasan KPI | Hasil panen yang dijual, pesanan menunggu, harga cabai hari ini, dan cuaca, masing-masing menuju bagiannya. |
| Pesanan masuk | Beranda menampilkan tiga pesanan terbaru (yang menunggu jawaban didahulukan); semuanya ada di menu Pesanan masuk. Tombol Terima, atau Tolak dengan alasan. |
| Prakiraan cuaca | Beranda cukup 7 hari ke depan; rincian per 2 jam dan jendela tanam (padi, bawang merah, cabai rawit, jagung) ada di Cuaca & tanam. |
| Notifikasi lonceng | Kabar pesanan baru dan sinyal jual komoditas, disertai bunyi *cring* yang bisa dimatikan. Muncul setelah panduan Cara kerja selesai. |
| Keputusan hari ini | Jual lebih awal, tahan, atau jual bertahap, dengan alasan dan kisaran harga. |
| Hasil panen saya | Banyak hasil panen dengan status tersedia, dipesan, terjual, atau kedaluwarsa, dan penilaian apakah harganya sudah pas. |
| Unggah hasil panen | Komoditas, tanggal panen, jumlah, harga, kecamatan, desa, foto, dengan kisaran harga yang pas. Tombol "Isi dengan contoh" mengisi formulir dengan contoh isian. |
| Kalender tanam dan panen | Tombol mengambang di kanan bawah yang ikut saat menggulir; juga ada di Cuaca & tanam. |

### Pelaku Usaha

| Fitur | Detail |
| --- | --- |
| Pintasan KPI | Pesanan menunggu, pesanan diterima, stok panen tersedia, harga cabai hari ini. |
| Pesan hasil panen | Pilih hasil panen di peta, isi jumlah kg, lalu kirim; Petani yang menerima atau menolak. |
| Pesanan saya | Ringkasan jumlah per status, daftar lengkap dengan total harga, dan tombol WhatsApp setelah diterima. |
| Notifikasi lonceng | Kabar saat Petani mengonfirmasi atau menolak pesananmu, dengan bunyi *cring*. |
| Peta pangan | Pilih kecamatanmu dan peta langsung mendekat ke sana. Filter komoditas, jarak, dan harga, plus perbandingan harga termurah, rata-rata, termahal. |
| Harga beli yang wajar | Kisaran harga dan saran beli sekarang atau menunggu, dari prediksi. |

### Pemerintah

| Fitur | Detail |
| --- | --- |
| Angka pasokan | Stok panen yang dijual, volume, jumlah petani, dan pasokan per komoditas, berubah saat Petani mengunggah. |
| Peta wilayah prioritas | Citra satelit, warna sesuai skor ketahanan, titik foto untuk stok panen. Dari kecamatan terpilih langsung ke Bantuan wilayah. |
| Bantuan wilayah | Peta skor semua kecamatan, masalah utama tiap kecamatan, bantuan yang cocok (mis. PMT balita, beras SPHP, pasar murah keliling) dengan jumlah dan perkiraan biaya, lalu pelacakan lima tahap sampai ke warga dengan kode BP-. |
| Penjualan daerah | Hasil panen yang terjual lewat PanganLens dan nilainya dalam rupiah, per komoditas, per bulan atau tahun, dan per kecamatan. |
| Skor ketahanan | Skor 5 pilar per kecamatan Indramayu dan kabupaten/kota Jawa Barat, dengan sumber dan status indikator. |

### Untuk semua peran

| Fitur | Detail |
| --- | --- |
| Cara kerja | Panduan langkah demi langkah per peran, kartu di tengah layar dengan sorotan pada bagian yang dijelaskan. Muncul otomatis saat pertama masuk, bisa dibuka lagi dari menu. |
| Harga & prediksi | Harga terkini, prediksi 7 atau 14 hari dengan rentang 80% dan 95%, akurasi (MAPE) dibanding baseline, dan kisaran harga yang pas. |
| Cuaca & tanam | Prakiraan 7 hari dan per 2 jam, jendela tanam dari curah hujan, kalender tanam dan panen 12 bulan. |
| Responsif | Sidebar menjadi menu di ponsel, panel peta menjadi lembar geser, target sentuh minimal 44 px. |
| Aksesibel | Tautan lewati ke konten, fokus terlihat, kontras teks, label untuk pembaca layar, dan dukungan *reduced motion*. |

## Peran dan akun demo

Demo langsung: **https://panganlens.vercel.app**. Masuk tanpa mendaftar lewat `/masuk?demo=1`, atau pakai akun demo dengan sandi `demo123`:

| Peran | Email | Yang bisa dicoba |
| --- | --- | --- |
| Petani | `petani@pangansense.id` | Cuaca di lokasimu, unggah hasil panen, jawab pesanan masuk |
| Pelaku Usaha | `usaha@pangansense.id` | Cari stok panen di peta, pesan, pantau pesanan dan notifikasi |
| Pemerintah | `pemerintah@pangansense.id` | Peta wilayah prioritas, Bantuan wilayah, Penjualan daerah |

Bisa juga mendaftar sebagai Petani atau Pelaku Usaha dengan nama sendiri; akun itu disimpan di perangkat dan otomatis diberi contoh pesanan agar layarnya tidak kosong. Tombol "Reset data demo" ada di beranda Pemerintah.

**Untuk juri:** buka `/masuk?demo=1`, pilih satu peran, lalu coba alurnya: sebagai Petani, konfirmasi satu pesanan; ganti ke Pelaku Usaha dengan keluar dan masuk lagi untuk melihat statusnya berubah; lalu masuk sebagai Pemerintah untuk melihat dampaknya di peta.

## Alur satu aksi, tiga layar

```mermaid
flowchart LR
  P[Petani<br/>unggah hasil panen] --> L[(Hasil panen<br/>tersimpan lokal)]
  L --> U[Pelaku Usaha<br/>lihat di peta, pesan]
  U --> R[(Pesanan<br/>menunggu)]
  R --> P2[Petani<br/>konfirmasi atau tolak]
  P2 --> N[Notifikasi<br/>ke Pelaku Usaha]
  L --> G[Pemerintah<br/>angka pasokan dan peta]
  G --> S[Skor ketahanan<br/>jalur perbaikan wilayah]
```

## Arsitektur

Satu aplikasi Next.js: halaman, API route, dan penjaga akses dalam satu proyek, sehingga satu deploy gratis di Vercel cukup. Model prediksi dilatih di luar aplikasi, hasilnya berupa JSON statis.

```mermaid
flowchart LR
  subgraph Browser
    UI[React pages<br/>MapLibre + Tailwind]
    LS[(localStorage<br/>hasil panen, pesanan, bantuan, akun)]
    BP[Harga hari ini<br/>langsung dari Bapanas]
  end
  subgraph Vercel
    PX[proxy.ts<br/>sesi + penjaga peran]
    API[API route<br/>sesi, cuaca, cadangan harga]
  end
  subgraph Pipeline["Pipeline (Python)"]
    PY[collect, build_dataset<br/>HistGradientBoosting]
    JS[(JSON snapshot<br/>harga, prediksi, skor)]
  end
  EXT[Bapanas · Open-Meteo]

  UI <--> LS
  UI --> PX --> API
  UI --> BP --> EXT
  API --> EXT
  PY --> JS --> UI
  EXT --> PY
```

| Lapisan | Teknologi |
| --- | --- |
| Frontend | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, MapLibre GL, Recharts |
| Penyimpanan | `localStorage` lewat `src/lib/store.ts` (`useSyncExternalStore`, sinkron antar tab lewat event `storage`), mudah diganti ke basis data server |
| Backend | Route handler Next.js di Vercel, `src/proxy.ts`, validasi Zod |
| Sesi | Cookie bertanda tangan (HMAC), peran dicek di server |
| Data dan model | Python, pandas, scikit-learn, snapshot JSON di repo |
| Pengujian | Vitest |

## Rute

| Rute | Akses | Isi |
| --- | --- | --- |
| `/` | Publik | Halaman depan |
| `/metodologi`, `/status` | Publik | Sumber, model, keterbatasan, status data |
| `/masuk`, `/daftar` | Publik | Masuk (termasuk demo) dan daftar |
| `/petani`, `/petani/lapak`, `/petani/lapak/baru`, `/petani/pesanan` | Petani | Beranda, hasil panen saya, unggah hasil panen, pesanan masuk |
| `/usaha`, `/usaha/pesanan` | Pelaku Usaha | Beranda, pesanan saya |
| `/pemerintah`, `/pemerintah/bantuan`, `/pemerintah/komoditas/[slug]` | Pemerintah | Beranda, Bantuan wilayah, Penjualan daerah |
| `/peta`, `/prediksi`, `/cuaca` | Masuk diperlukan | Peta pangan, harga & prediksi, cuaca & tanam |
| `/skor` | Masuk diperlukan | Skor ketahanan lengkap |
| `/api/session` | Publik | Masuk demo, masuk, pindah peran demo, keluar |

## Keamanan

- **Peran dijaga di server.** `src/proxy.ts` memverifikasi cookie sesi dan mengarahkan pengguna yang membuka area peran lain kembali ke berandanya.
- **Cookie sesi** `httpOnly`, `sameSite=lax`, dan `secure` di produksi, ditandatangani dengan `SESSION_SECRET`.
- **Validasi masukan** dengan Zod di rute sesi; pesan galat tidak membocorkan apakah suatu email terdaftar.
- **Sandi akun lokal** tidak disimpan polos; diringkas dengan SHA-256 dan *salt* per akun di perangkat.
- **Privasi lokasi:** koordinat geolocation hanya dipakai di peramban untuk memilih kecamatan terdekat dan tidak dikirim ke server. Hasil panen hanya menampilkan lokasi setingkat desa dan kecamatan.
- **Tanpa kunci rahasia di klien.** Aplikasi berjalan tanpa kunci API apa pun.

## Data dan model

- **Panel Harga Pangan, Badan Pangan Nasional**: harga harian per provinsi, HAP/HET. Riwayat 120 hari (60.836 baris) ada di repo; harga hari ini diambil langsung dari browser pengunjung.
- **Open-Meteo**: prakiraan cuaca harian dan per jam per kecamatan.

- **Model prediksi:** *HistGradientBoosting* dilatih per komoditas dan diuji mundur (*backtest*). Aplikasi menampilkan MAPE model dibanding baseline, dan memakai baseline bila model tidak mengalahkannya.
- **Skor ketahanan:** lima pilar (cukup, aman, bergizi, merata, terjangkau) dari indikator terbuka; indikator yang belum tersedia ditandai "Data belum cukup", bukan diisi angka palsu.
- **Data contoh:** hasil panen, pesanan, dan bantuan demo adalah simulasi dan disimpan lokal di perangkat.

Detail: [`docs/DATA.md`](docs/DATA.md) · [`docs/PRD.md`](docs/PRD.md) · [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)

## Menjalankan secara lokal

### Prasyarat

| Perangkat | Versi | Cek dengan |
| --- | --- | --- |
| [Node.js](https://nodejs.org) | 20.9 atau lebih baru (disarankan versi LTS) | `node -v` |
| npm | ikut terpasang bersama Node.js | `npm -v` |
| [Git](https://git-scm.com) | versi apa pun | `git --version` |

Tidak perlu server database, kunci API, maupun Python untuk menjalankan aplikasi. Langkah di bawah berlaku untuk Windows, macOS, dan Linux.

### Langkah instalasi

1. **Unduh kode**

   ```bash
   git clone https://github.com/BelvaCharissa/PanganLens.git
   cd PanganLens
   ```

2. **Pasang dependensi**

   ```bash
   npm install
   ```

   Perintah ini juga menyalin *worker* MapLibre ke `public/` lewat skrip `postinstall`; tanpa itu peta tidak tampil.

3. **(Opsional) Atur variabel lingkungan**

   Buat berkas `.env.local` di folder proyek:

   ```
   SESSION_SECRET=isi-dengan-teks-acak-yang-panjang
   ```

   Untuk mencoba di komputer sendiri langkah ini boleh dilewati, karena aplikasi memakai nilai bawaan. Di server produksi, nilai ini wajib diganti.

4. **Jalankan**

   ```bash
   npm run dev
   ```

   Buka **http://localhost:3000/masuk?demo=1**, lalu pilih peran Petani, Pelaku Usaha, atau Pemerintah. Bisa juga masuk dengan akun demo di bagian [Peran dan akun demo](#peran-dan-akun-demo) (sandi `demo123`).

### Perintah lain

| Perintah | Kegunaan |
| --- | --- |
| `npm test` | Menjalankan 22 uji unit (Vitest) untuk rekomendasi harga dan skor ketahanan |
| `npm run lint` | Memeriksa gaya kode (ESLint) |
| `npm run build` lalu `npm start` | Menjalankan versi produksi di http://localhost:3000 |

### Kendala umum

| Gejala | Solusi |
| --- | --- |
| Aplikasi terbuka di port lain (mis. 3001) | Port 3000 sedang dipakai aplikasi lain, jadi Next.js pindah port otomatis. Buka alamat yang tertulis di terminal |
| Peta kosong atau abu-abu | Jalankan ulang `npm install` agar skrip `postinstall` menyalin worker MapLibre |
| Harga hari ini tidak muncul | Server Bapanas hanya menerima koneksi dari Indonesia. Aplikasi otomatis memakai riwayat harga di repo |
| Data demo berantakan | Klik "Reset data demo" di beranda Pemerintah, atau hapus *site data* `localhost` di peramban |

### Memperbarui data dan model (opsional)

Riwayat harga dan model sudah ada di repo, jadi langkah ini tidak diperlukan untuk menjalankan aplikasi. Butuh **Python 3.11+**:

```bash
pip install -r pipeline/requirements.txt
python pipeline/collect_bapanas.py 120     # harga 120 hari dari Bapanas
python pipeline/collect_weather.py         # curah hujan Open-Meteo
python pipeline/build_dataset.py           # latih model, tulis ulang src/data
```

Server Bapanas menolak koneksi dari luar Indonesia, jadi jalankan dari komputer di Indonesia. Di Windows ada jalan pintasnya: `powershell -ExecutionPolicy Bypass -File scripts/update-data.ps1`.

## Database dan data

PanganLens **tidak memakai server database**, sehingga tidak ada berkas SQL yang perlu diimpor. Semua data yang dibutuhkan sudah ada di repositori:

| Lokasi | Isi |
| --- | --- |
| `data/raw/bapanas_prices.csv` | Riwayat harga harian Panel Harga Pangan Bapanas (60.836 baris) |
| `data/raw/rain.csv` | Curah hujan Open-Meteo per kecamatan |
| `data/processed/backtest.csv` | Hasil uji mundur model prediksi |
| `src/data/` | JSON siap pakai yang dibaca aplikasi: harga, prediksi, skor ketahanan, batas 31 kecamatan |
| `localStorage` peramban | Data pengguna: akun, hasil panen, pesanan, bantuan (dikelola `src/lib/store.ts`) |

Penyimpanan pengguna dibungkus satu modul (`src/lib/store.ts`), sehingga bisa diganti ke basis data server tanpa mengubah halaman.

## Struktur proyek

```
src/app/          halaman dan API route (App Router): petani, usaha, pemerintah, peta, prediksi, cuaca, skor
src/components/   UI: role (beranda, tur), map (MapLibre), lapak, petani, usaha, cuaca, ui
src/lib/          store lokal, skor ketahanan, rekomendasi harga, lokasi, sesi, wilayah
src/data/         JSON siap pakai (ringkasan, harga per komoditas, batas kecamatan)
pipeline/         skrip Python pengumpulan data dan pelatihan model
tests/            uji unit (rekomendasi harga, skor)
data/             data mentah dan hasil uji mundur (CSV)
scripts/          salin worker MapLibre, pembaruan data harian
docs/             PRD, DATA, ARCHITECTURE, tangkapan layar
```

## Potensi pengembangan

| Tahap | Rencana |
| --- | --- |
| Jangka pendek | Akun dan basis data server menggantikan `localStorage`, notifikasi WhatsApp, prakiraan per desa dari BMKG |
| Jangka menengah | Harga tingkat kabupaten dan pasar, riwayat lebih panjang agar pola musiman (panen raya, Ramadan) terbaca, mode luring (PWA) |
| Jangka panjang | Replikasi ke kabupaten lain, integrasi program dinas (Gerakan Pangan Murah, distribusi bantuan), pembayaran terverifikasi |

Keterbatasan saat ini: harga masih tingkat provinsi, riwayat 120 hari belum mencakup pola musiman tahunan, dan stok panen pada mode demo adalah data contoh.

## Teknologi dan lisensi

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · MapLibre GL · Recharts · Zod · scikit-learn · pandas · Vercel.

Kode proyek ini berlisensi [MIT](LICENSE). Seluruh pustaka dipakai sesuai lisensi sumber terbukanya (MIT, BSD, atau Apache-2.0). Peta dasar memakai CARTO Positron dan citra Esri World Imagery, dengan atribusi yang tampil di peta. Data: Panel Harga Pangan Badan Pangan Nasional, Open-Meteo (CC BY 4.0), dan batas wilayah administratif. Logo dan ilustrasi di `public/brand` dan `public/art` adalah karya tim.

## Catatan

PanganLens adalah alat bantu keputusan, bukan sumber harga resmi. Angka disertai sumber, tanggal, dan untuk prediksi, rentang keyakinan serta akurasi.
