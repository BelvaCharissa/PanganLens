'use client';

/** Menghitung perpindahan halaman di dalam aplikasi, supaya tombol Kembali tahu apakah ada layar sebelumnya. */
let langkah = 0;
export const navHistory = {
  catat() {
    langkah += 1;
  },
  adaSebelumnya() {
    return langkah > 1;
  },
};
