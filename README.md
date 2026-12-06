# PanganLens

**Dari lahan sampai piring, data jadi keputusan.**

PanganLens adalah aplikasi web *decision intelligence* untuk ketahanan pangan, dengan wilayah percontohan Kabupaten Indramayu. Tiga peran saling terhubung: Petani mengunggah lapak panen, Pelaku Usaha menemukannya di peta, Pemerintah melihat dampaknya.

Live: https://panganlens.vercel.app · Subtema: Ekonomi & Kewirausahaan × Ketahanan Pangan

## Fitur

| Fitur | Halaman | Ringkas |
| --- | --- | --- |
| Beranda per peran | `/petani` `/usaha` `/pemerintah` | Keputusan hari ini, cuaca, jendela tanam, lapak, dampak |
| Lapak panen | `/petani/lapak` | Unggah dan kelola panen dalam satu tempat |
| Peta pangan | `/peta` | Lapak dan pelaku usaha per kecamatan; pilih pin untuk jarak, harga, kontak, WhatsApp |
| Harga & prediksi | `/prediksi` | Harga terkini, prediksi 7 atau 14 hari dengan rentang 80%, akurasi vs baseline |
| Cuaca & tanam | `/cuaca` | Prakiraan 7 hari dan per 2 jam per kecamatan, saran tanam dan panen |
| Skor wilayah | `/skor` | Skor ketahanan 5 pilar per kecamatan beserta rincian |
| Metodologi, status data | `/metodologi` `/status` | Sumber, model, keterbatasan |

## Peran dan demo

Masuk tanpa mendaftar lewat `/masuk?demo=1`, atau pakai akun demo `petani@`, `usaha@`, `pemerintah@pangansense.id` dengan sandi `demo123`. Peran bisa diganti dari pengalih peran di sidebar.

- **Petani**: prakiraan cuaca, jendela tanam, unggah lapak.
- **Pelaku Usaha**: peta lapak dengan filter komoditas, jarak, harga, dan tombol WhatsApp.
- **Pemerintah**: lapak aktif langsung, skor ketahanan, harga vs HAP dengan instrumen intervensi.

Otorisasi per peran dijaga di server (`src/proxy.ts`, cookie sesi bertanda tangan). Lapak dan akun buatan pengguna disimpan lokal di perangkat; data contoh berlabel simulasi.

## Data

- **Panel Harga Pangan, Badan Pangan Nasional**: harga harian per provinsi, HAP/HET. Riwayat 120 hari ada di repo; harga hari ini diambil langsung dari browser pengunjung.
- **Open-Meteo**: prakiraan cuaca harian dan per jam per kecamatan.
- **BMKG**: peringatan dini cuaca.

Detail: [`docs/DATA.md`](docs/DATA.md) · [`docs/PRD.md`](docs/PRD.md) · [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)

## Menjalankan

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # vitest
npm run build
```

Opsional, untuk asisten berbasis LLM, buat `.env.local`:

```
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-flash-lite-latest
```

Memperbarui data dan model (Python 3.11+):

```bash
pip install -r pipeline/requirements.txt
python pipeline/collect_bapanas.py 120
python pipeline/collect_weather.py
python pipeline/build_dataset.py
```

Server Bapanas menolak koneksi dari luar Indonesia, jadi pembaruan harian dijalankan dari komputer di Indonesia: `powershell -ExecutionPolicy Bypass -File scripts/update-data.ps1`.

## Teknologi

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · MapLibre GL · Recharts · scikit-learn · pandas · Vercel

## Catatan

PanganLens adalah alat bantu keputusan, bukan sumber harga resmi. Angka disertai sumber, tanggal, dan untuk prediksi, rentang keyakinan serta akurasi.
