import 'server-only';
import { summary, loadCommodity, provName, provinceById } from './data';
import { rankSuppliers, DEFAULT_DIST, lastValue } from './distribution';
import { recommendActions } from './actions';
import { FACTORS, RISK } from './risk';
import { dLong, pct, rp } from './format';
import type { CommodityDetail, FactorKey } from './types';

/* ---------- pengenalan entitas ---------- */
const COMMODITY_ALIAS: [RegExp, string][] = [
  [/rawit/i, 'cabai-rawit-merah'],
  [/cab(a|e)i|cabe|lombok/i, 'cabai-merah-keriting'],
  [/bawang\s*putih/i, 'bawang-putih'],
  [/bawang/i, 'bawang-merah'],
  [/beras\s*premium/i, 'beras-premium'],
  [/beras|nasi/i, 'beras-medium'],
  [/telur|telor/i, 'telur-ayam-ras'],
  [/daging\s*sapi|sapi/i, 'daging-sapi'],
  [/ayam/i, 'daging-ayam-ras'],
  [/gula/i, 'gula-konsumsi'],
  [/minyak/i, 'minyakita'],
];
const PROVINCE_ALIAS: [RegExp, string][] = [
  [/\bjakarta|\bdki\b/i, 'DKI Jakarta'],
  [/\bjabar\b|jawa\s*barat|bandung|bogor|bekasi/i, 'Jawa Barat'],
  [/\bjateng\b|jawa\s*tengah|semarang/i, 'Jawa Tengah'],
  [/\bjatim\b|jawa\s*timur|surabaya/i, 'Jawa Timur'],
  [/jogja|yogya|\bdiy\b/i, 'Yogyakarta'],
  [/\bsumut\b|sumatera\s*utara|medan/i, 'Sumatera Utara'],
  [/\bsumbar\b|sumatera\s*barat|padang/i, 'Sumatera Barat'],
  [/\bsumsel\b|sumatera\s*selatan|palembang/i, 'Sumatera Selatan'],
  [/\bsulsel\b|sulawesi\s*selatan|makassar/i, 'Sulawesi Selatan'],
  [/\bsulut\b|sulawesi\s*utara|manado/i, 'Sulawesi Utara'],
  [/\bntt\b|nusa\s*tenggara\s*timur|kupang/i, 'Nusa Tenggara Timur'],
  [/\bntb\b|nusa\s*tenggara\s*barat|mataram|lombok\s*(barat|timur|tengah)/i, 'Nusa Tenggara Barat'],
  [/\bkaltim\b|kalimantan\s*timur|samarinda|balikpapan/i, 'Kalimantan Timur'],
  [/\bkalbar\b|kalimantan\s*barat|pontianak/i, 'Kalimantan Barat'],
  [/\bkalsel\b|kalimantan\s*selatan|banjarmasin/i, 'Kalimantan Selatan'],
  [/\bkalteng\b|kalimantan\s*tengah|palangka/i, 'Kalimantan Tengah'],
  [/denpasar/i, 'Bali'],
];

export function findCommodity(q: string): string | null {
  for (const [re, slug] of COMMODITY_ALIAS) if (re.test(q)) return slug;
  return null;
}
export function findProvince(q: string): number | null {
  const lower = q.toLowerCase();
  const exact = [...summary.provinces].sort((a, b) => b.name.length - a.name.length).find((p) => lower.includes(p.name.toLowerCase().replace('d.i ', '')));
  if (exact) return exact.id;
  for (const [re, name] of PROVINCE_ALIAS) {
    if (re.test(q)) {
      const p = summary.provinces.find((x) => x.name.toLowerCase().includes(name.toLowerCase()));
      if (p) return p.id;
    }
  }
  return null;
}

export type Intent = 'why' | 'supplier' | 'forecast' | 'brief' | 'top' | 'general';
export function findIntent(q: string): Intent {
  if (/(kenapa|mengapa|penyebab|faktor|why)/i.test(q)) return 'why';
  if (/(pemasok|pasokan|ambil dari|distribusi|supplier|murah.*dari|dari mana)/i.test(q)) return 'supplier';
  if (/(prediksi|perkiraan|ramal|minggu depan|forecast|akan naik|akan turun)/i.test(q)) return 'forecast';
  if (/(ringkas|rapat|laporan|brief|tpid|rangkum)/i.test(q)) return 'brief';
  if (/(paling|tertinggi|terparah|berisiko|rawan|mana saja)/i.test(q)) return 'top';
  return 'general';
}

export interface Fact {
  label: string;
  value: string;
  tone?: 'up' | 'down' | 'neutral';
}

export interface AskContext {
  commodity: CommodityDetail | null;
  provinceId: number | null;
  intent: Intent;
  text: string;
  facts: Fact[];
  fallback: string;
}

const pr = (n: number | null | undefined) => (n == null ? '–' : rp(n));

/* ---------- penyusunan konteks dari dataset ---------- */
export async function buildContext(q: string, hint?: { commodity?: string; province?: number }): Promise<AskContext> {
  const slug = findCommodity(q) ?? hint?.commodity ?? null;
  const pid = findProvince(q) ?? hint?.province ?? null;
  const intent = findIntent(q);
  const facts: Fact[] = [];
  const lines: string[] = [`Tanggal data terakhir: ${dLong(summary.dataEnd)}. Sumber: ${summary.source}.`];

  // ringkasan nasional semua komoditas
  lines.push('RINGKASAN NASIONAL (harga konsumen rata-rata, perubahan 7 & 30 hari, prediksi 7 hari, jumlah provinsi risiko tinggi):');
  for (const c of summary.commodities) {
    lines.push(`- ${c.name}: ${pr(c.national)}/kg, 7h ${pct(c.nationalD7)}, 30h ${pct(c.nationalD30)}, prediksi 7h ${pct(c.nationalF7)}, HAP ${c.hap.text ?? '–'}, risiko tinggi di ${c.high} provinsi`);
  }

  let detail: CommodityDetail | null = null;
  if (slug) {
    detail = await loadCommodity(slug);
    const top = summary.risk.filter((r) => r.c === slug).sort((a, b) => b.score - a.score).slice(0, 6);
    lines.push(`\nKOMODITAS FOKUS: ${detail.name}. Akurasi model (backtest 7 hari): MAPE ${detail.metrics['7']?.mape_model ?? '–'}% vs baseline naif ${detail.metrics['7']?.mape_naive ?? '–'}%.`);
    lines.push('Provinsi skor risiko tertinggi: ' + top.map((r) => `${provName(r.p)} (${r.score}, ${pr(r.last)}, prediksi 7h ${pct(r.f7)})`).join('; '));
    const cheap = Object.entries(detail.provinces).sort((a, b) => a[1].kpi.last - b[1].kpi.last).slice(0, 4);
    const dear = Object.entries(detail.provinces).sort((a, b) => b[1].kpi.last - a[1].kpi.last).slice(0, 4);
    lines.push('Termurah: ' + cheap.map(([id, s]) => `${provName(id)} ${pr(s.kpi.last)}`).join('; '));
    lines.push('Termahal: ' + dear.map(([id, s]) => `${provName(id)} ${pr(s.kpi.last)}`).join('; '));
  }

  if (detail && pid != null && detail.provinces[String(pid)]) {
    const s = detail.provinces[String(pid)];
    const k = s.kpi;
    const name = provName(pid);
    const factorText = (Object.keys(s.risk.factors) as FactorKey[])
      .map((f) => ({ f, contrib: s.risk.factors[f] * FACTORS[f].weight * 100 }))
      .sort((a, b) => b.contrib - a.contrib)
      .map((x) => `${FACTORS[x.f].label}: ${x.contrib.toFixed(0)} poin`)
      .join('; ');
    const lp = lastValue(s.producer);
    const suppliers = rankSuppliers(detail, summary.provinces, pid, DEFAULT_DIST).slice(0, 3);
    const nbrs = summary.provinces
      .filter((p) => p.island === provinceById.get(pid)?.island && p.id !== pid && detail!.provinces[String(p.id)])
      .map((p) => `${p.name} ${pr(detail!.provinces[String(p.id)].kpi.last)} (7h ${pct(detail!.provinces[String(p.id)].kpi.d7)})`)
      .slice(0, 5);
    const fc = s.forecast;
    lines.push(`\nPROVINSI FOKUS: ${name}`);
    lines.push(`Harga terkini ${pr(k.last)}/kg; perubahan 7 hari ${pct(k.d7)}, 14 hari ${pct(k.d14)}, 30 hari ${pct(k.d30)}.`);
    lines.push(`Terhadap batas atas HAP: ${pct(k.vsHap)}. Terhadap median antarprovinsi: ${pct(k.disp)}. Gejolak (CV 30 hari): ${pct(k.cv30, 1, false)}.`);
    if (fc) lines.push(`Prediksi 7 hari: ${pr(fc[6][0])} (rentang 80%: ${pr(fc[6][1])}–${pr(fc[6][2])}); 14 hari: ${pr(fc[13][0])}.`);
    lines.push(`Skor risiko ${s.risk.score}/100 (${RISK[s.risk.level].label}). Kontribusi faktor: ${factorText}.`);
    if (s.rain.mm30 != null) lines.push(`Curah hujan 30 hari terakhir: ${s.rain.mm30} mm (rata-rata 30 hari periode data: ${s.rain.mean30} mm)${s.rain.extreme ? ' — termasuk ekstrem (di atas persentil 90)' : ''}.`);
    if (lp) lines.push(`Harga produsen terakhir: ${pr(lp)}/kg; selisih ke konsumen ${pct((k.last / lp - 1) * 100, 0, false)}.`);
    if (s.anomalies.length) lines.push(`Lonjakan harian tidak wajar terdeteksi pada: ${s.anomalies.slice(-3).map((i) => detail!.dates[i]).join(', ')}.`);
    if (nbrs.length) lines.push(`Provinsi satu pulau: ${nbrs.join('; ')}.`);
    if (suppliers.length)
      lines.push(
        'Pemasok alternatif (asumsi ongkos Rp150/kg/100 km, +Rp900/kg lintas laut, biaya tetap Rp1,5 jt per 2 ton): ' +
          suppliers.map((x) => `${x.province.name} beli ${pr(x.buyPrice)} + angkut ${pr(x.transportPerKg)} → selisih ${pr(x.savingPerKg)}/kg`).join('; '),
      );
    const actions = recommendActions(detail, s, suppliers[0] ? { name: suppliers[0].province.name, savingPerKg: suppliers[0].savingPerKg } : null);
    lines.push('Tindakan dari mesin aturan: ' + actions.map((a) => `[${a.persona}] ${a.title} (${a.why})`).join(' | '));

    facts.push(
      { label: `Harga ${name}`, value: `${pr(k.last)}/kg` },
      { label: 'Perubahan 14 hari', value: pct(k.d14), tone: k.d14 > 0 ? 'up' : 'down' },
      { label: 'Prediksi 7 hari', value: fc ? `${pr(fc[6][0])} (${pct(k.f7)})` : '–', tone: k.f7 > 0 ? 'up' : 'down' },
      { label: 'Skor risiko', value: `${s.risk.score}/100 · ${RISK[s.risk.level].label}` },
      { label: 'vs HAP', value: pct(k.vsHap) },
    );
    if (suppliers[0]) facts.push({ label: 'Pemasok terbaik', value: `${suppliers[0].province.name} (−${pr(suppliers[0].savingPerKg)}/kg)` });
  } else if (detail) {
    const c = summary.commodities.find((x) => x.slug === detail!.slug)!;
    facts.push(
      { label: `${detail.name} nasional`, value: `${pr(c.national)}/kg` },
      { label: 'Perubahan 30 hari', value: pct(c.nationalD30), tone: c.nationalD30 > 0 ? 'up' : 'down' },
      { label: 'Prediksi 7 hari', value: pct(c.nationalF7), tone: (c.nationalF7 ?? 0) > 0 ? 'up' : 'down' },
      { label: 'Provinsi risiko tinggi', value: String(c.high) },
    );
  } else {
    const hot = [...summary.risk].sort((a, b) => b.score - a.score).slice(0, 3);
    hot.forEach((r) => facts.push({ label: `${summary.commodities.find((c) => c.slug === r.c)?.name} · ${provName(r.p)}`, value: `skor ${r.score}` }));
  }

  return { commodity: detail, provinceId: pid, intent, text: lines.join('\n'), facts, fallback: fallbackAnswer(detail, pid, intent) };
}

/* ---------- jawaban tanpa LLM (berbasis aturan) ---------- */
function fallbackAnswer(detail: CommodityDetail | null, pid: number | null, intent: Intent): string {
  if (!detail) {
    const hot = [...summary.risk].sort((a, b) => b.score - a.score).slice(0, 5);
    return [
      `Per ${dLong(summary.dataEnd)}, kombinasi komoditas–provinsi dengan risiko tertinggi:`,
      ...hot.map((r, i) => `${i + 1}. ${summary.commodities.find((c) => c.slug === r.c)?.name} di ${provName(r.p)}: skor ${r.score}, harga ${pr(r.last)}/kg, prediksi 7 hari ${pct(r.f7)}.`),
      '',
      'Sebutkan komoditas dan provinsi (mis. "kenapa cabai di Jawa Barat naik?") untuk analisis yang lebih rinci.',
    ].join('\n');
  }
  const c = summary.commodities.find((x) => x.slug === detail.slug)!;
  if (pid == null || !detail.provinces[String(pid)]) {
    const top = summary.risk.filter((r) => r.c === detail.slug).sort((a, b) => b.score - a.score).slice(0, 5);
    return [
      `**${detail.name}** rata-rata nasional ${pr(c.national)}/kg (${pct(c.nationalD30)} dalam 30 hari); model memprediksi ${pct(c.nationalF7)} dalam 7 hari.`,
      '',
      'Provinsi yang paling perlu diperhatikan:',
      ...top.map((r, i) => `${i + 1}. ${provName(r.p)}: skor ${r.score}, ${pr(r.last)}/kg, prediksi ${pct(r.f7)}`),
      '',
      'Tambahkan nama provinsi untuk melihat penyebab dan pemasok alternatif.',
    ].join('\n');
  }
  const s = detail.provinces[String(pid)];
  const k = s.kpi;
  const name = provName(pid);
  const ranked = (Object.keys(s.risk.factors) as FactorKey[]).sort((a, b) => s.risk.factors[b] * FACTORS[b].weight - s.risk.factors[a] * FACTORS[a].weight);
  const suppliers = rankSuppliers(detail, summary.provinces, pid, DEFAULT_DIST).slice(0, 3);
  const actions = recommendActions(detail, s, suppliers[0] ? { name: suppliers[0].province.name, savingPerKg: suppliers[0].savingPerKg } : null);
  const why: string[] = [];
  for (const f of ranked.slice(0, 3)) {
    if (s.risk.factors[f] <= 0.05) continue;
    if (f === 'forecast') why.push(`Model memprediksi kenaikan ${pct(k.f7)} dalam 7 hari ke depan.`);
    if (f === 'hap') why.push(`Harga sudah ${pct(k.vsHap)} di atas batas atas HAP (${detail.hap.text}).`);
    if (f === 'momentum') why.push(`Harga naik ${pct(k.d14)} dalam 14 hari terakhir.`);
    if (f === 'volatility') why.push(`Harga bergejolak (CV 30 hari ${pct(k.cv30, 1, false)}).`);
    if (f === 'disparity') why.push(`Harga ${pct(k.disp)} di atas median antarprovinsi, tanda pasokan lokal relatif kurang.`);
  }
  if (s.rain.extreme) why.push(`Curah hujan 30 hari (${s.rain.mm30} mm) di atas persentil 90; hujan lebat sering mengganggu panen dan distribusi hortikultura (korelasi, bukan bukti sebab).`);
  const lp = lastValue(s.producer);
  if (lp && k.last / lp > 1.6) why.push(`Selisih harga produsen (${pr(lp)}) ke konsumen besar (${pct((k.last / lp - 1) * 100, 0, false)}), sehingga ada tekanan di rantai distribusi.`);

  const head = `**${detail.name} di ${name}**: ${pr(k.last)}/kg per ${dLong(summary.dataEnd)} (${pct(k.d7)} dalam 7 hari). Skor risiko ${s.risk.score}/100 (${RISK[s.risk.level].label}).`;
  const fcLine = s.forecast ? `Prediksi 7 hari: ${pr(s.forecast[6][0])} (rentang 80%: ${pr(s.forecast[6][1])}–${pr(s.forecast[6][2])}).` : '';
  const sup = suppliers.length
    ? ['**Pemasok alternatif** (estimasi setelah ongkos angkut):', ...suppliers.map((x, i) => `${i + 1}. ${x.province.name}: beli ${pr(x.buyPrice)}, tiba ${pr(x.landedPerKg)}/kg → hemat ${pr(x.savingPerKg)}/kg`)]
    : [];
  const act = ['**Tindakan yang disarankan:**', ...actions.slice(0, 4).map((a) => `- ${a.title} (${a.why})`)];

  if (intent === 'supplier') return [head, '', ...sup, '', act[0], act[1] ?? ''].join('\n');
  if (intent === 'forecast') return [head, fcLine, `Akurasi model 7 hari (backtest): MAPE ${detail.metrics['7']?.mape_model ?? '–'}% vs baseline naif ${detail.metrics['7']?.mape_naive ?? '–'}%.`, '', ...act].join('\n');
  if (intent === 'brief')
    return [
      `**Ringkasan ${detail.name} — ${name} (${dLong(summary.dataEnd)})**`,
      `- Harga ${pr(k.last)}/kg; 7 hari ${pct(k.d7)}, 30 hari ${pct(k.d30)}; vs HAP ${pct(k.vsHap)}.`,
      `- ${fcLine}`,
      `- Skor risiko ${s.risk.score}/100 (${RISK[s.risk.level].label}).`,
      ...why.map((w) => `- ${w}`),
      '',
      ...sup,
      '',
      ...act,
    ].join('\n');
  return [head, '', '**Faktor yang paling berkontribusi:**', ...(why.length ? why.map((w) => `- ${w}`) : ['- Tidak ada faktor yang menonjol; harga relatif stabil.']), '', fcLine, '', ...sup, '', ...act].join('\n');
}

export const SYSTEM_PROMPT = `Kamu adalah PanganLens Assistant, analis ketahanan pangan untuk pemerintah daerah, UMKM, distributor, dan petani di Indonesia.
Aturan:
- Jawab dalam Bahasa Indonesia yang jelas dan ringkas (maksimal ±220 kata), gunakan poin bila membantu.
- HANYA gunakan angka dan fakta dari KONTEKS DATA. Jangan mengarang angka, nama pasar, atau kejadian. Jika data tidak cukup, katakan terus terang.
- Bedakan korelasi dan sebab: faktor seperti curah hujan disebut "berkaitan/berpotensi", bukan pasti.
- Struktur jawaban: (1) jawaban langsung + angka kunci, (2) faktor penyebab/penjelasan, (3) tindakan yang disarankan sesuai peran pengguna.
- Tolak dengan sopan pertanyaan di luar topik pangan, harga, pasokan, dan ketahanan pangan.
- Gunakan format Rupiah seperti Rp45.000/kg dan tebalkan (**) maksimal 3 frasa penting.`;
