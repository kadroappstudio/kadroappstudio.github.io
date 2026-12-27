// ---- Акаунт, рейтинг і розбір хука через ШІ ----
// Обидва значення публічні за задумом (дані захищають правила в базі). Порожні — вхід і ШІ показані як «скоро».
// Ключі service_role і Gemini сюди не вставляти ніколи.
const SUPABASE_URL = 'https://fezjbimjdnjklsvmnjpp.supabase.co';
const SUPABASE_KEY = 'sb_publishable_CeFKgGm_fy6OtIEUYJ_Ncg_OmYu3tQc';
const EMAIL_LOGIN = false; // лист для входу: увімкнути, коли в Supabase буде своя пошта (SMTP)
const server = () => !!(SUPABASE_URL && SUPABASE_KEY);
// акаунти вмикаються самі, щойно в Supabase дозволено Google або Facebook
let logins = (store.get('kadro-logins') || '').split(',').filter(Boolean);
const online = () => server() && logins.length > 0;
async function checkLogins() {
  try { const j = await (await fetch(SUPABASE_URL + '/auth/v1/settings', { headers: { apikey: SUPABASE_KEY } })).json(); if (!j.external) return;
    const now = ['google', 'facebook'].filter((k) => j.external[k]), same = now.join() === logins.join(); logins = now; store.set('kadro-logins', now.join()); if (!same) { paintAccount(); paintRating(); paintXpost(); paintSocial(); } } catch { /* сервер недоступний: лишається останній відомий стан */ }
}
let session = null, status = null;
try { session = JSON.parse(store.get('kadro-session')) || null; } catch { session = null; }
const saveSession = (s) => { session = s; if (s) store.set('kadro-session', JSON.stringify(s)); else { try { localStorage.removeItem('kadro-session'); } catch { /* приватний режим */ } status = null; } window.fullAccess = false; };
const keepSession = (j) => saveSession({ access: j.access_token, refresh: j.refresh_token, until: Date.now() + (j.expires_in - 60) * 1000, email: j.user?.email || '' });
async function authCall(path, body) {
  const r = await fetch(SUPABASE_URL + '/auth/v1/' + path, { method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) { const e = new Error('auth'); e.status = r.status; throw e; } return r.status === 204 ? null : r.json().catch(() => null);
}
let refreshing = null;
async function token() {
  if (!session) return null;
  if (Date.now() > session.until) {
    refreshing = refreshing || authCall('token?grant_type=refresh_token', { refresh_token: session.refresh }).then(keepSession, (e) => { if (e.status >= 400 && e.status < 500) saveSession(null); }).finally(() => { refreshing = null; });
    await refreshing;
  }
  return session && session.access;
}
async function api(path, opts = {}) {
  const tk = await token();
  const r = await fetch(SUPABASE_URL + path, { method: opts.method || 'POST', headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + (tk || SUPABASE_KEY), 'Content-Type': 'application/json', ...(opts.headers || {}) }, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j && path.startsWith('/functions') || (j && j.error && path.startsWith('/functions'))) { const e = new Error((j && (j.error || j.message)) || 'api'); e.status = r.status; throw e; } return j;
}

// запит до ШІ: якщо модель перевантажена, один раз пробуємо ще
async function askAI(name, body) { try { const r = await api('/functions/v1/ai/' + name, { body }); loadStatus(); return r; } catch (e) { if (e.message !== 'busy') throw e; await new Promise((ok) => setTimeout(ok, 4000)); return api('/functions/v1/ai/' + name, { body }); } }

// вхід з PKCE: у браузері лишається секрет, без якого код з адреси нічого не вартий
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function challenge() { const v = b64url(crypto.getRandomValues(new Uint8Array(48))); store.set('kadro-pkce', v); return b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v))); }
const HOME = location.origin + location.pathname;
// Google забороняє вхід у вбудованих браузерах (Instagram, TikTok, Facebook): просимо відкрити сайт у звичайному
const inApp = () => /Instagram|Barcelona|FBAN|FBAV|FB_IAB|musical_ly|Bytedance|TikTok|Snapchat|Telegram/i.test(navigator.userAgent);
function askBrowser() {
  const g = store.get('kadro-gift'), link = HOME + (g ? '#gift-' + g : ''); // код переїжджає разом із посиланням
  const box = $('acc-note'), b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = t('Скопіювати посилання');
  b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(link); b.textContent = t('Скопійовано'); } catch { b.replaceWith(Object.assign(document.createElement('b'), { className: 'mono', textContent: link })); } });
  const p = document.createElement('span'); p.textContent = t('Google не дозволяє вхід усередині цього застосунку. Натисни «…» угорі й вибери «Відкрити в браузері» або встав посилання в Safari чи Chrome.'); box.replaceChildren(p, b); box.classList.add('in-app'); box.scrollIntoView({ block: 'center', behavior: calm() ? 'instant' : 'smooth' });
}
async function signIn(provider) { if (inApp()) { askBrowser(); return; } const q = new URLSearchParams({ provider, redirect_to: HOME, code_challenge: await challenge(), code_challenge_method: 's256' }); location.href = `${SUPABASE_URL}/auth/v1/authorize?${q}`; }
async function finishSignIn() {
  const q = new URLSearchParams(location.search), code = q.get('code'); if (!code && !q.get('error')) return;
  history.replaceState(null, '', location.pathname + '#profile'); route();
  try { if (!code) throw new Error('denied'); keepSession(await authCall('token?grant_type=pkce', { auth_code: code, code_verifier: store.get('kadro-pkce') })); }
  catch { $('acc-note').textContent = t('Не вдалося увійти. Спробуй ще раз.'); }
}
async function loadStatus() {
  if (!online() || !session) return paintAccount();
  try { status = await api('/rest/v1/rpc/my_status', { body: {} }); window.fullAccess = !!(status && status.full); if (status && status.nick && !store.get('kadro-name')) store.set('kadro-name', status.nick); } catch { status = null; }
  paintAccount(); paintProfile(); paintFree();
}
function paintAccount() {
  const on = online(), inn = on && !!session;
  $('acc-out').hidden = inn; $('acc-in').hidden = !inn; $('acc-soon').hidden = on; $('acc-local').hidden = on;
  for (const el of $('acc-out').querySelectorAll('[data-oauth]')) el.disabled = !on || !logins.includes(el.dataset.oauth);
  $('acc-form').hidden = !EMAIL_LOGIN; for (const el of $('acc-form').elements) el.disabled = !on;
  if (inn) { $('acc-mail').textContent = session.email; $('acc-rate').checked = !!(status && status.in_rating); }
  paintGift(); $('ai-lock').hidden = on; $('ai-box').hidden = !on; $('priv-acc').hidden = !on; $('priv-net').hidden = !server(); $('xp-tag').hidden = on; $('v-xpost').classList.toggle('on', on);
}
for (const b of document.querySelectorAll('[data-oauth]')) b.addEventListener('click', () => signIn(b.dataset.oauth));
$('acc-form').addEventListener('submit', async (e) => {
  e.preventDefault(); const note = $('acc-note'); note.textContent = '';
  try { await authCall('otp?redirect_to=' + encodeURIComponent(HOME), { email: $('acc-email').value.trim(), create_user: true, code_challenge: await challenge(), code_challenge_method: 's256' }); note.textContent = t('Перевір пошту: ми надіслали посилання для входу.'); }
  catch { note.textContent = t('Не вдалося увійти. Спробуй ще раз.'); }
});
$('acc-exit').addEventListener('click', async () => { const tk = await token(); fetch(SUPABASE_URL + '/auth/v1/logout', { method: 'POST', headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + tk } }).catch(() => {}); saveSession(null); paintAccount(); paintProfile(); paintFree(); });
async function saveProfile() { if (!online() || !session) return; try { const id = JSON.parse(atob(session.access.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub; await api('/rest/v1/profiles?id=eq.' + id, { method: 'PATCH', body: { nick: (store.get('kadro-name') || '').trim() || null, in_rating: $('acc-rate').checked } }); } catch { $('acc-rate').checked = !!(status && status.in_rating); } loadStatus(); }
$('acc-rate').addEventListener('change', () => { if ($('acc-rate').checked && !(store.get('kadro-name') || '').trim()) { $('acc-rate').checked = false; $('acc-note2').textContent = t('Спершу впиши нік нижче.'); return; } $('acc-note2').textContent = ''; saveProfile(); });
$('psave').addEventListener('click', saveProfile);
// код доступу з лімітом активацій перевіряє сервер
// код із посилання або введений до входу: вмикається сам одразу після входу
async function useGift() {
  const code = store.get('kadro-gift'); if (!code || !session) return; const res = await redeem(code), box = $('acc-gift');
  if (res === 'login') return; if (res !== 'wait') try { localStorage.removeItem('kadro-gift'); } catch { /* приватний режим */ }
  box.hidden = false; box.replaceChildren(Object.assign(document.createElement('h2'), { textContent: res === 'ok' ? t(status && status.pro ? 'Max увімкнено' : 'Код активовано') : t('Код не спрацював') }), Object.assign(document.createElement('p'), { textContent: res !== 'ok' ? t(CODE_TEXT[res] || CODE_TEXT.wrong) : status && status.pro_until ? t('Діє до {0}. Потім акаунт сам повернеться на безкоштовний план, нічого не спишеться.', new Date(status.pro_until).toLocaleDateString(LANG)) : t('Усі функції коду відкрито.') })); paintProfile();
}
function paintGift() {
  const box = $('acc-gift'), end = status && status.pro_until && !status.pro; if (session && !end) return;
  if (!session && store.get('kadro-gift')) { box.hidden = false; box.replaceChildren(Object.assign(document.createElement('h2'), { textContent: t('Твій код чекає') }), Object.assign(document.createElement('p'), { textContent: t('Увійди через Google, і він увімкнеться сам.') })); return; }
  box.hidden = !end; if (end) { const a = Object.assign(document.createElement('a'), { className: 'btn', href: '#plans', textContent: t('Подивитися тарифи') }); box.replaceChildren(Object.assign(document.createElement('h2'), { textContent: t('Пробний Max завершився') }), Object.assign(document.createElement('p'), { textContent: t('Твої розбори на місці, акаунт тепер на безкоштовному плані.') }), a); }
}
async function redeem(code) { if (!session) return 'login'; try { const r = await api('/rest/v1/rpc/redeem_code', { body: { code } }); if (r === 'ok') await loadStatus(); return r; } catch { return 'wrong'; } }
const CODE_TEXT = { login: 'Увійди у профілі, щоб активувати код.', wrong: 'Код не підходить. Перевір його і спробуй ще раз.', used: 'Цей код уже використано.', wait: 'Забагато спроб. Зачекай годину.' };
function onBreakdown(w) { if (online() && session) api('/rest/v1/breakdowns', { headers: { Prefer: 'return=minimal' }, body: { name: w.name.slice(0, 200), shots: w.shots, dur: w.dur, first_len: w.first, list: w.list } }).then(loadStatus, () => {}); }

// ---- Рівень і рекорди: рахуються на цьому пристрої, працюють без акаунта ----
const LEVELS = [[0, 'Новачок'], [1, 'Спостерігач'], [3, 'Монтажер'], [8, 'Режисер'], [20, 'Майстер ритму']];
function paintRating() {
  const w = loadWorks(), done = Math.max(+store.get('kadro-total') || 0, w.length); let n = 0; LEVELS.forEach((l, i) => { if (done >= l[0]) n = i; });
  const next = LEVELS[n + 1];
  $('lv-name').textContent = t(LEVELS[n][1]); $('lv-next').textContent = next ? t('До рівня «{0}» ще розборів: {1}', t(next[1]), next[0] - done) : t('Найвищий рівень');
  $('lv-fill').style.width = (next ? (done - LEVELS[n][0]) / (next[0] - LEVELS[n][0]) * 100 : 100) + '%';
  $('lv-steps').replaceChildren(...LEVELS.map((l, i) => { const li = document.createElement('li'); li.className = i <= n ? 'on' : ''; li.textContent = t(l[1]); return li; }));
  const best = (f, cmp) => w.filter((x) => x.shots > 1).map(f).reduce((a, b) => (a === null || cmp(b, a) ? b : a), null), up = (a, b) => a > b, sec = (v) => t('{0} с', fmt(v));
  const fast = best((x) => (x.shots - 1) / x.dur * 10, up), first = best((x) => x.first, (a, b) => a < b), many = best((x) => x.shots, up);
  $('rec-fast').textContent = fast === null ? '—' : fmt(fast); $('rec-first').textContent = first === null ? '—' : sec(first); $('rec-many').textContent = many === null ? '—' : many;
  $('rate-soon').hidden = online(); $('rate-box').hidden = !online(); if (online()) loadRating();
}
async function loadRating() {
  const box = $('rate-list');
  try { const rows = await api('/rest/v1/rpc/rating', { body: {} });
    box.replaceChildren(...rows.map((x) => { const li = document.createElement('li'); li.className = x.me ? 'me' : ''; for (const v of [x.place, x.nick, x.total]) { const s = document.createElement('span'); s.textContent = v; li.append(s); } return li; }));
    $('rate-empty').hidden = rows.length > 0; } catch { box.replaceChildren(); $('rate-empty').hidden = false; }
}

// ---- Розбір хука словами ----
$('ai-go').addEventListener('click', async () => {
  const note = $('ai-note'), btn = $('ai-go'); if (!lastData || btn.disabled) return;
  if (!session) { note.textContent = t('Увійди у профілі, щоб отримати розбір словами.'); return; }
  const data = lastData, sh = data.shots, k = Math.min(8, sh.length), ids = [...new Set(Array.from({ length: k }, (_, i) => Math.round(i * (sh.length - 1) / Math.max(1, k - 1))))];
  $('ai-out').hidden = true; const stop = waiting(note, btn, t('Думаю над монтажем…').replace('…', ''));
  try {
    const r = await askAI('explain', { lang: LANG, dur: data.dur, topic: $('ai-topic').value.trim(), shots: sh.slice(0, 400).map((s) => [+s.start.toFixed(2), +s.len.toFixed(2)]), frames: ids.map((i) => ({ i, data: sh[i].img.split(',')[1] })) });
    if (data !== lastData && data.shots !== lastData.shots) { stop(); } else {
      $('ai-out').replaceChildren(...[['Хук', r.hook], ['Монтаж', r.editing], ['Утримання', r.retention], ['Що змінити', r.improve], ['Сценарій', r.script]].flatMap(([h, v]) => { const a = document.createElement('h3'); a.textContent = t(h); let b; if (Array.isArray(v)) { b = document.createElement('ol'); b.append(...v.map((x) => { const li = document.createElement('li'); li.textContent = x; return li; })); } else { b = document.createElement('p'); b.textContent = v; } return [a, b]; }));
      $('ai-out').hidden = false; stop(true); }
  } catch (e) { stop(); note.textContent = t(e.message === 'busy' ? XP_ERR.busy : e.message === 'limit' ? 'Місячний ліміт ШІ-дій вичерпано.' : e.status === 401 ? 'Увійди у профілі, щоб отримати розбір словами.' : 'Не вдалося отримати розбір. Спроба не зарахована.'); }
});
function onLang() { paintAccount(); paintRating(); }
function onRoute(name) { if (name === 'rating') paintRating(); if (name === 'profile') paintAccount(); }
paintAccount(); onRoute(location.hash.slice(1));
if (server()) { if (online()) finishSignIn().then(loadStatus).then(useGift); addEventListener('load', () => checkLogins()); }
