// ---- Оцінка хука, біт, картка, бібліотека ритмів, виклик тижня. Усе рахується в браузері. ----
// Перші три ритми й ритм тижня відкриті всім, решта з кодом або підпискою.
const RHYTHMS = [
  ['Швидкий старт', [0.6, 0.7, 0.8, 1.2, 1.5, 1.2, 2]],
  ['Питання й відповідь', [1.4, 1.2, 0.8, 0.8, 2.2, 1.6]],
  ['До і після', [2, 0.4, 0.4, 0.4, 2.4, 1.4]],
  ['Наростання', [2, 1.6, 1.2, 0.9, 0.7, 0.5, 0.4, 2]],
  ['Удар і пауза', [0.5, 0.5, 2.2, 0.5, 0.5, 2.2, 0.5, 0.5, 2]],
  ['Сім за три', [0.4, 0.5, 0.3, 0.3, 0.8, 0.3, 0.4, 2.4, 1.8, 2.2]],
  ['Список із п’яти', [1.2, 1.5, 1.5, 1.5, 1.5, 1.5, 2]],
  ['Покроково', [0.9, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 1.1, 2]],
  ['Довгий кадр', [1, 6, 1.5]],
];
const FREE_RHYTHMS = 3;
const weekNo = () => { const d = new Date(), day = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5; return Math.floor((day + 3) / 7); }; // тиждень починається в понеділок
const rhythmOfWeek = () => weekNo() % RHYTHMS.length;
const rhythmOpen = (i) => i < FREE_RHYTHMS || i === rhythmOfWeek() || hasAccess();
const startsOf = (lens) => { let s = 0; return lens.map((l) => { const x = [+s.toFixed(3), l]; s += l; return x; }); };
const sumOf = (lens) => lens.reduce((a, b) => a + b, 0);
// відкриті ритми можна брати за референс у порівнянні
function extraRefs() { return RHYTHMS.map(([name, lens], i) => ({ id: 'r' + i, name: t(name), dur: sumOf(lens), shots: lens.length, first: lens[0], list: startsOf(lens), open: rhythmOpen(i) })).filter((r) => r.open); }
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
function stripOf(lens) { const s = el('div', 'strip'); s.append(...lens.map((l) => { const d = el('div'); d.style.flex = l + ' 1 0'; return d; })); return s; }
const rhythmCsv = (lens) => 'shot,start_s,length_s\n' + startsOf(lens).map(([a, b], i) => `${i + 1},${a.toFixed(2)},${b.toFixed(2)}`).join('\n');
const compareWith = (i) => { refKey = 'r' + i; location.hash = 'compare'; };

function rhythmCard(i, week) {
  const [name, lens] = RHYTHMS[i], open = rhythmOpen(i), card = el('div', 'panel card rh' + (open ? '' : ' shut'));
  card.append(el('h3', '', t(name)), stripOf(lens), el('p', 'mute small', `${t('{0} с', fmt(sumOf(lens)))} · ${t('Кадрів')}: ${lens.length}`));
  const row = el('div', 'row');
  if (open) {
    const a = el('button', week ? 'btn' : 'pill', t('Порівняти зі своїм')); a.type = 'button'; a.addEventListener('click', () => compareWith(i));
    const b = el('button', week ? 'btn ghost' : 'pill', t('Завантажити .csv')); b.type = 'button'; b.addEventListener('click', () => saveBlob(new Blob([rhythmCsv(lens)], { type: 'text/csv' }), `kadro-rhythm-${i + 1}.csv`));
    row.append(a, b);
  } else { const a = el('button', 'pill', t('Відкрити кодом або підпискою')); a.type = 'button'; a.addEventListener('click', () => { location.hash = 'plans'; }); row.append(a); }
  card.append(row); return card;
}
function paintRhythms() {
  const w = rhythmOfWeek(); $('rh-week').replaceChildren(rhythmCard(w, true));
  $('rh-list').replaceChildren(...RHYTHMS.map((_, i) => i).filter((i) => i !== w).map((i) => rhythmCard(i)));
}

// ---- Оцінка хука: лише монтаж перших трьох секунд ----
function hookScore(d) {
  const first = d.shots[0].len, cuts = d.shots.filter((s) => s.start > 0 && s.start <= 3).length, near = d.m.samples.filter((s) => s.t > 0 && s.t <= 3), move = near.length ? near.reduce((a, s) => a + s.d, 0) / near.length : 0;
  const a = Math.round(40 * Math.max(0, Math.min(1, (4 - first) / 3))), b = Math.round(30 * Math.min(1, cuts / 3)), c = Math.round(30 * Math.min(1, move / 0.06));
  return { total: a + b + c, first, cuts, parts: [[t('Перший кадр {0} с', fmt(first)), a, 40], [t('Склейок за перші 3 с: {0}', cuts), b, 30], [t('Рух і зміна картинки'), c, 30]] };
}
function paintHook() {
  const h = hookScore(lastData); $('hk-n').textContent = h.total;
  $('hk-parts').replaceChildren(...h.parts.map(([name, v, max]) => { const r = el('div', 'hk-row'), bar = el('div', 'bar'), f = el('div'); f.style.width = Math.max(2, v / max * 100) + '%'; bar.append(f); r.append(el('span', '', name), el('b', 'mono', `${v}/${max}`), bar); return r; }));
}

// ---- Біт ----
const BEAT_TOL = 0.08; let taps = [];
const beatHits = (d, bpm) => { const s = 60 / bpm; return d.shots.filter((x) => x.start > 0 && Math.abs(x.start - Math.round(x.start / s) * s) <= BEAT_TOL).length; };
// чим швидший темп, тим легше влучити випадково, тому рахуємо перевагу над випадковим збігом
function bestBpm(d) { const n = d.shots.length - 1; let best = 120, top = -9; for (let b = 70; b <= 170; b++) { const chance = Math.min(1, 2 * BEAT_TOL / (60 / b)), v = beatHits(d, b) / n - chance; if (v > top + 1e-9) { top = v; best = b; } } return best; }
function paintBeat() {
  const bpm = +$('bt-bpm').value, s = 60 / bpm, d = lastData, n = d.shots.length - 1, box = $('bt-line'), items = [];
  for (let x = 0; x < d.dur; x += s) { const i = el('i'); i.style.left = x / d.dur * 100 + '%'; items.push(i); }
  for (const x of d.shots.slice(1)) { const b = el('b', Math.abs(x.start - Math.round(x.start / s) * s) <= BEAT_TOL ? 'on' : ''); b.style.left = x.start / d.dur * 100 + '%'; items.push(b); }
  box.replaceChildren(...items); $('bt-text').textContent = t('{0} ударів за хвилину. У біт потрапляє склейок: {1} з {2}', bpm, beatHits(d, bpm), n);
}
$('bt-bpm').addEventListener('input', () => { if (lastData) paintBeat(); });
$('bt-auto').addEventListener('click', () => { if (lastData) { $('bt-bpm').value = bestBpm(lastData); paintBeat(); } });
$('bt-tap').addEventListener('click', () => { const n = performance.now(); if (taps.length && n - taps[taps.length - 1] > 2000) taps = []; taps.push(n); if (taps.length > 8) taps.shift(); if (taps.length >= 3 && lastData) { $('bt-bpm').value = Math.max(60, Math.min(180, Math.round(60000 / ((n - taps[0]) / (taps.length - 1))))); paintBeat(); } });
// кожна склейка переїжджає на найближчий удар, кадри не зникають
function fitToBeat(d, bpm) { const s = 60 / bpm, cuts = [0]; for (const x of d.shots.slice(1)) { let k = Math.round(x.start / s); const prev = Math.round(cuts[cuts.length - 1] / s); if (k <= prev) k = prev + 1; cuts.push(k * s); } const end = Math.max(d.dur, cuts[cuts.length - 1] + s); return cuts.map((c, i) => +((cuts[i + 1] ?? end) - c).toFixed(3)); }
$('bt-fit').addEventListener('click', () => { if (!lastData) return; if (!hasAccess()) { location.hash = 'plans'; return; } saveBlob(new Blob([rhythmCsv(fitToBeat(lastData, +$('bt-bpm').value))], { type: 'text/csv' }), `${lastName}-${$('bt-bpm').value}bpm.csv`); });

// ---- Картка «Мій ритм» 1080×1920 ----
async function cardBlob(clean) {
  await Promise.all(['700 100px Manrope', '500 40px "JetBrains Mono"'].map((f) => document.fonts.load(f, 'Аa1'))).catch(() => {});
  const d = lastData, W = 1080, H = 1920, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d'), h = hookScore(d), white = isWhite();
  const bg = white ? '#f3f3f2' : '#07080a', ink = white ? '#111112' : '#f4f4f2', mute = white ? '#55565a' : '#a9abb0', dim = white ? '#c6c6c5' : '#3a3b40';
  g.fillStyle = bg; g.fillRect(0, 0, W, H); const gl = g.createRadialGradient(180, 260, 0, 180, 260, 900); gl.addColorStop(0, white ? 'rgba(17,17,18,.16)' : 'rgba(255,255,255,.16)'); gl.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
  const text = (s, x, y, size, col, w = 700, f = 'Manrope') => { g.font = `${w} ${size}px ${f}, sans-serif`; while (g.measureText(s).width > W - x - 80 && size > 24) { size -= 2; g.font = `${w} ${size}px ${f}, sans-serif`; } g.fillStyle = col; g.fillText(s, x, y); };
  text(t('Мій ритм'), 80, 330, 120, ink); text(t('Кадрів') + ': ' + d.shots.length + ' · ' + t('{0} с', fmt(d.dur)), 80, 400, 44, mute, 500);
  let x = 80; const sw = W - 160; d.shots.forEach((s, i) => { const w = Math.max(3, s.len / d.dur * sw - 6); g.fillStyle = i ? dim : ink; g.beginPath(); g.roundRect(x, 480, w, 260, Math.min(16, w / 2)); g.fill(); x += s.len / d.dur * sw; });
  const mx = Math.max(...d.shots.map((s) => s.len)), bw = sw / d.shots.length; d.shots.forEach((s, i) => { const hh = Math.max(8, s.len / mx * 230), w = Math.max(2, Math.min(90, bw - 6)); g.fillStyle = i ? dim : ink; g.beginPath(); g.roundRect(80 + i * bw, 1030 - hh, w, hh, Math.min(10, w / 2)); g.fill(); });
  const rows = [[String(h.total), t('Оцінка хука')], [t('{0} с', fmt(d.shots[0].len)), t('Перший кадр')], [fmt((d.shots.length - 1) / d.dur * 10), t('Склейок на 10 секунд')]];
  rows.forEach(([v, n], i) => { const y = 1230 + i * 170; text(n, 80, y, 40, mute, 500); g.textAlign = 'right'; g.font = '700 110px Manrope, sans-serif'; g.fillStyle = ink; g.fillText(v, W - 80, y + 22); g.textAlign = 'left'; g.fillStyle = dim; g.fillRect(80, y + 62, sw, 2); });
  if (!clean) { const im = new Image(); im.src = 'icon.svg?v=2'; await im.decode().catch(() => {}); if (im.naturalWidth) g.drawImage(im, 80, 1700, 96, 96); text('Kadro Studio', 200, 1745, 50, ink); text(location.host, 200, 1792, 34, mute, 500); }
  return new Promise((r) => c.toBlob(r, 'image/png'));
}
$('cd-get').addEventListener('click', async () => {
  if (!lastData) return; const btn = $('cd-get'); btn.disabled = true;
  try { const blob = await cardBlob(hasAccess() && $('cd-clean').checked), file = new File([blob], 'kadro-rhythm.png', { type: 'image/png' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] }).catch((e) => { if (e.name !== 'AbortError') saveBlob(blob, file.name); }); else saveBlob(blob, file.name); } finally { btn.disabled = false; }
});
$('cd-clean').addEventListener('change', () => { if ($('cd-clean').checked && !hasAccess()) { $('cd-clean').checked = false; location.hash = 'plans'; } });

function onRender(fresh) { if (fresh) $('bt-bpm').value = lastData.shots.length > 2 ? bestBpm(lastData) : 120; $('bt-box').hidden = lastData.shots.length < 3; paintHook(); if (lastData.shots.length > 2) paintBeat(); }
// частка спільних склейок: склейка збіглася, якщо стоїть не далі ніж 0,25 с від референсу
function cutMatch(a, b) { const c = (l) => { let s = 0; return l.slice(0, -1).map((x) => (s += x)); }, A = c(a), B = c(b); if (!A.length || !B.length) return 0; const used = new Set(); let n = 0; for (const x of A) { let bi = -1, bd = 0.2501; B.forEach((y, i) => { const d = Math.abs(x - y); if (!used.has(i) && d < bd) { bd = d; bi = i; } }); if (bi >= 0) { used.add(bi); n++; } } return Math.round(2 * n / (A.length + B.length) * 100); }
paintRhythms();

// ---- Тарифи: місяць або рік, і скільки кредитів купити ----
const PACKS = [[100, 7], [250, 15], [500, 28]]; // кредити, долари
let yearly = true; // рік найвигідніший, тому показуємо його першим
function paintPlans() {
  for (const b of document.querySelectorAll('[data-period]')) b.setAttribute('aria-pressed', String((b.dataset.period === 'y') === yearly));
  for (const b of document.querySelectorAll('[data-price]')) { const m = +b.dataset.price, y = +b.dataset.year, box = b.closest('.plan'); b.textContent = '$' + (yearly ? y : m); box.querySelector('.per').textContent = t('на місяць'); box.querySelector('.year-note').textContent = yearly ? t('${0} одним платежем за рік, економія ${1}', y * 12, (m - y) * 12) : t('За рік дешевше: ${0} на місяць', y); }
  const [n, p] = PACKS[+$('cr-n').value], save = Math.round((1 - p / n / (PACKS[0][1] / PACKS[0][0])) * 100);
  $('cr-count').textContent = n; $('cr-price').textContent = '$' + p; $('cr-save').hidden = save < 1; $('cr-save').textContent = t('Дешевше на {0}%', save); $('cr-n').setAttribute('aria-valuetext', `${n} ${t('кредитів')}, $${p}`);
  $('cr-marks').replaceChildren(...PACKS.map(([c], i) => { const s = document.createElement('span'); s.textContent = c; s.className = i === +$('cr-n').value ? 'on' : ''; return s; }));
  $('cr-what').textContent = t('Вистачить на щось одне: картинок {0}, озвучок {1} або відео {2}.', Math.floor(n / 2), n, Math.floor(n / 15));
}
for (const b of document.querySelectorAll('[data-period]')) b.addEventListener('click', () => { yearly = b.dataset.period === 'y'; paintPlans(); });
$('cr-n').addEventListener('input', paintPlans);
paintPlans();
