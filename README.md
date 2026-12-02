# PanganLens

**AI-Powered Food Security Intelligence** · *Turning Food Data Into Smarter Decisions*

PanganLens adalah aplikasi web *decision intelligence* untuk harga pangan Indonesia. Bukan sekadar dasbor: PanganLens memprediksi harga 14 hari ke depan, memberi skor risiko tiap provinsi beserta penyebabnya, merekomendasikan provinsi pemasok setelah ongkos angkut, dan menjawab pertanyaan lewat asisten AI yang selalu merujuk angka.

Subtema: **Ekonomi & Kewirausahaan × Ketahanan Pangan**

## Fitur

| Fitur | Halaman | Ringkas |
| --- | --- | --- |
| Papan harga realtime | `/` | Harga hari ini vs kemarin langsung dari Bapanas, nasional atau per provinsi |
| Food Market Dashboard | `/dasbor` | KPI, tren vs nasional, posisi terhadap HAP, rantai pasok produsen–konsumen, peringkat provinsi, unduh CSV |
| Geographic Risk Mapping | `/peta` | Peta 38 provinsi: risiko, prediksi, harga, disparitas; faktor penyebab skor |
| AI Price Forecasting | `/prediksi` | Prediksi 1–14 hari + rentang 80%, backtest vs baseline naif, deteksi anomali |
| Smart Distribution | `/distribusi` | Peringkat pemasok berdasarkan selisih bersih setelah ongkos angkut & lintas laut (asumsi bisa diubah) |
| Simulasi UMKM | `/simulasi` | Proyeksi biaya belanja bahan baku minggu depan |
| AI Decision Assistant | `/asisten` | Tanya jawab berbasis data (Gemini + fallback mesin aturan) |
| Metodologi | `/metodologi` | Sumber, model, skor, akurasi, keterbatasan |

## Data

- **Panel Harga Pangan, Badan Pangan Nasional**: harga harian per provinsi (11 komoditas konsumen + 5 produsen), HAP/HET. Riwayat 120 hari disimpan di repo; harga hari ini diambil live (cache 30 menit).
- **Open-Meteo (ERA5)**: curah hujan harian per provinsi.

Detail: [`docs/DATA.md`](docs/DATA.md) · Produk: [`docs/PRD.md`](docs/PRD.md) · Arsitektur: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)

## Menjalankan

```bash
npm install
npm run dev            # http://localhost:3000
```

Opsional, untuk asisten berbasis LLM, buat `.env.local`:

```
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-flash-lite-latest
```

Memperbarui data & model (Python 3.11+):

```bash
pip install -r pipeline/requirements.txt
python pipeline/collect_bapanas.py 120   # ±30 menit pertama kali (batas 60 req/menit); selanjutnya inkremental
python pipeline/collect_weather.py
python pipeline/build_dataset.py
```

Server Bapanas menolak koneksi dari luar Indonesia (termasuk Vercel dan GitHub Actions), jadi:

- **Harga live** diambil langsung oleh browser pengunjung dari API Bapanas (CORS terbuka), cache 30 menit; cadangannya snapshot harian.
- **Pembaruan harian** (riwayat + latih ulang model) dijalankan dari komputer di Indonesia: `powershell -ExecutionPolicy Bypass -File scripts/update-data.ps1` (bisa dijadwalkan lewat Task Scheduler). Workflow GitHub siap dipakai dengan runner self-hosted.

## Teknologi

Next.js 16 (App Router, TypeScript) · Tailwind CSS 4 · Recharts · MapLibre GL · scikit-learn (HistGradientBoosting) · pandas · Gemini API · Vercel

## Catatan

- PanganLens adalah alat bantu keputusan, bukan sumber harga resmi. Angka selalu disertai sumber, tanggal, dan (untuk prediksi) rentang keyakinan serta akurasi backtest.
- Ongkos angkut di halaman distribusi adalah asumsi yang dapat diubah pengguna.
- Pengembangan dibantu AI coding assistant (Claude Code).
