/** Dibungkus ulang tiap berpindah halaman, sehingga setiap halaman masuk dengan animasi halus. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
