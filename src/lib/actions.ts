import type { CommodityDetail, ProvinceSeries } from './types';
import { pct, rp } from './format';
import { lastValue } from './distribution';

export type Persona = 'pemerintah' | 'umkm' | 'distributor' | 'petani';
export interface ActionItem {
  persona: Persona;
  title: string;
  why: string;
  urgency: 'segera' | 'pantau' | 'rutin';
}

export const PERSONA_LABEL: Record<Persona, string> = {
  pemerintah: 'Pemerintah daerah',
  umkm: 'UMKM & konsumen',
  distributor: 'Distributor',
  petani: 'Petani',
};

/** Mesin aturan: ubah skor & faktor risiko menjadi tindakan yang disertai alasan berbasis angka. */
export function recommendActions(
  detail: CommodityDetail,
  s: ProvinceSeries,
  cheapest?: { name: string; savingPerKg: number } | null,
): ActionItem[] {
  const k = s.kpi;
  const name = detail.name.toLowerCase();
  const out: ActionItem[] = [];
  const level = s.risk.level;
  const rising = k.f7 >= 3;
  const falling = k.f7 <= -3;
  const aboveHap = k.vsHap != null && k.vsHap > 0;

  if (level === 'tinggi' || (aboveHap && rising)) {
    out.push({
      persona: 'pemerintah',
      urgency: 'segera',
      title: `Cek stok ${name} di pasar induk dan siapkan operasi pasar`,
      why: `Harga ${rp(k.last)}/kg${aboveHap ? `, ${pct(k.vsHap)} di atas batas atas HAP` : ''}; prediksi 7 hari ${pct(k.f7)}.`,
    });
  } else if (level === 'sedang') {
    out.push({
      persona: 'pemerintah',
      urgency: 'pantau',
      title: `Pantau harian ${name} dan koordinasikan pasokan dengan daerah sentra`,
      why: `Skor risiko ${s.risk.score}/100; perubahan 14 hari ${pct(k.d14)}.`,
    });
  } else {
    out.push({
      persona: 'pemerintah',
      urgency: 'rutin',
      title: 'Pemantauan rutin sudah cukup',
      why: `Skor risiko ${s.risk.score}/100; gejolak 30 hari ${pct(k.cv30, 1, false)}.`,
    });
  }
  if (cheapest && cheapest.savingPerKg > 0 && level !== 'rendah') {
    out.push({
      persona: 'pemerintah',
      urgency: level === 'tinggi' ? 'segera' : 'pantau',
      title: `Jajaki kerja sama antardaerah dengan ${cheapest.name}`,
      why: `Setelah ongkos angkut, pasokan dari sana diperkirakan ${rp(cheapest.savingPerKg)}/kg lebih murah.`,
    });
  }
  if (rising) {
    out.push({ persona: 'umkm', urgency: 'segera', title: `Belanja ${name} lebih awal untuk 3–5 hari`, why: `Harga diprediksi naik ${pct(k.f7)} dalam 7 hari.` });
    if (/cabai/.test(name))
      out.push({ persona: 'umkm', urgency: 'pantau', title: 'Siapkan pengganti: cabai kering, cabai giling, atau sambal olahan', why: 'Cabai segar paling bergejolak; bahan olahan menahan biaya.' });
  } else if (falling) {
    out.push({ persona: 'umkm', urgency: 'rutin', title: 'Tunda stok besar, beli secukupnya', why: `Harga diprediksi turun ${pct(k.f7)} dalam 7 hari.` });
  } else {
    out.push({ persona: 'umkm', urgency: 'rutin', title: 'Pola belanja normal', why: `Prediksi 7 hari ${pct(k.f7)}, masih dalam rentang wajar.` });
  }
  if (cheapest && cheapest.savingPerKg > 0) {
    out.push({
      persona: 'distributor',
      urgency: level === 'rendah' ? 'pantau' : 'segera',
      title: `Ambil pasokan dari ${cheapest.name}`,
      why: `Selisih bersih ±${rp(cheapest.savingPerKg)}/kg setelah ongkos angkut (estimasi).`,
    });
  }
  const lp = lastValue(s.producer);
  if (lp) {
    const margin = (k.last / lp - 1) * 100;
    out.push({
      persona: 'petani',
      urgency: rising ? 'pantau' : 'rutin',
      title: rising ? 'Pertimbangkan menahan panen siap jual beberapa hari' : 'Jual sesuai jadwal panen',
      why: `Harga produsen ${rp(lp)}/kg vs konsumen ${rp(k.last)}/kg (selisih rantai pasok ${pct(margin, 0, false)}).`,
    });
  }
  return out;
}
