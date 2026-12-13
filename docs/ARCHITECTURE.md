# Arsitektur PanganLens

Satu aplikasi Next.js 16 di Vercel, ditambah pipeline Python yang dijalankan terpisah. Diagramnya ada di [README](../README.md#arsitektur).

## Alur data

| Data | Jalur | Pembaruan |
| --- | --- | --- |
| Riwayat harga dan prediksi | Bapanas → `pipeline/` → `src/data/*.json` → halaman | Saat pipeline dijalankan |
| Harga terbaru | Bapanas → peramban pengunjung (`src/lib/bapanas-client.ts`), cadangan `/api/live/[slug]` | Cache 30 menit |
| Cuaca | Open-Meteo → `/api/cuaca` dan `/api/cuaca/jam` | Cache server |
| Peringatan dini | BMKG → `/api/peringatan` | Cache 10 menit |
| Hasil panen, pesanan, bantuan, akun | `localStorage` lewat `src/lib/store.ts` | Langsung |

## Keputusan teknis

- **Tanpa backend Python.** Model dilatih di luar aplikasi dan hasilnya berupa JSON, jadi cukup satu deploy di Vercel.
- **Harga terbaru diambil peramban.** Server Bapanas menolak koneksi dari luar Indonesia, tetapi mengizinkan akses dari peramban (CORS).
- **Penyimpanan di satu modul.** `src/lib/store.ts` bisa diganti ke database server tanpa mengubah halaman.
- **Peran dijaga di server.** `src/proxy.ts` memeriksa cookie sesi bertanda tangan sebelum halaman dibuka.
- **Peta tanpa token.** MapLibre GL dengan CARTO Positron dan citra Esri World Imagery.
