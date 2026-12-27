// ---- Порівняння: свій референс файлом, відсоток, 3 безкоштовні поради і повний розбір від ШІ ----
let refFile = null; // референс із файлу: { id: 'file', name, dur, list, frames }
const upTo = (n, k) => [...new Set(Array.from({ length: Math.min(k, n) }, (_, i) => Math.round(i * (n - 1) / Math.max(1, Math.min(k, n) - 1))))];
// до 8 зменшених кадрів: перший кадр кожної вибраної сцени
async function grabFrames(video, starts, dur) {
  const H = 320, W = Math.round(H * (video.videoWidth / video.videoHeight || 9 / 16)), c = Object.assign(document.createElement('canvas'), { width: Math.min(W, 400), height: H }), g = c.getContext('2d'), out = [];
  for (const i of upTo(starts.length, 8)) { await seek(video, Math.min(dur - 0.05, starts[i] + 0.08)); g.drawImage(video, 0, 0, c.width, c.height); out.push({ i, data: c.toDataURL('image/jpeg', 0.72).split(',')[1] }); }
  return out;
}
// спільне для обох вікон: відкрити, знайти склейки, зняти кадри
async function readClip(f, p) {
  const video = $(p + '-vid'), err = $(p + '-err'), show = (v, text) => { $(p + '-fill').style.width = Math.round(v * 100) + '%'; $(p + '-text').textContent = text; };
  if (busy) { err.hidden = false; err.textContent = t('Зачекай, інше відео ще обробляється.'); return null; }
  busy = true; $('cmp-out').hidden = true; err.hidden = true; $(p + '-name').textContent = f.name; video.hidden = false; $(p + '-progress').hidden = false; show(0, t('Відкриваю відео')); $('v-compare').classList.add('working');
  try {
    await openVideo(video, f);
    const m = await measure(video, (v) => show(v, t('Переглянуто {0}%', Math.round(v * 100)))), cuts = cutsFrom(m, SENS[+$('sens').value - 1]), frames = await grabFrames(video, cuts, m.dur);
    video.currentTime = 0;
    return { name: f.name, dur: m.dur, starts: cuts, lens: cuts.map((s, n) => (cuts[n + 1] ?? m.dur) - s), cut: video.duration > MAX_SECONDS, frames };
  } catch (e) {
    video.hidden = true; err.hidden = false; err.textContent = String(e.message).startsWith('timeout') ? t('Відео не відкрилося за 20 секунд. Спробуй ще раз або візьми коротший файл.') : t('Не вдалося відкрити це відео. Спробуй файл у форматі MP4 або MOV.'); return null;
  } finally { $(p + '-progress').hidden = true; busy = false; $('v-compare').classList.remove('working'); }
}
function toResult() { if (!$('cmp-out').hidden) $('cmp-out').scrollIntoView({ block: 'start', behavior: calm() ? 'instant' : 'smooth' }); }
$('cmp-file').addEventListener('change', async () => { const f = $('cmp-file').files[0]; $('cmp-file').value = ''; if (!f) return; const r = await readClip(f, 'cmp'); if (!r) { if (!busy) { mine = null; renderCompare(); } return; } mine = r; fillRefs(); toResult(); });
$('ref-file').addEventListener('change', async () => { const f = $('ref-file').files[0]; $('ref-file').value = ''; if (!f) return; const r = await readClip(f, 'ref'); if (!r) { renderCompare(); return; } refFile = { id: 'file', name: r.name, dur: r.dur, list: r.starts.map((s, i) => [+s.toFixed(2), +r.lens[i].toFixed(2)]), frames: r.frames }; refKey = 'file'; fillRefs(); toResult(); });

// ---- безкоштовно: відсоток і три поради, рахуються в браузері ----
function cmpScore(a, b) {
  const near = (x, y) => Math.exp(-1.1 * Math.abs(Math.log((y + 0.1) / (x + 0.1)))), m = cutMatch(a.lens, b.lens) / 100;
  return Math.round(100 * (0.35 * near(a.first, b.first) + 0.25 * near(a.rate, b.rate) + 0.2 * near(a.longest, b.longest) + 0.1 * near(a.dur, b.dur) + 0.1 * (a.lens.length < 2 && b.lens.length < 2 ? 1 : m)));
}
function cmpTips(a, b) {
  const far = (x, y) => Math.abs(x - y) > Math.max(0.2, 0.15 * Math.max(x, y)), sec = (v) => fmt(v), change = [], add = [], good = [];
  const n = b.lens.indexOf(b.longest), at = b.lens.slice(0, n).reduce((s, x) => s + x, 0);
  if (far(a.first, b.first)) change.push(b.first > a.first ? t('Вкороти перший кадр на {0} с: у референсі він триває {1} с.', sec(b.first - a.first), sec(a.first)) : t('Перший кадр можна тримати довше: до {0} с, як у референсі.', sec(a.first))); else good.push(t('Перший кадр такої самої довжини, як у референсі.'));
  if (far(a.longest, b.longest) && b.longest > a.longest) { if (n) change.push(t('Вкороти кадр {0}: він триває {1} с, а найдовший у референсі {2} с.', n + 1, sec(b.longest), sec(a.longest))); } else good.push(t('Найдовший кадр не затягнутий.'));
  if (far(a.avg, b.avg)) change.push(b.avg > a.avg ? t('Пришвидш монтаж: кадр у середньому {0} с, у референсі {1} с.', sec(b.avg), sec(a.avg)) : t('Сповільни монтаж: кадр у середньому {0} с, у референсі {1} с.', sec(b.avg), sec(a.avg))); else good.push(t('Темп монтажу збігається.'));
  const need = Math.round(a.rate * b.dur / 10) - (b.lens.length - 1);
  if (need > 0) { add.push(t('Додай склейок: {0}. Тоді темп буде як у референсі.', need)); add.push(t('Постав першу з них на {0} с: там найдовша ділянка без змін.', sec(at + b.longest / 2))); } else add.push(t('Склейок достатньо, нових не треба.'));
  if (far(a.dur, b.dur)) add.push(b.dur > a.dur ? t('Ролик довший за референс на {0} с: перевір, чи все в ньому потрібне.', sec(b.dur - a.dur)) : t('Ролик коротший за референс на {0} с: є місце для ще одного кадру.', sec(a.dur - b.dur)));
  if (!change.length) change.push(t('Монтаж близький до референсу, великих змін не треба.'));
  if (!good.length) good.push(t('Збігів поки мало: почни з порад «Що змінити».'));
  return [['Що змінити', change], ['Що додати', add], ['Що вже добре', good]];
}
// кільце з відсотком
function ring(v) { const w = el('div', 'ring'), NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 120 120'); s.setAttribute('aria-hidden', 'true'); for (const c of ['bg', 'fg']) { const o = document.createElementNS(NS, 'circle'); for (const [k, x] of [['cx', 60], ['cy', 60], ['r', 52], ['pathLength', 100], ['class', c]]) o.setAttribute(k, x); s.append(o); } w.append(s, el('b', '', v + '%')); requestAnimationFrame(() => requestAnimationFrame(() => { s.lastChild.style.strokeDashoffset = 100 - v; })); return w; }
const CMP_AI = [['score', 'Оцінка для рекомендацій', 'Наскільки ролик готовий до рекомендацій, за п’ятьма пунктами.'], ['hook', 'Хук', 'Чи зупиняє перший кадр і що в ньому слабке.'], ['framing', 'Кадрування', 'План, світло й текст у кадрі поруч із референсом.'], ['editing', 'Монтаж', 'Де темп провисає і чому.'], ['animation', 'Анімації й переходи', 'Які рухи й переходи додати.'], ['structure', 'Структура відео', 'Роль кожної частини: хук, розвиток, результат, заклик.'], ['plan', 'План правок за секундами', 'Що вирізати, вкоротити й додати, по порядку.']];
let cmpDone = null; // { key, data } — готовий розбір саме для цієї пари
const pairKey = (w) => workKey(w) + '|' + mine.name + mine.dur + LANG;
function paintCompareMore(w, a, b) {
  const v = cmpScore(a, b), box = $('cmp-score'), side = el('div', 'pad0'); side.append(el('p', 'label', t('Схожість монтажу з референсом')), el('p', '', v >= 80 ? t('Ритм майже як у референсі.') : v >= 55 ? t('Напрям правильний, є що підтягнути.') : t('Ритм поки зовсім інший.')), el('p', 'mute small', t('Рахуємо за довжиною кадрів і склейками. Це не прогноз переглядів.'))); box.replaceChildren(ring(v), side);
  $('cmp-tips').replaceChildren(...cmpTips(a, b).map(([h, l]) => { const c = el('div', 'panel card'), u = el('ul', 'notes'); u.append(...l.map((x) => el('li', '', x))); c.append(el('h3', '', t(h)), u); return c; }));
  paintCmpAi(w);
}
function paintCmpAi(w) {
  const done = cmpDone && cmpDone.key === pairKey(w) ? cmpDone.data : null;
  $('cmp-go').hidden = !!done; $('cmp-privacy').hidden = !!done;
  $('cmp-ai').replaceChildren(...CMP_AI.map(([k, name, text]) => {
    if (!done) { const b = el('button', 'lock deep'), i = el('span', 'deep-in'); b.type = 'button'; i.append(el('b', '', t(name)), el('small', '', t(text))); b.append(i); if (!online()) b.append(el('i', 'state', t('скоро'))); b.addEventListener('click', runCompare); return b; }
    if (k !== 'score') return textCard(name, done[k], true);
    const c = el('div', 'panel pad cmp-total'), side = el('div', 'pad0'); side.append(el('p', 'label', t('Готовність до рекомендацій')));
    for (const [s, n] of [['hook', 'Хук'], ['framing', 'Кадрування'], ['editing', 'Монтаж'], ['animation', 'Анімації й переходи'], ['structure', 'Структура відео']]) { const l = el('div', 'cmp-line mine'), bar = el('div', 'bar'), f = el('div'); bar.append(f); l.append(el('span', '', t(n)), el('b', '', done.scores[s]), bar); requestAnimationFrame(() => { f.style.width = done.scores[s] + '%'; }); side.append(l); }
    side.append(el('p', 'mute small', t('Оцінка ШІ за кадрами й монтажем. Платформи вирішують самі, тому це не обіцянка переглядів.'))); c.append(ring(done.total), side); return c; }));
}
async function runCompare() {
  const note = $('cmp-note'), btn = $('cmp-go'), w = refWorks().find((x) => workKey(x) === refKey); if (btn.disabled || !w || !mine) return;
  if (!online()) { note.textContent = t('Ця частина запуститься разом з акаунтами. Код і підписка її відкриють.'); return; }
  if (!hasAccess()) { goPlans(); return; }
  if (!session) { note.textContent = t(XP_ERR.login); return; }
  const key = pairKey(w), cut = (l) => l.slice(0, 400).map(([s, x]) => [+s.toFixed(2), +x.toFixed(2)]), stop = waiting(note, btn, t('Порівнюю два ролики. Це займе до двох хвилин.'));
  try {
    const r = await askAI('compare', { lang: LANG, ref: { dur: +w.dur.toFixed(2), shots: cut(w.list), frames: w.frames || [] }, mine: { dur: +mine.dur.toFixed(2), shots: cut(mine.starts.map((s, i) => [s, mine.lens[i]])), frames: mine.frames } });
    cmpDone = { key, data: r }; stop(true); renderCompare(); $('cmp-ai').scrollIntoView({ block: 'start', behavior: calm() ? 'instant' : 'smooth' });
  } catch (e) { stop(); note.textContent = t(['busy', 'limit', 'login'].includes(e.message) ? XP_ERR[e.message] : 'Не вдалося зробити матеріал. Спроба не зарахована.'); if (e.message === 'plan') goPlans(); }
}
$('cmp-go').addEventListener('click', runCompare);
if (location.hash === '#compare') fillRefs();
