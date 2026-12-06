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

**Tema lomba:** *Empowering Innovation Through Technology* · **Subtema:** Ekonomi & Kewirausahaan × Ketahanan Pangan.
Satu aksi, tiga layar: Petani mengunggah lapak panen, Pelaku Usaha menemukan dan memesannya, Pemerintah melihat dampaknya di peta.

**Isi:** [Masalah dan solusi](#masalah-dan-solusi) · [Fitur](#fitur) · [Peran dan demo](#peran-dan-demo) · [Data](#data) · [Menjalankan secara lokal](#menjalankan-secara-lokal) · [Struktur](#struktur-proyek) · [Teknologi dan lisensi](#teknologi-dan-lisensi)

## Masalah dan solusi

Petani Indramayu sering menjual panen tanpa tahu harga pasar, sementara pelaku usaha sulit menemukan pasokan terdekat dan pemerintah terlambat melihat wilayah yang rawan. PanganLens menyambungkan ketiganya: harga dan prediksi untuk memutuskan kapan menjual, lapak dan pesanan untuk mempertemukan Petani dengan Pelaku Usaha, serta skor ketahanan per kecamatan untuk menentukan langkah Pemerintah.

## Fitur

| Fitur | Halaman | Ringkas |
| --- | --- | --- |
| Beranda per peran | `/petani` `/usaha` `/pemerintah` | Pintasan KPI, keputusan hari ini, cuaca di lokasi pengguna, lapak, pesanan |
| Cara kerja | tombol di menu | Panduan langkah demi langkah per peran, muncul otomatis saat pertama masuk |
| Lapak panen | `/petani/lapak` | Unggah dan kelola panen, status tersedia/dipesan/terjual, panduan harga pas |
| Pesanan | `/usaha/pesanan`, Pesanan masuk di beranda Petani | Pelaku Usaha memesan lapak, Petani konfirmasi atau tolak, notifikasi dengan bunyi |
| Peta pangan | `/peta` | Lapak dan pelaku usaha per kecamatan, perbandingan harga termurah/rata-rata/termahal |
| Peta & skor (Pemerintah) | `/pemerintah/peta-skor` | Skor ketahanan per kecamatan di peta, langkah berikutnya, jalur menaikkan wilayah |
| Harga & prediksi | `/prediksi` | Harga terkini, prediksi 7 atau 14 hari dengan rentang 80%, akurasi vs baseline, saran harga jual/beli |
| Cuaca & tanam | `/cuaca` | Prakiraan 7 hari dan per 2 jam, jendela tanam, kalender tanam dan panen |
| Skor ketahanan | `/skor` | Skor 5 pilar per kecamatan dan kabupaten/kota Jawa Barat beserta rincian |
| Metodologi, status data | `/metodologi` `/status` | Sumber, model, keterbatasan |

## Peran dan demo

Demo langsung: **https://panganlens.vercel.app**. Masuk tanpa mendaftar lewat `/masuk?demo=1`, atau pakai akun demo dengan sandi `demo123`:

| Peran | Email | Yang bisa dicoba |
| --- | --- | --- |
| Petani | `petani@pangansense.id` | Cuaca di lokasimu, unggah lapak, konfirmasi pesanan masuk |
| Pelaku Usaha | `usaha@pangansense.id` | Cari lapak di peta, pesan, pantau pesanan dan notifikasi |
| Pemerintah | `pemerintah@pangansense.id` | Peta wilayah prioritas, Peta & skor, jalur menaikkan wilayah |

Otorisasi per peran dijaga di server (`src/proxy.ts`, cookie sesi bertanda tangan). Lapak, pesanan, dan akun buatan pengguna disimpan lokal di perangkat (localStorage), jadi tidak butuh database untuk dijalankan. Akun baru otomatis diberi contoh pesanan agar layar tidak kosong; tombol "Reset data demo" ada di beranda Pemerintah.

## Data

- **Panel Harga Pangan, Badan Pangan Nasional**: harga harian per provinsi, HAP/HET. Riwayat 120 hari ada di repo; harga hari ini diambil langsung dari browser pengunjung.
- **Open-Meteo**: prakiraan cuaca harian dan per jam per kecamatan.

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
