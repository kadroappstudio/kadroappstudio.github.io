// Спільне для серверних функцій: CORS, вхід, база, Gemini. Ключі лише в секретах Supabase.
// deno-lint-ignore-file no-explicit-any
export const env = (k: string, d = '') => Deno.env.get(k) ?? d;
export const LANGS: Record<string, string> = { en: 'English', uk: 'Ukrainian', ru: 'Russian', cs: 'Czech', pl: 'Polish', de: 'German', es: 'Spanish', fr: 'French' };

export async function rpc(name: string, body: unknown) {
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  const r = await fetch(`${env('SUPABASE_URL')}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`rpc ${name} ${r.status}`);
  return r.status === 204 ? null : await r.json();
}

// Перевіряє метод, вхід і розмір. Повертає або готову відмову, або користувача з тілом запиту.
export async function door(req: Request, max: number): Promise<Response | { reply: (s: number, d: unknown) => Response; user: any; body: any; ip: string; wait: (work: () => Promise<unknown>) => Response }> {
  const origins = env('ALLOWED_ORIGINS', 'https://kadroappstudio.github.io').split(',').map((s) => s.trim()), origin = req.headers.get('origin') ?? '';
  const cors = { 'Access-Control-Allow-Origin': origins.includes(origin) ? origin : origins[0], 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', Vary: 'Origin' };
  const reply = (status: number, data: unknown) => new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  // довга робота: щосекунди-дві шлемо пробіл (для JSON він нічого не означає), інакше Safari обриває запит через хвилину. Помилка приходить у тілі: {error}
  const wait = (work: () => Promise<unknown>) => { const enc = new TextEncoder(); let timer: any = 0; return new Response(new ReadableStream({ start(c) { const put = (s: string) => { try { c.enqueue(enc.encode(s)); } catch { /* людина закрила сторінку */ } }; put(' '); timer = setInterval(() => put(' '), 2000); work().catch(() => ({ error: 'ai' })).then((d) => { clearInterval(timer); put(JSON.stringify(d)); try { c.close(); } catch { /* уже закрито */ } }); }, cancel() { clearInterval(timer); } }), { headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } }); };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return reply(405, { error: 'method' });
  const u = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, { headers: { Authorization: req.headers.get('authorization') ?? '', apikey: env('SUPABASE_ANON_KEY') } });
  if (!u.ok) return reply(401, { error: 'login' });
  const user = await u.json();
  try { const raw = await req.text(); if (raw.length > max) return reply(413, { error: 'big' }); return { reply, wait, user, body: JSON.parse(raw), ip: req.headers.get('cf-connecting-ip') ?? (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() }; } catch { return reply(400, { error: 'input' }); }
}

const BOOT = Date.now(); // сервер живе 150 с від запуску, і новий запит може потрапити під кінець
// Безкоштовно сильна модель дає лише 20 запитів на добу на весь проєкт і часто зайнята, тому далі по черзі йдуть легші, у кожної свій ліміт.
// Пошук Google працює лише з платним Gemini: вмикається секретом GEMINI_SEARCH=1.
export async function gemini(body: any) {
  const search = !!body.tools, models = env('GEMINI_MODELS', 'gemini-helium,gemini-3.5-flash-lite,gemini-3.1-flash-lite').split(',').map((s) => s.trim());
  if (search && !env('GEMINI_SEARCH')) throw new Error('search off');
  const end = Math.min(Date.now() + +env('GEMINI_TIME', '100000'), BOOT + 138_000), spent = new Set<string>(); let last = 504;
  const send = JSON.stringify(search ? body : { ...body, generationConfig: { ...body.generationConfig, thinkingConfig: { thinkingLevel: env('GEMINI_THINKING', 'minimal') } } });
  for (let round = 1; ; round++) {
    for (const m of search ? models.slice(0, 1) : models.filter((x) => !spent.has(x))) {
      const left = end - Date.now(); if (left < 3_000) break;
      const r = await fetch(`${env('GEMINI_BASE', 'https://generativelanguage.googleapis.com')}/v1beta/models/${m}:generateContent`, { method: 'POST', headers: { 'x-goog-api-key': env('GEMINI_API_KEY'), 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(Math.min(search ? 15_000 : 28_000, left)), body: send }).catch(() => null);
      if (r?.ok) return await r.json();
      last = r?.status ?? 504; await r?.body?.cancel(); console.error(m, last);
      if (last === 429 || last === 404) spent.add(m); else if (![500, 503, 504].includes(last)) throw new Error(`gemini ${last}`);
    }
    if (search || spent.size === models.length || Date.now() + 2_000 * round + 5_000 > end) throw new Error(`gemini ${last}`);
    await new Promise((ok) => setTimeout(ok, 2_000 * round));
  }
}
export const why = (e: unknown) => ({ error: /gemini (429|500|503|504)/.test(String(e)) ? 'busy' : 'ai' });
export const textOf = (d: any): string => (d.candidates?.[0]?.content?.parts ?? []).filter((p: any) => !p.thought).map((p: any) => p.text ?? '').join('');
export const jsonOf = (d: any) => JSON.parse(textOf(d));
