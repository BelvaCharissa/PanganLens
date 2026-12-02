'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { PageHead } from '@/components/Filters';
import { Card, Note } from '@/components/ui/primitives';
import { IconSend, IconSpark } from '@/components/ui/icons';
import { LogoMark } from '@/components/ui/Logo';
import { provName, summary } from '@/lib/data';
import { dLong } from '@/lib/format';

interface Fact {
  label: string;
  value: string;
  tone?: 'up' | 'down' | 'neutral';
}
interface Msg {
  role: 'user' | 'assistant';
  text: string;
  facts?: Fact[];
  source?: 'gemini' | 'rules';
}

/** Markdown ringan: **tebal**, baris "- " sebagai poin, "1. " sebagai nomor. */
function Rich({ text }: { text: string }) {
  const bold = (s: string) =>
    s.split(/(\*\*[^*]+\*\*)/g).map((part, i) => (part.startsWith('**') && part.endsWith('**') ? <strong key={i} className="font-bold text-ink">{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>));
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-[14.5px] leading-relaxed text-ink-2">
      {lines.map((l, i) => {
        const t = l.trim();
        if (!t) return <div key={i} className="h-1" />;
        if (/^[-*•]\s+/.test(t))
          return (
            <div key={i} className="flex gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-daun-600" />
              <span>{bold(t.replace(/^[-*•]\s+/, ''))}</span>
            </div>
          );
        const m = t.match(/^(\d+)[.)]\s+(.*)$/);
        if (m)
          return (
            <div key={i} className="flex gap-2 pl-1">
              <span className="num w-4 shrink-0 font-bold text-daun-700">{m[1]}.</span>
              <span>{bold(m[2])}</span>
            </div>
          );
        if (/^#{1,3}\s/.test(t)) return <p key={i} className="pt-1 font-bold text-ink">{t.replace(/^#+\s/, '')}</p>;
        return <p key={i}>{bold(t)}</p>;
      })}
    </div>
  );
}

export default function Assistant({ initial, hasContext }: { initial: { c: string; p: number }; hasContext: boolean }) {
  const cname = summary.commodities.find((c) => c.slug === initial.c)?.name.toLowerCase() ?? 'cabai';
  const pname = provName(initial.p);
  const suggestions = [
    `Kenapa harga ${cname} di ${pname} bergerak seperti ini?`,
    `Provinsi mana pemasok ${cname} termurah untuk ${pname}?`,
    `Prediksi harga ${cname} di ${pname} minggu depan`,
    `Buat ringkasan rapat TPID ${pname} untuk ${cname}`,
    'Komoditas dan provinsi mana yang paling berisiko minggu ini?',
    'Kenapa harga bawang merah di DKI Jakarta naik?',
  ];
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const [ctx, setCtx] = useState<{ commodity?: string; province?: number }>(hasContext ? { commodity: initial.c, province: initial.p } : {});

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [msgs, busy]);

  async function ask(q: string) {
    const question = q.trim();
    if (!question || busy) return;
    setInput('');
    const history = msgs.slice(-4).map((m) => ({ role: m.role, text: m.text.slice(0, 1500) }));
    setMsgs((m) => [...m, { role: 'user', text: question }]);
    setBusy(true);
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, history, ...ctx }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? 'Gagal');
      setMsgs((m) => [...m, { role: 'assistant', text: j.answer, facts: j.facts, source: j.source }]);
      // ingat konteks percakapan agar pertanyaan lanjutan ("kalau minggu depan?") tetap nyambung
      setCtx({ commodity: j.commodity ?? ctx.commodity, province: j.province ?? ctx.province });
    } catch (e) {
      setMsgs((m) => [...m, { role: 'assistant', text: `Maaf, terjadi kendala: ${(e as Error).message}. Coba lagi.` }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-8 lg:px-8">
      <PageHead
        eyebrow="AI Decision Assistant"
        title="Tanyakan harga pangan, dapatkan jawaban berbasis data"
        sub={`Asisten membaca harga, prediksi, skor risiko, curah hujan, dan pemasok alternatif dari dataset PanganLens (data s.d. ${dLong(summary.dataEnd)}), lalu menjawab dengan angka.`}
      />
      <Card className="mt-6 flex min-h-[560px] flex-col p-0">
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6" aria-live="polite">
          {msgs.length === 0 && (
            <div className="grid place-items-center py-8 text-center">
              <LogoMark size={52} />
              <h2 className="mt-4 text-[20px] font-extrabold text-ink">Halo! Mau analisis apa hari ini?</h2>
              <p className="mt-1 max-w-md text-[14px] text-ink-3">Sebutkan komoditas dan provinsi. Contoh:</p>
              <div className="mt-5 grid w-full max-w-2xl gap-2 sm:grid-cols-2">
                {suggestions.map((s) => (
                  <button key={s} onClick={() => ask(s)} className="rounded-2xl border border-line bg-paper px-4 py-3 text-left text-[13.5px] font-semibold text-ink-2 transition-colors hover:border-daun-600 hover:text-daun-700">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {msgs.map((m, i) =>
            m.role === 'user' ? (
              <div key={i} className="flex justify-end">
                <div className="max-w-[80%] rounded-[18px] rounded-br-md bg-daun-700 px-4 py-2.5 text-[14.5px] text-white">{m.text}</div>
              </div>
            ) : (
              <div key={i} className="flex gap-3">
                <div className="shrink-0 pt-0.5">
                  <LogoMark size={32} />
                </div>
                <div className="min-w-0 flex-1">
                  <Rich text={m.text} />
                  {m.facts && m.facts.length > 0 && (
                    <div className="mt-3">
                      <div className="mb-1.5 text-[11.5px] font-bold uppercase tracking-wider text-ink-3">Data yang dipakai</div>
                      <div className="flex flex-wrap gap-2">
                        {m.facts.map((f) => (
                          <span key={f.label} className="rounded-xl border border-line bg-paper px-2.5 py-1.5 text-[12.5px]">
                            <span className="text-ink-3">{f.label}: </span>
                            <b className={`num ${f.tone === 'up' ? 'text-high-ink' : f.tone === 'down' ? 'text-low-ink' : 'text-ink'}`}>{f.value}</b>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {m.source && (
                    <p className="mt-2 inline-flex items-center gap-1 text-[11.5px] text-ink-3">
                      <IconSpark size={13} /> {m.source === 'gemini' ? 'Dijawab LLM (Gemini) dari konteks data' : 'Dijawab mesin analisis berbasis aturan (LLM tidak aktif)'}
                    </p>
                  )}
                </div>
              </div>
            ),
          )}
          {busy && (
            <div className="flex gap-3">
              <LogoMark size={32} />
              <div className="flex items-center gap-1.5 pt-2">
                {[0, 1, 2].map((d) => (
                  <span key={d} className="h-2 w-2 animate-bounce rounded-full bg-daun-600" style={{ animationDelay: `${d * 120}ms` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
        <form
          className="flex items-center gap-2 border-t border-line p-3 sm:p-4"
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Contoh: kenapa harga cabai rawit di Jawa Timur naik?"
            aria-label="Pertanyaan"
            maxLength={500}
            className="h-12 flex-1 rounded-full border border-line-strong bg-paper px-5 text-[14.5px] text-ink placeholder:text-ink-3 focus:border-daun-600"
          />
          <button type="submit" disabled={busy || !input.trim()} aria-label="Kirim" className="grid h-12 w-12 place-items-center rounded-full bg-daun-700 text-white hover:bg-daun-800 disabled:opacity-40">
            <IconSend size={19} />
          </button>
        </form>
      </Card>
      <div className="mt-3">
        <Note>Asisten hanya menjawab topik pangan dan hanya memakai angka dari dataset. Ia alat bantu analisis, bukan sumber harga resmi.</Note>
      </div>
    </div>
  );
}
