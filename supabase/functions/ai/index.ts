// Одна серверна функція на весь ШІ: /functions/v1/ai/ideas, /ai/post, /ai/explain, /ai/compare. Розгортати треба лише її.
import { handler as compare } from '../compare/index.ts';
import { handler as explain } from '../explain/index.ts';
import { handler as ideas } from '../ideas/index.ts';
import { handler as post } from '../post/index.ts';
const all: Record<string, (r: Request) => Promise<Response>> = { compare, explain, ideas, post };
Deno.serve((req) => { const f = all[new URL(req.url).pathname.split('/').pop() ?? '']; return f ? f(req) : new Response('not found', { status: 404 }); });
