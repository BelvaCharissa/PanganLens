# Arsitektur PanganLens

```
                ┌──────────────────────────── pipeline (Python, harian via GitHub Actions) ───────────────────────────┐
Bapanas Panel   │ collect_bapanas.py ──► data/raw/bapanas_prices.csv + bapanas_meta.json   (cache per permintaan,    │
Harga Pangan ───┤                                                                            ≤60 req/menit, inkremental)│
Open-Meteo ─────┤ collect_weather.py ──► data/raw/rain.csv                                                             │
                │ build_dataset.py   ──► bersihkan → fitur → HistGradientBoosting → backtest → skor risiko             │
                │                        └► src/data/summary.json + src/data/c/<komoditas>.json + data/processed/backtest.csv │
                └──────────────────────────────────────────────────────────────────────────────────────────────────────┘
                                                   │ commit → Vercel deploy
                ┌──────────────────────────── web (Next.js 16, App Router, Vercel) ────────────────────────────────────┐
                │ Halaman (server)  : /, /metodologi           → baca summary.json saat build                           │
                │ Halaman (klien)   : /dasbor /peta /prediksi /distribusi /simulasi /asisten                            │
                │                     → chunk JSON per komoditas dimuat lazy (import dinamis)                           │
                │ API               : /api/live/[slug]  harga terbaru per provinsi (Bapanas, cache 30 mnt)               │
                │                     /api/board        papan harga hari ini vs kemarin (Bapanas, cache 30 mnt)         │
                │                     /api/ask          asisten: entitas → konteks data → Gemini / mesin aturan         │
                │                     /api/export/[slug] unduh CSV                                                      │
                └──────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

## Dua lapis data

| Lapis | Isi | Frekuensi | Dipakai untuk |
| --- | --- | --- | --- |
| Snapshot (repo) | Riwayat harian 120 hari, prediksi, skor risiko | Harian (GitHub Actions) | Tren, model, peta risiko, distribusi, asisten |
| Live (server) | Harga hari ini per provinsi & papan harga | Setiap 30 menit (cache fetch) | Kartu harga terkini, papan harga beranda, titik hijau di grafik |

Alasan: endpoint Bapanas membatasi 60 permintaan/menit, sehingga riwayat panjang dan pelatihan model tidak mungkin dilakukan saat pengguna membuka halaman. Lapis live memastikan angka "hari ini" tetap realtime.

**Temuan penting (2 Des 2026):** server Bapanas menolak koneksi TCP dari luar Indonesia (diuji dari Vercel sin1 & sfo1: `ConnectTimeoutError`). Karena API-nya mengizinkan CORS `*`, lapis live dijalankan **di browser pengunjung** (`src/lib/bapanas-client.ts`, cache sessionStorage 30 menit). Rute server `/api/board` dan `/api/live` tetap ada sebagai cadangan dan mengembalikan snapshot harian bila Bapanas tidak terjangkau. Pembaruan snapshot dijalankan dari komputer di Indonesia (`scripts/update-data.ps1`) atau runner GitHub self-hosted.

## Struktur folder

```
pipeline/            skrip Python (pengumpulan, pelatihan, skor)
data/raw/            CSV mentah + metadata (cache/ diabaikan git)
data/processed/      backtest.csv
src/data/            JSON siap pakai web
src/lib/             tipe, format, skor risiko, distribusi, mesin tindakan, asisten, live
src/components/      UI (primitif, grafik Recharts, peta MapLibre, papan harga)
src/app/             halaman & API route
docs/                PRD, DATA, ARCHITECTURE
.github/workflows/   pembaruan data harian
```

## Keputusan teknis

- **Satu aplikasi Next.js, tanpa backend Python terpisah**: model dilatih offline di pipeline, hasilnya JSON statis. Deploy cukup Vercel; tidak ada server ML yang bisa mati saat juri membuka.
- **MapLibre + basemap CARTO Positron**: gratis tanpa token; provinsi digambar sebagai lingkaran pada koordinat resmi Bapanas.
- **Asisten tanpa vektor DB**: data terstruktur, jadi retrieval dilakukan dengan pencocokan entitas lalu menyusun konteks angka (lebih akurat dari RAG teks bebas untuk angka).
- **Gemini opsional**: `GEMINI_API_KEY` di env server; tanpa kunci, jawaban dari mesin aturan yang memakai konteks yang sama.
