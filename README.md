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

> Dibuat untuk lomba web development, tema **Empowering Innovation Through Technology**, subtema **Ekonomi & Kewirausahaan × Ketahanan Pangan**.
> Keluarannya adalah alat bantu keputusan, bukan sumber harga resmi. Prediksi disertai rentang keyakinan dan akurasi.

---

## Isi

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
- [Struktur proyek](#struktur-proyek)
- [Teknologi dan lisensi](#teknologi-dan-lisensi)

## Kenapa PanganLens

Tiga pihak di rantai pangan Indramayu bekerja tanpa melihat satu sama lain:

- **Petani** menjual panen tanpa tahu apakah harganya pas, dan sering menjual di waktu yang kurang tepat.
- **Pelaku Usaha** (warung, katering, depot) sulit menemukan pasokan terdekat dan membandingkan harganya.
- **Pemerintah** terlambat melihat kecamatan yang rawan, dan tidak tahu langkah berikutnya untuk memperbaikinya.

PanganLens menyambungkan ketiganya dalam satu lingkaran keputusan: harga dan prediksi untuk memutuskan kapan menjual, lapak dan pesanan untuk mempertemukan Petani dengan Pelaku Usaha, serta skor ketahanan per kecamatan untuk menentukan langkah Pemerintah.

## Kesesuaian dengan tema

| Unsur tema | Cara PanganLens mewujudkannya |
| --- | --- |
| **Innovation** | Satu aksi Petani (unggah lapak) langsung terlihat di layar Pelaku Usaha dan Pemerintah. Prediksi harga 7 atau 14 hari dengan rentang 80% dan pembanding baseline. Jalur "dari rawan sampai membaik" per kecamatan. |
| **Technology** | Model *gradient boosting* untuk prediksi harga, skor ketahanan 5 pilar, peta MapLibre dengan citra satelit, cuaca di lokasi pengguna lewat geolocation, notifikasi dengan bunyi, dan penyimpanan lokal-pertama. |
| **Ekonomi dan kewirausahaan** | Petani mendapat panduan harga jual yang pas. Pelaku Usaha membandingkan harga termurah, rata-rata, dan termahal, lalu memesan. Pemerintah menyambungkan pasokan lapak ke wilayah yang membutuhkan. |
| **Ketahanan pangan** | Skor 0 sampai 100 untuk ketersediaan, keamanan, gizi, pemerataan, dan keterjangkauan tiap kecamatan, lengkap dengan pilar terlemah dan langkah berikutnya. |

## Layar

### Beranda per peran

Tiap peran punya beranda sendiri: pintasan KPI di atas, lalu isi yang relevan. Petani melihat cuaca di lokasinya, pesanan masuk, keputusan jual, dan lapaknya.

<img src="docs/screenshots/petani-beranda.jpg" alt="Beranda Petani: cuaca di lokasi, empat pintasan KPI, pesanan masuk" width="100%" />

### Pelaku Usaha: pesan lapak dan pantau pesanan

<img src="docs/screenshots/usaha-beranda.jpg" alt="Beranda Pelaku Usaha: pintasan pesanan dan keputusan beli" width="100%" />

| Pesanan saya | Harga & prediksi |
| --- | --- |
| <img src="docs/screenshots/usaha-pesanan.jpg" alt="Halaman Pesanan saya dengan status menunggu, dikonfirmasi, ditolak" /> | <img src="docs/screenshots/prediksi.jpg" alt="Harga dan prediksi 7 hari dengan saran harga yang pas" /> |

### Peta pangan

Lapak dan pelaku pangan di peta, dengan perbandingan harga termurah, rata-rata, dan termahal per komoditas.

<img src="docs/screenshots/peta-pangan.jpg" alt="Peta pangan Indramayu dengan lapak, filter, dan perbandingan harga" width="100%" />

### Pemerintah: wilayah prioritas dan jalur perbaikan

<img src="docs/screenshots/pemerintah-beranda.jpg" alt="Beranda Pemerintah: angka pasokan, peta satelit wilayah prioritas, lima kecamatan prioritas" width="100%" />

<img src="docs/screenshots/peta-skor.jpg" alt="Peta dan skor ketahanan per kecamatan dengan langkah berikutnya" width="100%" />

### Cuaca dan tanam

<img src="docs/screenshots/cuaca.jpg" alt="Cuaca dan tanam: prakiraan, jendela tanam, kalender" width="100%" />

### Di ponsel

<p>
  <img src="docs/screenshots/petani-mobile.jpg" alt="Beranda Petani di ponsel" width="270" />
  &nbsp;
  <img src="docs/screenshots/peta-mobile.jpg" alt="Peta pangan di ponsel" width="270" />
</p>

## Fitur

### Petani

| Fitur | Detail |
| --- | --- |
| Cuaca di lokasimu | Memakai geolocation untuk memilih kecamatan terdekat. Bila izin ditolak atau di luar Indramayu, memakai kecamatan asal akun dengan catatan. Saran kerja harian di bagian paling atas. |
| Pintasan KPI | Lapak aktif, pesanan menunggu, harga cabai hari ini, dan cuaca, masing-masing menuju bagiannya. |
| Pesanan masuk | Pesanan Pelaku Usaha untuk lapakmu, dengan jumlah, total harga, dan tombol Konfirmasi atau Tolak. |
| Notifikasi lonceng | Kabar pesanan baru dan sinyal jual komoditas, disertai bunyi *cring* yang bisa dimatikan. Muncul setelah panduan Cara kerja selesai. |
| Keputusan hari ini | Jual lebih awal, tahan, atau jual bertahap, dengan alasan dan kisaran harga. |
| Lapak saya | Banyak lapak dengan status tersedia, dipesan, terjual, atau kedaluwarsa, dan penilaian apakah harganya sudah pas. |
| Unggah lapak | Komoditas, tanggal panen, jumlah, harga, kecamatan, desa, foto, dengan kisaran harga yang pas. |
| Kalender tanam dan panen | Tombol mengambang di kanan bawah yang ikut saat menggulir; juga ada di Cuaca & tanam. |

### Pelaku Usaha

| Fitur | Detail |
| --- | --- |
| Pintasan KPI | Pesanan menunggu, pesanan dikonfirmasi, lapak tersedia, harga cabai hari ini. |
| Pesan lapak | Tekan "Pesan lapak ini", isi jumlah kg, lalu kirim; Petani yang mengonfirmasi atau menolak. |
| Pesanan saya | Daftar lengkap dengan status, total harga, dan tombol WhatsApp setelah dikonfirmasi. |
| Notifikasi lonceng | Kabar saat Petani mengonfirmasi atau menolak pesananmu, dengan bunyi *cring*. |
| Peta pangan | Filter komoditas, jarak, dan harga, plus perbandingan harga termurah, rata-rata, termahal. |
| Harga beli yang wajar | Kisaran harga dan saran beli sekarang atau menunggu, dari prediksi. |

### Pemerintah

| Fitur | Detail |
| --- | --- |
| Angka pasokan | Lapak aktif, volume, jumlah petani, dan pasokan per komoditas, berubah saat Petani mengunggah. |
| Peta wilayah prioritas | Citra satelit, warna sesuai skor ketahanan, titik foto untuk lapak aktif. Menekan kecamatan membuka Peta & skor. |
| Peta & skor | Skor ketahanan per kecamatan, pilar terlemah, langkah berikutnya, dan tautan ke skor lengkap. |
| Jalur menaikkan wilayah | Empat langkah: periksa pilar lemah, intervensi, sambungkan pasokan, pantau sampai naik. |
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
| Petani | `petani@pangansense.id` | Cuaca di lokasimu, unggah lapak, konfirmasi pesanan masuk |
| Pelaku Usaha | `usaha@pangansense.id` | Cari lapak di peta, pesan, pantau pesanan dan notifikasi |
| Pemerintah | `pemerintah@pangansense.id` | Peta wilayah prioritas, Peta & skor, jalur menaikkan wilayah |

Bisa juga mendaftar sebagai Petani atau Pelaku Usaha dengan nama sendiri; akun itu disimpan di perangkat dan otomatis diberi contoh pesanan agar layarnya tidak kosong. Tombol "Reset data demo" ada di beranda Pemerintah.

**Untuk juri:** buka `/masuk?demo=1`, pilih satu peran, lalu coba alurnya: sebagai Petani, konfirmasi satu pesanan; ganti ke Pelaku Usaha dengan keluar dan masuk lagi untuk melihat statusnya berubah; lalu masuk sebagai Pemerintah untuk melihat dampaknya di peta.

## Alur satu aksi, tiga layar

```mermaid
flowchart LR
  P[Petani<br/>unggah lapak] --> L[(Lapak<br/>tersimpan lokal)]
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
    LS[(localStorage<br/>lapak, pesanan, akun)]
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
| `/petani`, `/petani/lapak`, `/petani/lapak/baru` | Petani | Beranda, kelola lapak, unggah lapak |
| `/usaha`, `/usaha/pesanan` | Pelaku Usaha | Beranda, pesanan saya |
| `/pemerintah`, `/pemerintah/peta-skor` | Pemerintah | Beranda peta prioritas, Peta & skor |
| `/peta`, `/prediksi`, `/cuaca` | Masuk diperlukan | Peta pangan, harga & prediksi, cuaca & tanam |
| `/skor` | Masuk diperlukan | Skor ketahanan lengkap |
| `/api/session` | Publik | Masuk demo, masuk, pindah peran demo, keluar |

## Keamanan

- **Peran dijaga di server.** `src/proxy.ts` memverifikasi cookie sesi dan mengarahkan pengguna yang membuka area peran lain kembali ke berandanya.
- **Cookie sesi** `httpOnly`, `sameSite=lax`, dan `secure` di produksi, ditandatangani dengan `SESSION_SECRET`.
- **Validasi masukan** dengan Zod di rute sesi; pesan galat tidak membocorkan apakah suatu email terdaftar.
- **Sandi akun lokal** tidak disimpan polos; diringkas dengan SHA-256 dan *salt* per akun di perangkat.
- **Privasi lokasi:** koordinat geolocation hanya dipakai di peramban untuk memilih kecamatan terdekat dan tidak dikirim ke server. Lapak hanya menampilkan lokasi setingkat desa dan kecamatan.
- **Tanpa kunci rahasia di klien.** Aplikasi berjalan tanpa kunci API apa pun.

## Data dan model

- **Panel Harga Pangan, Badan Pangan Nasional**: harga harian per provinsi, HAP/HET. Riwayat 120 hari ada di repo; harga hari ini diambil langsung dari browser pengunjung.
- **Open-Meteo**: prakiraan cuaca harian dan per jam per kecamatan.

- **Model prediksi:** *HistGradientBoosting* dilatih per komoditas dan diuji mundur (*backtest*). Aplikasi menampilkan MAPE model dibanding baseline, dan memakai baseline bila model tidak mengalahkannya.
- **Skor ketahanan:** lima pilar (cukup, aman, bergizi, merata, terjangkau) dari indikator terbuka; indikator yang belum tersedia ditandai "Data belum cukup", bukan diisi angka palsu.
- **Data contoh:** lapak dan pesanan demo adalah simulasi dan disimpan lokal di perangkat.

Detail: [`docs/DATA.md`](docs/DATA.md) · [`docs/PRD.md`](docs/PRD.md) · [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)

## Menjalankan secara lokal

Prasyarat: **Node.js 20+** dan npm. Tidak perlu database maupun kunci API.

```bash
git clone https://github.com/BelvaCharissa/PanganSense.git
cd PanganSense
npm install        # juga menyalin worker MapLibre lewat skrip postinstall
npm run dev        # buka http://localhost:3000
```

Lalu buka `http://localhost:3000/masuk?demo=1` dan pilih peran. Perintah lain:

```bash
npm test           # vitest
npm run lint
npm run build && npm start
```

Variabel lingkungan (semuanya opsional, buat `.env.local`):

```
SESSION_SECRET=...            # penanda tangan cookie sesi; wajib diganti di produksi
```

Memperbarui data dan model (Python 3.11+):

```bash
pip install -r pipeline/requirements.txt
python pipeline/collect_bapanas.py 120
python pipeline/collect_weather.py
python pipeline/build_dataset.py
```

Server Bapanas menolak koneksi dari luar Indonesia, jadi pembaruan harian dijalankan dari komputer di Indonesia: `powershell -ExecutionPolicy Bypass -File scripts/update-data.ps1`. Riwayat 120 hari sudah ada di repo, jadi aplikasi berjalan tanpa langkah ini.

## Struktur proyek

```
src/app/          halaman dan API route (App Router): petani, usaha, pemerintah, peta, prediksi, cuaca, skor
src/components/   UI: role (beranda, tur), map (MapLibre), lapak, petani, usaha, cuaca, ui
src/lib/          store lokal, skor ketahanan, rekomendasi harga, lokasi, sesi, wilayah
src/data/         JSON siap pakai (ringkasan, harga per komoditas, batas kecamatan)
pipeline/         skrip Python pengumpulan data dan pelatihan model
tests/            uji unit (rekomendasi harga, skor)
docs/             PRD, DATA, ARCHITECTURE, proposal singkat (PDF)
```

## Teknologi dan lisensi

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · MapLibre GL · Recharts · Zod · scikit-learn · pandas · Vercel.

Kode proyek ini berlisensi [MIT](LICENSE). Seluruh pustaka dipakai sesuai lisensi sumber terbukanya (MIT, BSD, atau Apache-2.0). Peta dasar memakai CARTO Positron dan citra Esri World Imagery, dengan atribusi yang tampil di peta. Data: Panel Harga Pangan Badan Pangan Nasional, Open-Meteo (CC BY 4.0), dan batas wilayah administratif. Logo dan ilustrasi di `public/brand` dan `public/art` adalah karya tim.

## Catatan

PanganLens adalah alat bantu keputusan, bukan sumber harga resmi. Angka disertai sumber, tanggal, dan untuk prediksi, rentang keyakinan serta akurasi.
