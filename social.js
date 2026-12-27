// ---- Студія для соцмереж: ідеї, обкладинки, профіль, план. Шаблони й полотно, без сервера. ----
// Перша половина шаблонів і стилів відкрита всім, друга з кодом або підпискою.
const HOOKS = ['{0}: 3 помилки, через які нічого не виходить', '{0}: до і після', '{0}: порада собі рік тому', '{0} за 15 секунд', 'Зазвичай це лишається за кадром: {0}', '{0}: дешево чи дорого? Порівнюю', '{0}: спробуй вгадати результат', '{0}: міф чи правда?', 'Один день, одна тема: {0}', '{0}: що піде не так, якщо поспішити', '{0}: відповідаю на ваше питання', '{0}: дрібниця, яку легко пропустити'];
const FORMATS = ['Говориш у камеру, кожна думка новим кадром', 'Крупні плани рук і процесу, текст на екрані', 'Два кадри поруч: було і стало', 'Показуєш екран або деталь, пояснюєш титрами', 'Спершу кадр результату, потім шлях до нього', 'Питання на екрані, пауза, відповідь'];
const openHooks = () => (hasAccess() ? HOOKS : HOOKS.slice(0, HOOKS.length / 2));
const SIZES = { reel: [1080, 1920], post: [1080, 1350], thumb: [1280, 720], banner: [2560, 1440], avatar: [1080, 1080] };
const COVER_STYLES = ['black', 'white', 'concrete', 'film'], PAID_STYLES = ['concrete', 'film'];
const BIO = [['Instagram', 150], ['TikTok', 80], ['X', 160], ['YouTube', 1000]];
let soSeed = 1, coverPhoto = null, soFound = '', finding = false; // soFound — ніша, для якої показано результат
const soRand = (n) => { const x = Math.sin((soSeed * 97 + n) * 127.1) * 43758.5453; return x - Math.floor(x); };
const soTopic = () => $('so-topic').value.trim() || t('Твоя тема');
const goPlans = () => { location.hash = 'plans'; };
function soTab(name) { for (const b of document.querySelectorAll('[data-so]')) b.setAttribute('aria-pressed', String(b.dataset.so === name)); for (const k of ['ideas', 'cover', 'bio', 'plan']) $('so-' + k).hidden = k !== name; if (name === 'cover') paintCover(); if (name === 'plan') paintPlan(); }
for (const b of document.querySelectorAll('[data-so]')) b.addEventListener('click', () => soTab(b.dataset.so));

// ідея = хук + формат + ритм із відкритих
const ideaTopic = () => (!$('so-ideas').hidden && soFound) || soTopic();
function idea(n) { const hs = openHooks(), rs = RHYTHMS.map((_, i) => i).filter(rhythmOpen), off = Math.floor(soRand(500) * hs.length); return { hook: t(hs[(off + n) % hs.length], ideaTopic()), format: t(FORMATS[Math.floor(soRand(n + 40) * FORMATS.length)]), rhythm: rs[Math.floor(soRand(n + 80) * rs.length)] }; }
const ROLES = ['Хук на екрані', 'Проблема крупним планом', 'Перший крок', 'Деталь, яку зазвичай не показують', 'Другий крок', 'Реакція або пауза', 'Результат', 'Заклик: збережи або постав питання'];
const STYLES = [['Чисте скло', 'Темний фон, тонкий світлий край, великий текст.'], ['Крупні деталі', 'Руки, матеріал, процес. Обличчя не потрібне.'], ['Жива камера', 'З руки, природне світло, звук із місця.'], ['Швидкий ритм', 'Кадри до секунди, слово на кадр, різкі склейки.'], ['Той самий ракурс', 'Камера не рухається, міняється лише те, що в кадрі.'], ['Екран і титри', 'Запис екрана, наближення до деталі, одна думка на кадр.'], ['Чорно-білий контраст', 'Без кольору, різке світло, короткі титри.'], ['Спокійна розповідь', 'Довгі плани, голос за кадром, мало тексту.']];
const WHEN = [['Instagram Reels', 'середа й четвер, 18:00–21:00'], ['TikTok', 'вівторок–п’ятниця, 18:00–20:00'], ['YouTube Shorts', 'п’ятниця, 16:00–19:00'], ['X', 'вівторок і середа, близько 21:00']];
// сценарій: кадри ритму отримують ролі, останні два завжди результат і заклик
function script(x) { const l = RHYTHMS[x.rhythm][1], n = l.length; let s = 0; return l.map((d, i) => { const role = i === 0 ? 0 : i === n - 1 ? 7 : i === n - 2 ? 6 : 1 + (i - 1) % 5, row = [s, s + d, t(ROLES[role]) + (i === 0 ? ': ' + x.hook : '')]; s += d; return row; }); }
function paintIdeas() {
  const n = hasAccess() ? 10 : 3;
  $('so-found').hidden = !soFound; if (!soFound) return;
  $('id-list').replaceChildren(...Array.from({ length: n }, (_, i) => { const x = idea(i), rows = script(x), c = el('div', 'panel card idea-card'), list = el('ol', 'script'); c.append(el('h3', '', x.hook), el('p', 'mute', x.format), stripOf(RHYTHMS[x.rhythm][1]));
    list.append(...rows.map(([a, b, text]) => { const li = el('li'); li.append(el('span', 'mono small', `${fmt(a)}–${fmt(b)}`), el('span', '', text)); return li; })); c.append(list);
    const row = el('div', 'row'), a = el('button', 'pill', t('На обкладинку')), b = el('button', 'pill', t('Скопіювати')); a.type = b.type = 'button';
    a.addEventListener('click', () => { $('cv-title').value = x.hook; soTab('cover'); }); b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(`${x.hook}\n${x.format}\n\n` + rows.map(([s, e, v]) => `${fmt(s)}–${fmt(e)}  ${v}`).join('\n')); b.textContent = t('Скопійовано'); } catch { b.textContent = t('Не вдалося скопіювати'); } setTimeout(() => { b.textContent = t('Скопіювати'); }, 1600); });
    row.append(a, b); c.append(row); return c; }));
  const off = Math.floor(soRand(700) * STYLES.length), cnt = hasAccess() ? STYLES.length : 3;
  $('id-styles').replaceChildren(...Array.from({ length: cnt }, (_, i) => { const [a, b] = STYLES[(off + i) % STYLES.length], c = el('div', 'panel card'); c.append(el('h3', '', t(a)), el('p', 'mute', t(b))); return c; }));
  $('id-when').replaceChildren(...WHEN.map(([a, b]) => { const li = el('li'); li.append(el('b', '', a), el('span', '', t(b))); return li; }));
  $('id-lock').hidden = hasAccess();
  $('id-title').textContent = hasAccess() ? t('10 сценаріїв для ніші') : t('3 сценарії для ніші');
  $('id-niches').replaceChildren(...NICHES.map((k) => { const v = t(k, soBase()), b = el('button', 'pill', v); b.type = 'button'; b.setAttribute('aria-pressed', String(soTopic() === v)); b.addEventListener('click', () => { soRoot = soBase(); $('so-topic').value = v; soFind(); }); return b; }));
  paintDeep();
}
const NICHES = ['{0} для початківців', '{0} з малим бюджетом', '{0} за вихідні'];
let soRoot = ''; // тема, від якої пішли вужчі ніші
const soBase = () => (soRoot && NICHES.some((k) => t(k, soRoot) === soTopic()) ? soRoot : soTopic());
// ---- Глибше: ніші, міні-тренди, пости, Reels, TikTok. Готує ШІ на сервері, під замком ----
const DEEP = [['scripts', '10 сценаріїв, написаних під нішу', '5 для Reels і 5 для TikTok: хук, кадри по секундах, фінал.'], ['styles', 'Стилі, підібрані під нішу', 'Світло, текст, ритм і чому це пасує твоїм глядачам.'], ['niches', 'Цікаві сусідні ніші', 'Хто це дивиться і чому.'], ['trends', 'Міні-тренди зараз', 'Що обговорюють у ніші просто зараз, із джерелами.'], ['posts', 'Готові пости', 'Тексти під твою нішу, які можна публікувати після перевірки.']];
let deepFor = '';
function paintDeep(data) {
  if (!data && deepFor && deepFor === (soFound || soTopic()) + LANG) return; // готовий результат лишається, доки тема та сама
  deepFor = data ? (soFound || soTopic()) + LANG : '';
  $('id-deep').replaceChildren(...DEEP.map(([k, name, text]) => { if (data) return data[k] && data[k].length ? textCard(name, data[k], k !== 'trends', k === 'trends' ? data : null) : null;
    const b = el('button', 'lock deep'); b.type = 'button'; const box = el('span', 'deep-in'); box.append(el('b', '', t(name)), el('small', '', t(text))); b.append(box); if (!online()) b.append(el('i', 'state', t('скоро'))); b.addEventListener('click', openDeep); return b; }).filter(Boolean));
  $('id-open').textContent = t('Відкрити все під «{0}»', soFound || soTopic()); $('id-open').hidden = !!data;
}
async function openDeep() {
  const note = $('id-note'), btn = $('id-open'); if (btn.disabled) return;
  if (!online()) { note.textContent = t('Ця частина запуститься разом з акаунтами. Код і підписка її відкриють.'); return; }
  if (!hasAccess()) { goPlans(); return; }
  if (!$('so-topic').value.trim()) { askTopic(); return; }
  if (!session) { note.textContent = t(XP_ERR.login); return; }
  const stop = waiting(note, btn, t('Шукаю ніші й міні-тренди. Це займе до двох хвилин.')), key = (soFound || soTopic()) + LANG;
  try { const r = await askAI('ideas', { lang: LANG, niche: soFound || soTopic() }); stop(true); if (key === (soFound || soTopic()) + LANG) paintDeep({ ...r, scripts: [...(r.reels || []).map((x) => 'Reels. ' + x), ...(r.tiktoks || []).map((x) => 'TikTok. ' + x)] }); }
  catch (e) { stop(); note.textContent = t(e.message === 'busy' || e.message === 'limit' || e.message === 'login' ? XP_ERR[e.message] : 'Не вдалося зробити матеріал. Спроба не зарахована.'); if (e.message === 'plan') goPlans(); }
}
$('id-open').addEventListener('click', openDeep);
function askTopic() { $('so-note').textContent = t('Спершу напиши нішу або тему.'); $('so-topic').focus(); }
// ---- 3 безкоштовні пошуки: на пристрій, а коли є сервер, ще й на акаунт і на мережу ----
const NICHE_FREE = 3, nicheKey = () => (online() && session ? 'kadro-niche-in' : 'kadro-niche');
const nicheUsed = () => { const [m, n] = (store.get(nicheKey()) || '').split(':'); return m === thisMonth() ? +n || 0 : 0; };
async function takeSearch() {
  if (hasAccess()) return { ok: true, left: null };
  const used = nicheUsed(); if (used >= NICHE_FREE) return { ok: false, why: 'used' };
  let r = { ok: true, left: NICHE_FREE - used - 1 };
  if (server()) { try { const s = await api('/rest/v1/rpc/take_free', { body: { p_kind: 'niche' } }); r = { ...s, left: s.left === null ? null : Math.min(s.left, r.left) }; } catch { /* сервер недоступний: діє лічильник пристрою */ } }
  if (r.ok) store.set(nicheKey(), `${thisMonth()}:${used + 1}`); return r;
}
function showWall(why) { $('so-found').hidden = true; soFound = ''; $('so-wall').hidden = false; $('wall-text').textContent = t(why === 'network' ? 'Безкоштовні спроби для цієї мережі вже використані з іншого акаунта. Далі потрібен код.' : 'Введи код доступу або зареєструйся, щоб шукати далі.'); $('wall-up').hidden = online() && !!session; soTab('ideas'); $('so-wall').scrollIntoView({ block: 'center', behavior: calm() ? 'instant' : 'smooth' }); }
$('wall-code').addEventListener('click', () => $('plan-code').click());
async function soFind(again) {
  const v = $('so-topic').value.trim(); if (!v) { askTopic(); return; } if (finding) return;
  let left; if (v !== soFound || again === true) { finding = true; $('so-go').disabled = true; $('so-go').classList.add('busy'); const r = await takeSearch(); finding = false; $('so-go').disabled = false; $('so-go').classList.remove('busy'); if (!r.ok) { $('so-note').textContent = ''; showWall(r.why); return; } left = r.left; soSeed++; }
  soFound = v; $('so-wall').hidden = true; $('cv-title').value = ''; $('so-note').textContent = t('Готово: ідеї для «{0}»', v) + (left === null || left === undefined ? '' : '. ' + t('Лишилося безкоштовних пошуків: {0}', left)); soTab('ideas'); paintSocial(); $('so-topic').blur();
  $('id-title').scrollIntoView({ block: 'start', behavior: calm() ? 'instant' : 'smooth' });
}
$('so-form').addEventListener('submit', (e) => { e.preventDefault(); soFind(); });
$('id-new').addEventListener('click', () => { $('so-topic').value = soFound; soFind(true); });
$('id-lock').addEventListener('click', goPlans);
$('so-topic').addEventListener('input', () => { $('so-note').textContent = ''; if (!$('so-cover').hidden) paintCover(); if (!$('so-plan').hidden) paintPlan(); });

// ---- Обкладинка ----
function wrap(g, text, max, size) { g.font = `800 ${size}px Manrope, sans-serif`; const out = []; let cur = ''; for (const w of text.split(/\s+/)) { const n = cur ? cur + ' ' + w : w; if (cur && g.measureText(n).width > max) { out.push(cur); cur = w; } else cur = n; } out.push(cur); return out; }
function drawCover(c, guides) {
  const kind = $('cv-size').value, [W, H] = SIZES[kind], style = $('cv-style').value, g = c.getContext('2d'); c.width = W; c.height = H;
  const u = Math.min(W, H) / 1080, light = style === 'white', ink = light ? '#111112' : '#f6f6f4', mute = light ? '#55565a' : '#b4b6ba';
  g.fillStyle = { black: '#07080a', white: '#ededeb', concrete: '#4b4b4a', film: '#0b0b0c' }[style]; g.fillRect(0, 0, W, H);
  if (coverPhoto) { const k = Math.max(W / coverPhoto.width, H / coverPhoto.height); g.drawImage(coverPhoto, (W - coverPhoto.width * k) / 2, (H - coverPhoto.height * k) / 2, coverPhoto.width * k, coverPhoto.height * k); g.fillStyle = light ? 'rgba(237,237,235,.5)' : 'rgba(7,8,10,.58)'; g.fillRect(0, 0, W, H); }
  else if (style === 'concrete') { let s = 7; for (let i = 0; i < 2600; i++) { s = (s * 16807) % 2147483647; const x = s % W; s = (s * 16807) % 2147483647; const y = s % H; g.fillStyle = i % 3 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.16)'; g.beginPath(); g.arc(x, y, (0.8 + (s % 40) / 12) * u, 0, 7); g.fill(); } }
  else { for (const [x, y, r, a] of [[0.12, 0.1, 0.8, 0.3], [0.95, 0.88, 0.7, 0.18]]) { const q = g.createRadialGradient(W * x, H * y, 0, W * x, H * y, Math.max(W, H) * r); q.addColorStop(0, light ? `rgba(17,17,18,${a})` : `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = q; g.fillRect(0, 0, W, H); } }
  // безпечна зона: текст не ховається під кнопками й обрізанням
  const box = { reel: [0.08, 0.2, 0.78, 0.46], post: [0.08, 0.14, 0.84, 0.66], thumb: [0.05, 0.12, 0.74, 0.7], banner: [0.5 - 773 / 2560, 0.5 - 211 / 1440, 1546 / 2560, 423 / 1440], avatar: [0.2, 0.24, 0.6, 0.52] }[kind].map((v, i) => v * (i % 2 ? H : W)), [bx, by, bw, bh] = box;
  if (style === 'film') { g.fillStyle = 'rgba(255,255,255,.8)'; const s = 34 * u; for (const y of [22 * u, H - 22 * u - s]) for (let x = 20 * u; x < W; x += s * 2) { g.beginPath(); g.roundRect(x, y, s, s, 8 * u); g.fill(); } }
  if (kind !== 'avatar' && style !== 'film') { g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 60 * u; g.shadowOffsetY = 24 * u; g.fillStyle = light ? 'rgba(255,255,255,.62)' : style === 'concrete' ? '#383838' : 'rgba(34,35,39,.72)'; g.beginPath(); g.roundRect(bx, by, bw, bh, 44 * u); g.fill(); g.restore();
    if (style !== 'concrete') { g.save(); g.beginPath(); g.roundRect(bx, by, bw, bh, 44 * u); g.clip(); const q = g.createLinearGradient(bx, by, bx + bw, by + bh); q.addColorStop(0, 'rgba(255,255,255,.34)'); q.addColorStop(0.42, 'rgba(255,255,255,.04)'); q.addColorStop(0.425, 'rgba(255,255,255,0)'); q.addColorStop(1, 'rgba(255,255,255,.1)'); g.fillStyle = q; g.fillRect(bx, by, bw, bh); g.restore(); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3 * u; g.beginPath(); g.roundRect(bx, by, bw, bh, 44 * u); g.stroke(); } }
  const pad = kind === 'avatar' ? 0 : 52 * u, title = $('cv-title').value.trim() || soTopic(), sub = $('cv-sub').value.trim(), subH = sub ? 70 * u : 0;
  let size = 260 * u, lines; for (; size > 24 * u; size -= 4 * u) { lines = wrap(g, title, bw - pad * 2, size); if (lines.length * size * 1.05 <= bh - pad * 2 - subH && lines.every((l) => g.measureText(l).width <= bw - pad * 2)) break; }
  g.textBaseline = 'alphabetic'; g.textAlign = kind === 'avatar' ? 'center' : 'left'; g.fillStyle = ink; const tx = kind === 'avatar' ? W / 2 : bx + pad, th = lines.length * size * 1.05; let y = by + (kind === 'avatar' || kind === 'banner' ? (bh - th - subH) / 2 : pad) + size * 0.84; for (const l of lines) { g.fillText(l, tx, y); y += size * 1.05; }
  if (sub) { let ss = 46 * u; do { g.font = `600 ${ss}px Manrope, sans-serif`; ss -= 2 * u; } while (g.measureText(sub).width > bw - pad * 2 && ss > 16 * u); g.fillStyle = mute; g.fillText(sub, tx, y - size * 0.84 + 58 * u); }
  g.textAlign = 'left'; if (!($('cv-clean').checked && hasAccess()) && kind !== 'avatar') { g.font = `700 ${30 * u}px Manrope, sans-serif`; g.fillStyle = mute; g.fillText('Kadro Studio', bx, by + bh + (kind === 'banner' ? 52 : 58) * u); }
  if (guides) { g.strokeStyle = light ? '#111112' : '#ffffff'; g.setLineDash([18 * u, 14 * u]); g.lineWidth = 3 * u; if (kind === 'reel') g.strokeRect(2, (H - W * 4 / 3) / 2, W - 4, W * 4 / 3); if (kind === 'banner') g.strokeRect(bx, by, bw, bh); if (kind === 'avatar') { g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 4, 0, 7); g.stroke(); } g.setLineDash([]); }
}
const GUIDE_TEXT = { reel: 'Пунктир: ця частина видна в сітці профілю Instagram.', post: 'Розмір поста 4:5.', thumb: 'Правий нижній кут вільний: там YouTube показує тривалість.', banner: 'Пунктир: ця частина видна на всіх пристроях.', avatar: 'Пунктир: аватар обрізається по колу.' };
function paintCover() { drawCover($('cv-canvas'), true); $('cv-guide').textContent = t(GUIDE_TEXT[$('cv-size').value]); }
for (const id of ['cv-title', 'cv-sub']) $(id).addEventListener('input', paintCover);
$('cv-size').addEventListener('change', paintCover);
$('cv-style').addEventListener('change', () => { if (PAID_STYLES.includes($('cv-style').value) && !hasAccess()) { $('cv-style').value = 'black'; goPlans(); } paintCover(); });
$('cv-clean').addEventListener('change', () => { if ($('cv-clean').checked && !hasAccess()) { $('cv-clean').checked = false; goPlans(); } paintCover(); });
$('cv-photo').addEventListener('change', () => { const f = $('cv-photo').files[0]; $('cv-photo').value = ''; if (!f) return; const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { coverPhoto = i; $('cv-nophoto').hidden = false; paintCover(); }; i.onerror = () => { $('cv-guide').textContent = t('Не вдалося відкрити фото.'); URL.revokeObjectURL(u); }; i.src = u; });
$('cv-nophoto').addEventListener('click', () => { coverPhoto = null; $('cv-nophoto').hidden = true; paintCover(); });
$('cv-get').addEventListener('click', async () => { await document.fonts.load('800 100px Manrope', 'Аa').catch(() => {}); const c = document.createElement('canvas'); drawCover(c, false); c.toBlob((b) => { if (b) saveBlob(b, `kadro-${$('cv-size').value}.png`); }, 'image/png'); });

// ---- Опис профілю: ліміти платформ ----
function paintBio() { const n = [...$('bi-text').value].length; $('bi-list').replaceChildren(...BIO.map(([name, max]) => { const r = el('div', 'hk-row'), bar = el('div', 'bar'), f = el('div'); f.style.width = Math.min(100, n / max * 100) + '%'; bar.append(f); r.append(el('span', n > max ? 'err' : '', name + (n > max ? ' · ' + t('забагато на {0}', n - max) : '')), el('b', 'mono', `${n}/${max}`), bar); return r; })); }
$('bi-text').addEventListener('input', paintBio);

// ---- План публікацій ----
const localDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function planRows() {
  const nets = [...document.querySelectorAll('#pl-nets input:checked')].map((x) => x.value), per = +$('pl-per').value, days = +$('pl-days').value === 30 && hasAccess() ? 30 : 7; if (!nets.length) return [];
  const rows = [], slots = Array.from({ length: per }, (_, k) => Math.floor(k * 7 / per)); let n = 0;
  for (let i = 0; i < days; i++) { if (!slots.includes(i % 7)) continue; const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i + 1); const x = idea(n); rows.push({ date: localDay(d), d, net: nets[n % nets.length], hook: x.hook, format: x.format, rhythm: t(RHYTHMS[x.rhythm][0]) }); n++; } return rows;
}
function paintPlan() { const rows = planRows(); $('pl-list').replaceChildren(...rows.map((r) => { const li = el('li', ''); const day = el('span', 'mono small', r.d.toLocaleDateString(LANG, { weekday: 'short', day: 'numeric', month: 'short' })), box = el('div'); box.append(el('b', '', r.hook), el('p', 'mute small', `${r.net} · ${r.format}`)); li.append(day, box); return li; })); $('pl-csv').disabled = $('pl-ics').disabled = !rows.length; }
for (const e of document.querySelectorAll('#so-plan input, #so-plan select')) e.addEventListener('change', () => { if ($('pl-days').value === '30' && !hasAccess()) { $('pl-days').value = '7'; goPlans(); } paintPlan(); });
$('pl-new').addEventListener('click', () => { soSeed++; paintPlan(); paintIdeas(); });
// клітинка, що починається з = + - @, у таблиці стала б формулою
const csvCell = (v) => '"' + (/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""') + '"';
$('pl-csv').addEventListener('click', () => saveBlob(new Blob(['\ufeffdate,platform,hook,format,rhythm\r\n' + planRows().map((r) => [r.date, r.net, r.hook, r.format, r.rhythm].map(csvCell).join(',')).join('\r\n')], { type: 'text/csv' }), 'kadro-plan.csv'));
const icsText = (s) => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
const icsFold = (l) => { const out = []; let cur = '', n = 0; for (const ch of l) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { out.push(cur); cur = ' '; n = 1; } cur += ch; n += b; } out.push(cur); return out.join('\r\n'); };
$('pl-ics').addEventListener('click', () => { const now = new Date().toISOString().replace(/[-:]|\.\d+/g, ''); const ev = planRows().map((r, i) => { const nx = new Date(r.d); nx.setDate(nx.getDate() + 1); return ['BEGIN:VEVENT', `UID:${r.date}-${i}-${soSeed}@kadro`, `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${r.date.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${localDay(nx).replace(/-/g, '')}`, icsFold('SUMMARY:' + icsText(`${r.net}: ${r.hook}`)), icsFold('DESCRIPTION:' + icsText(`${r.format}\n${t('Ритм')}: ${r.rhythm}`)), 'END:VEVENT'].join('\r\n'); }); saveBlob(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kadro Studio//Plan//EN', ...ev, 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar' }), 'kadro-plan.ics'); });
let noteLang = LANG; // рядки стану не лишаються попередньою мовою
function paintSocial() { if (noteLang !== LANG) { noteLang = LANG; $('so-note').textContent = ''; $('id-note').textContent = ''; if (!$('so-wall').hidden) $('wall-text').textContent = t('Введи код доступу або зареєструйся, щоб шукати далі.'); } if (hasAccess()) $('so-wall').hidden = true; paintIdeas(); paintBio(); paintPlan(); if (!$('so-cover').hidden && !$('v-social').hidden) paintCover(); }
paintSocial();
