import { redirect } from 'next/navigation';

/** Menu Penjualan daerah dibuka dari komoditas pertama; komoditas lain dipilih di dalam halaman. */
export default function Page() {
  redirect('/pemerintah/komoditas/beras-medium');
}
