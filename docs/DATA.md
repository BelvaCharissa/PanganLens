# Katalog data PanganLens

Semua data yang dipakai web berasal dari sumber resmi/terbuka di bawah ini dan dapat diunduh ulang dengan skrip di `pipeline/`.

## Ringkasan snapshot (diambil 2 Desember 2026)

| | |
| --- | --- |
| Periode | 2026-08-04 s.d. 2026-12-01 (120 hari) |
| Baris harga | 60.836 (16 seri × 38 provinsi + nasional) |
| Provinsi | 38 |
| Curah hujan | 4.560 baris (38 provinsi × 120 hari) |

## 1. Panel Harga Pangan — Badan Pangan Nasional (Bapanas)

- **Portal:** https://panelharga.badanpangan.go.id
- **Endpoint yang dipakai** (publik, dipakai oleh halaman peta harga portal tersebut):
  - `GET https://api-panelhargav2.badanpangan.go.id/api/front/harga-peta-provinsi?level_harga_id=3&komoditas_id=<id>&period_date=<dd/mm/yyyy> - <dd/mm/yyyy>`
    → harga rata-rata geometrik per provinsi untuk satu tanggal, rata-rata nasional, status (Aman/Waspada/Intervensi), dan HAP/HET.
  - `GET https://api-panelhargav2.badanpangan.go.id/api/front/harga-pangan-informasi?province_id=<id|kosong>&city_id=&level_harga_id=<3 konsumen | 1 produsen>`
    → harga hari ini vs kemarin untuk semua komoditas (papan harga live).
- **Batas laju:** 60 permintaan/menit per IP (header `X-RateLimit-Limit: 60`). Pengumpul memberi jeda ≥ 1,05 detik antar-permintaan dan menyimpan tiap respons di `data/raw/cache/` sehingga bisa dilanjutkan dan diperbarui secara inkremental.
- **Endpoint lain** (tabel/grafik bulanan) membutuhkan API key, jadi tidak dipakai.
- **Akses geografis:** server menolak koneksi dari luar Indonesia (diuji dari Vercel Singapura & AS, 2 Des 2026). Pengumpulan riwayat harus dari komputer di Indonesia; harga live di web diambil oleh browser pengunjung (CORS `*`).

### Seri yang dikumpulkan

| id Bapanas | Komoditas | Tingkat |
| --- | --- | --- |
| 32 | Cabai Merah Keriting | Konsumen |
| 33 | Cabai Rawit Merah | Konsumen |
| 30 | Bawang Merah | Konsumen |
| 31 | Bawang Putih Bonggol | Konsumen |
| 28 | Beras Medium | Konsumen |
| 27 | Beras Premium | Konsumen |
| 36 | Telur Ayam Ras | Konsumen |
| 35 | Daging Ayam Ras | Konsumen |
| 34 | Daging Sapi Murni | Konsumen |
| 37 | Gula Konsumsi | Konsumen |
| 127 | Minyakita | Konsumen |
| 10 | Cabai Merah Keriting | Produsen |
| 11 | Cabai Rawit Merah | Produsen |
| 9 | Bawang Merah | Produsen |
| 14 | Telur Ayam Ras | Produsen |
| 5 | Beras Medium Penggilingan | Produsen |

### File

| File | Isi |
| --- | --- |
| `data/raw/bapanas_prices.csv` | `date, commodity_id, province_id, price, status` (province_id 0 = nasional) |
| `data/raw/bapanas_meta.json` | nama komoditas, tingkat, HAP, daftar provinsi + koordinat |

## 2. Curah hujan — Open-Meteo Historical Weather (ERA5)

- **API:** `https://archive-api.open-meteo.com/v1/archive?latitude=..&longitude=..&daily=precipitation_sum`
- Titik = koordinat provinsi dari metadata Bapanas. Lisensi CC BY 4.0.
- **File:** `data/raw/rain.csv` (`date, province_id, rain_mm`)
- Mengapa bukan BMKG: BMKG belum menyediakan API historis curah hujan harian yang terbuka; Open-Meteo menyediakan reanalisis ERA5 global dengan lisensi terbuka.

## 3. Keluaran untuk web

| File | Isi |
| --- | --- |
| `src/data/summary.json` | daftar komoditas (harga nasional, perubahan, prediksi, akurasi), provinsi, tabel risiko semua komoditas × provinsi |
| `src/data/c/<slug>.json` | per komoditas: tanggal, seri nasional, per provinsi harga harian, harga produsen, prediksi 14 hari [tengah, bawah, atas], KPI, skor & faktor risiko, curah hujan, indeks anomali |
| `data/processed/backtest.csv` | MAPE model vs naif per komoditas × horizon |

## 4. Sumber yang belum dipakai (roadmap)

| Sumber | Data | Catatan |
| --- | --- | --- |
| BPS (webapi.bps.go.id) | Inflasi, produksi, populasi | Butuh API key gratis |
| BMKG | Prakiraan cuaca 3 harian | Untuk fitur prediksi berbasis prakiraan hujan |
| NASA FIRMS | Titik panas | Indikator gangguan produksi |
| Bapanas level kab/kota | 514 kab/kota | Endpoint sama dengan parameter provinsi; butuh waktu kumpul lebih lama karena batas laju |
