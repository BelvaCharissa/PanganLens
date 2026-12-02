const nf = new Intl.NumberFormat('id-ID');

export const rp = (v: number | null | undefined) => (v == null || Number.isNaN(v) ? '–' : `Rp${nf.format(Math.round(v))}`);
export const rpShort = (v: number | null | undefined) => {
  if (v == null) return '–';
  if (Math.abs(v) >= 1_000_000) return `Rp${(v / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`;
  if (Math.abs(v) >= 1000) return `Rp${(v / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} rb`;
  return `Rp${nf.format(Math.round(v))}`;
};
export const num = (v: number | null | undefined, d = 0) =>
  v == null ? '–' : v.toLocaleString('id-ID', { maximumFractionDigits: d, minimumFractionDigits: d });
export const pct = (v: number | null | undefined, d = 1, sign = true) =>
  v == null || Number.isNaN(v) ? '–' : `${sign && v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toLocaleString('id-ID', { maximumFractionDigits: d, minimumFractionDigits: d })}%`;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTHS_LONG = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const dShort = (iso: string) => {
  const [, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
};
export const dLong = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS_LONG[m - 1]} ${y}`;
};
export const addDays = (iso: string, n: number) => {
  const t = new Date(`${iso}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
};
