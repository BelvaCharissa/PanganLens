/** Harga jual yang pas dari acuan harga (rata-rata provinsi terbaru): sedikit di bawah sampai sedikit di atas acuan. */
const bulat = (v: number) => Math.round(v / 100) * 100;
export function hargaPas(acuan: number) {
  return { lo: bulat(acuan * 0.97), hi: bulat(acuan * 1.05) };
}

export type Penilaian = { tone: 'pas' | 'murah' | 'tinggi'; teks: string };
export function nilaiHarga(harga: number, acuan: number): Penilaian {
  const r = harga / acuan;
  if (r < 0.95) return { tone: 'murah', teks: `${Math.round((1 - r) * 100)}% di bawah harga pasar, masih bisa dinaikkan` };
  if (r > 1.06) return { tone: 'tinggi', teks: `${Math.round((r - 1) * 100)}% di atas acuan, bisa lebih lambat laku` };
  return { tone: 'pas', teks: 'sudah pas dengan harga pasar' };
}
