import { z } from 'zod';
import { buildContext, SYSTEM_PROMPT } from '@/lib/assistant';

export const runtime = 'nodejs';
export const maxDuration = 40;

const Body = z.object({
  question: z.string().trim().min(2).max(500),
  commodity: z.string().max(40).optional(),
  province: z.number().int().optional(),
  history: z.array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().max(2000) })).max(6).optional(),
});

// pembatas laju sederhana per instance (cukup untuk demo publik)
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 15;
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (limited(ip)) return Response.json({ error: 'Terlalu banyak pertanyaan. Coba lagi sebentar.' }, { status: 429 });
  let parsed;
  try {
    parsed = Body.safeParse(await req.json());
  } catch {
    return Response.json({ error: 'Permintaan tidak valid.' }, { status: 400 });
  }
  if (!parsed.success) return Response.json({ error: 'Pertanyaan tidak valid.' }, { status: 400 });
  const { question, commodity, province, history } = parsed.data;

  const ctx = await buildContext(question, { commodity, province });
  const key = process.env.GEMINI_API_KEY;
  const models = [...new Set([process.env.GEMINI_MODEL || 'gemini-flash-lite-latest', 'gemini-flash-lite-latest', 'gemini-flash-latest'])];

  if (key) {
    const contents = [
      ...(history ?? []).map((h) => ({ role: h.role === 'assistant' ? 'model' : 'user', parts: [{ text: h.text }] })),
      { role: 'user', parts: [{ text: `KONTEKS DATA:\n${ctx.text}\n\nPERTANYAAN PENGGUNA:\n${question}` }] },
    ];
    for (const model of models) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents,
            generationConfig: { temperature: 0.25, maxOutputTokens: 1200 },
          }),
          signal: AbortSignal.timeout(15000),
        });
        if (!res.ok) continue;
        const j = (await res.json()) as GeminiResponse;
        const text = j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim();
        if (text) return Response.json({ answer: text, source: 'gemini', model, facts: ctx.facts, commodity: ctx.commodity?.slug ?? null, province: ctx.provinceId });
      } catch {
        // coba model berikutnya
      }
    }
  }
  return Response.json({ answer: ctx.fallback, source: 'rules', model: null, facts: ctx.facts, commodity: ctx.commodity?.slug ?? null, province: ctx.provinceId });
}
