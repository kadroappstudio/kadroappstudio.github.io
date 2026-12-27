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
export async function door(req: Request, max: number): Promise<Response | { reply: (s: number, d: unknown) => Response; user: any; body: any; ip: string }> {
  const origins = env('ALLOWED_ORIGINS', 'https://kadroappstudio.github.io').split(',').map((s) => s.trim()), origin = req.headers.get('origin') ?? '';
  const cors = { 'Access-Control-Allow-Origin': origins.includes(origin) ? origin : origins[0], 'Access-Control-Allow-Headers': 'authorization, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS', Vary: 'Origin' };
  const reply = (status: number, data: unknown) => new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return reply(405, { error: 'method' });
  const u = await fetch(`${env('SUPABASE_URL')}/auth/v1/user`, { headers: { Authorization: req.headers.get('authorization') ?? '', apikey: env('SUPABASE_ANON_KEY') } });
  if (!u.ok) return reply(401, { error: 'login' });
  const user = await u.json();
  try { const raw = await req.text(); if (raw.length > max) return reply(413, { error: 'big' }); return { reply, user, body: JSON.parse(raw), ip: req.headers.get('cf-connecting-ip') ?? (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() }; } catch { return reply(400, { error: 'input' }); }
}

export async function gemini(body: unknown) {
  const r = await fetch(`${env('GEMINI_BASE', 'https://generativelanguage.googleapis.com')}/v1beta/models/${env('GEMINI_MODEL', 'gemini-helium')}:generateContent`, { method: 'POST', headers: { 'x-goog-api-key': env('GEMINI_API_KEY'), 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(60_000), body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`gemini ${r.status}`);
  return await r.json();
}
export const textOf = (d: any): string => (d.candidates?.[0]?.content?.parts ?? []).filter((p: any) => !p.thought).map((p: any) => p.text ?? '').join('');
export const jsonOf = (d: any) => JSON.parse(textOf(d));
