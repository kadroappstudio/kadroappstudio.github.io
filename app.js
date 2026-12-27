// ---- Налаштування ----
// Тут лежать лише SHA-256 відбитки кодів доступу, самих кодів у репозиторії немає.
// Перевірка все одно відбувається в браузері: це зручність, а не захист платних функцій.
const ACCESS_HASHES = ['f0f29e8097494db8bb7a95697e4a9bc18116300748e7b0e96bd6d68ad4db7aae'];
// Куди вести замовлення: посилання на чат (WhatsApp, Telegram). Порожнє — кнопки ведуть на сторінку «Замовити».
const ORDER_URL = '';
const FREE_RUNS = 1; // скільки розборів доступно без коду
const MAX_SECONDS = 180;

const $ = (id) => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* приватний режим */ } },
};

// ---- Мови ----
// Українська — мова розмітки; переклади лежать у i18n.js за українським текстом як ключем.
const LANGS = { en: ['EN', 'English'], uk: ['UA', 'Українська'], ru: ['RU', 'Русский'], cs: ['CZ', 'Čeština'], pl: ['PL', 'Polski'], de: ['DE', 'Deutsch'], es: ['ES', 'Español'], fr: ['FR', 'Français'] };
// сайт завжди зустрічає англійською; інша мова лишається, якщо людина сама її вибрала
let LANG = store.get('kadro-lang');
if (!LANGS[LANG]) LANG = 'en';
function t(key, ...args) {
  const text = (LANG !== 'uk' && window.KADRO_I18N[LANG] && window.KADRO_I18N[LANG][key]) || key;
  return text.replace(/\{(\d)\}/g, (_, i) => args[i]);
}
const ATTRS = ['aria-label', 'placeholder', 'title', 'alt'];
function translatePage() {
  document.documentElement.lang = LANG;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.parentElement.closest('script, [data-live], .langs')) continue;
    if (n.ukText === undefined) n.ukText = n.nodeValue;
    const key = n.ukText.trim();
    if (key) n.nodeValue = n.ukText.replace(key, t(key));
  }
  for (const el of document.querySelectorAll('[aria-label], [placeholder], [title], [alt]')) {
    el.ukAttrs = el.ukAttrs || {};
    for (const a of ATTRS) if (el.hasAttribute(a)) {
      if (el.ukAttrs[a] === undefined) el.ukAttrs[a] = el.getAttribute(a);
      el.setAttribute(a, t(el.ukAttrs[a]));
    }
  }
}
function setLang(lang) {
  LANG = lang; store.set('kadro-lang', lang);
  translatePage();
  for (const b of document.querySelectorAll('.langs button')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  for (const b of document.querySelectorAll('.lang-btn [data-live]')) b.textContent = LANGS[lang][0];
  setTheme(document.documentElement.dataset.theme === 'read');
  paintProfile(); renderWorks(); paintShot();
  if (lastData) render(lastData);
}
for (const box of document.querySelectorAll('.langs')) {
  box.replaceChildren(...Object.entries(LANGS).map(([code, [badge, name]]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.lang = code; b.title = name; b.setAttribute('aria-label', name);
    const i = document.createElement('i'); i.textContent = badge; const sp = document.createElement('span'); sp.textContent = name; b.append(i, sp); b.addEventListener('click', () => { setLang(code); $('langpop').close(); }); return b; }));
}
// одна кнопка мови відкриває невеликий список біля себе
for (const b of document.querySelectorAll('.lang-btn')) b.addEventListener('click', () => {
  const pop = $('langpop'), r = b.getBoundingClientRect(); pop.showModal();
  const w = pop.offsetWidth, h = pop.offsetHeight;
  pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
  pop.style.top = (r.bottom + 8 + h > innerHeight ? Math.max(8, r.top - h - 8) : r.bottom + 8) + 'px';
});
$('langpop').addEventListener('click', (e) => { if (e.target === $('langpop')) $('langpop').close(); });

// ---- Вхід ----
function openApp() { $('gate').hidden = true; $('app').hidden = false; route(); }
let pendingFile = null;
const hasAccess = () => store.get('kadro-access') === '1';
$('gate-back').addEventListener('click', () => { $('gate').hidden = true; pendingFile = null; });
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
$('gate-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const ok = ACCESS_HASHES.includes(await sha256($('code').value.trim().toUpperCase()));
  $('gate-err').hidden = ok;
  if (ok) { store.set('kadro-access', '1'); $('gate').hidden = true; const f = pendingFile; pendingFile = null; if (f) analyze(f); }
});

// ---- Тема ----
function setTheme(read) {
  if (read) document.documentElement.dataset.theme = 'read';
  else delete document.documentElement.dataset.theme;
  $('theme').textContent = read ? t('Увімкнути темну тему') : t('Увімкнути режим читання');
  document.querySelector('meta[name="theme-color"]').content = read ? '#e6e4de' : '#07080a';
  store.set('kadro-theme', read ? 'read' : 'dark');
}
$('theme').addEventListener('click', () => setTheme(document.documentElement.dataset.theme !== 'read'));

// ---- Навігація ----
const VIEWS = ['start', 'rozbir', 'works', 'guide', 'roadmap', 'profile', 'order'];
function route() {
  const name = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'start';
  for (const v of VIEWS) $('v-' + v).hidden = v !== name;
  for (const a of document.querySelectorAll('#nav a, #tabs a')) {
    if (a.getAttribute('href') === '#' + name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if ($('menu').open) $('menu').close();
  if (name === 'works') renderWorks();
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);

// ---- Меню ----
for (const id of ['menu-btn', 'tab-menu']) $(id).addEventListener('click', () => $('menu').showModal());
$('menu-close').addEventListener('click', () => $('menu').close());
$('menu').addEventListener('click', (e) => { if (e.target === $('menu')) $('menu').close(); });

// ---- Вступ ----
function showIntro() {
  const intro = $('intro');
  intro.hidden = false; intro.scrollTop = 0;
  intro.classList.remove('play'); void intro.offsetWidth; intro.classList.add('play');
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('seen')), { root: intro, threshold: 0.5 });
  intro.querySelectorAll('.slide').forEach((sl, i) => { sl.classList.remove('seen'); if (i) io.observe(sl); });
}
function closeIntro() { $('intro').hidden = true; store.set('kadro-intro', '1'); }
$('intro-skip').addEventListener('click', closeIntro);
$('intro-done').addEventListener('click', closeIntro);
$('intro-open').addEventListener('click', closeIntro);
// легкий нахил картки за вказівником або нахилом телефона
{ const card = document.querySelector('.ai'); const tilt = (x, y) => { card.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg'); card.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg'); };
  $('intro').addEventListener('pointermove', (e) => tilt(e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5));
  addEventListener('deviceorientation', (e) => { if (e.gamma !== null) tilt(Math.max(-1, Math.min(1, e.gamma / 45)) / 2, Math.max(-1, Math.min(1, (e.beta - 45) / 45)) / 2); }); }
$('intro-again').addEventListener('click', () => { $('menu').close(); showIntro(); });

// ---- Профіль ----
let pendingPhoto = null;
function paintProfile() {
  const name = store.get('kadro-name') || '';
  const photo = store.get('kadro-photo');
  $('who-name').textContent = name || t('Гість');
  $('pname').value = name;
  for (const k of ['top', 'menu', 'prof']) {
    $('ava-' + k).hidden = !photo; if (photo) $('ava-' + k).src = photo;
    $('ava-' + k + '-letter').hidden = !!photo;
    $('ava-' + k + '-letter').textContent = (name.trim()[0] || 'K').toUpperCase();
  }
}
$('pphoto').addEventListener('change', () => {
  const f = $('pphoto').files[0]; if (!f) return;
  const img = new Image();
  img.onload = () => {
    const c = Object.assign(document.createElement('canvas'), { width: 160, height: 160 });
    const m = Math.min(img.width, img.height);
    c.getContext('2d').drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, 160, 160);
    pendingPhoto = c.toDataURL('image/jpeg', 0.8);
    $('ava-prof').src = pendingPhoto; $('ava-prof').hidden = false; $('ava-prof-letter').hidden = true;
    URL.revokeObjectURL(img.src);
  };
  img.src = URL.createObjectURL(f);
});
$('psave').addEventListener('click', () => {
  store.set('kadro-name', $('pname').value.trim());
  if (pendingPhoto) store.set('kadro-photo', pendingPhoto);
  paintProfile(); $('psaved').hidden = false;
  setTimeout(() => { $('psaved').hidden = true; }, 2000);
});

// ---- Мої розбори ----
function loadWorks() { try { return JSON.parse(store.get('kadro-works')) || []; } catch { return []; } }
function esc(t) { return String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function renderWorks() {
  const works = loadWorks();
  $('works-empty').hidden = works.length > 0;
  $('works').innerHTML = works.map((w, n) => `<details class="panel card work"><summary><p class="label">${esc(w.date)}</p><h3>${esc(w.name)}</h3><p class="mute">${t('{0} кадрів · {1} с · перший кадр {2} с · середній {3} с', w.shots, fmt(w.dur), fmt(w.first), fmt(w.dur / w.shots))}</p></summary>${w.list ? `<ol class="wlist">${w.list.map(([a, b]) => `<li><span>${t('{0} с', fmt(a))}</span><span class="mute">${t('{0} с', fmt(b))}</span></li>`).join('')}</ol>` : ''}<div class="row">${w.list ? `<button type="button" class="pill" data-copy="${n}">${t('Скопіювати текстом')}</button>` : ''}<button type="button" class="pill" data-del="${n}">${t('Видалити')}</button></div></details>`).join('');
}
$('works').addEventListener('click', async (e) => {
  const del = e.target.closest('[data-del]'), cp = e.target.closest('[data-copy]'); const works = loadWorks();
  if (del) { works.splice(+del.dataset.del, 1); store.set('kadro-works', JSON.stringify(works)); renderWorks(); }
  if (cp) { const w = works[+cp.dataset.copy]; const text = t('Розкадровка, {0} кадрів, {1} с', w.shots, fmt(w.dur)) + '\n' + w.list.map(([a, b], i) => t('{0}. початок {1} с, тривалість {2} с', i + 1, fmt(a), fmt(b))).join('\n');
    try { await navigator.clipboard.writeText(text); cp.textContent = t('Скопійовано'); } catch { cp.textContent = t('Не вдалося скопіювати'); } }
});

// ---- Поява блоків під час гортання ----
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('io');
  const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); ro.unobserve(e.target); } }), { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach((el) => ro.observe(el));
}

// ---- Замовлення ----
const orderLink = (text) => ORDER_URL ? ORDER_URL + (text ? (ORDER_URL.includes('?') ? '&' : '?') + 'text=' + encodeURIComponent(text) : '') : '#order';
for (const a of document.querySelectorAll('[data-order]')) { a.href = orderLink(''); if (ORDER_URL) { a.target = '_blank'; a.rel = 'noopener'; } }
if (ORDER_URL) $('wa-note').hidden = true;

// ---- Встановлення ----
let installEvent = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; $('install').hidden = false; });
$('install').addEventListener('click', async () => { if (installEvent) { installEvent.prompt(); installEvent = null; $('install').hidden = true; } });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

// ---- Розбір відео ----
const fmt = (s) => s.toLocaleString(LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
let lastData = null;
let lastText = '', lastCsv = '', lastName = 'video';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Чекає на подію, але не довше за ms: Safari на iPhone інколи подію не надсилає.
function once(el, name, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => { el.removeEventListener(name, ok); reject(new Error('timeout:' + name)); }, ms);
    const ok = () => { clearTimeout(t); resolve(); };
    el.addEventListener(name, ok, { once: true });
  });
}
async function seek(video, t) {
  if (Math.abs(video.currentTime - t) < 0.001 && video.readyState >= 2) return;
  const done = once(video, 'seeked', 4000);
  video.currentTime = t;
  await done.catch(() => {}); // пропущена подія не зупиняє розбір
}
async function openVideo(video, file) {
  if (video.src) URL.revokeObjectURL(video.src);
  video.muted = true; video.playsInline = true; video.preload = 'auto';
  const meta = Promise.race([once(video, 'loadedmetadata', 20000), once(video, 'error', 20000).then(() => { throw new Error('format'); })]);
  video.src = URL.createObjectURL(file);
  video.load();
  await meta;
  // iPhone не декодує кадри, доки відео хоч раз не запустили.
  try { await video.play(); await wait(120); video.pause(); } catch { /* автозапуск заборонено: пробуємо без нього */ }
  if (!isFinite(video.duration) || !video.duration) throw new Error('duration');
}

// Шукає склейки: порівнює сусідні зменшені кадри за розподілом кольорів (гістограмою).
// Рух камери майже не змінює гістограму, а зміна сцени змінює сильно, тому швидкі панорами не сприймаються як склейки.
// Вимірювання зберігаються, щоб чутливість можна було змінити без повторного перегляду відео.
async function measure(video, onProgress) {
  const dur = Math.min(video.duration, MAX_SECONDS);
  const step = dur <= 60 ? 0.1 : 0.2;
  const W = 48, H = 48, BINS = 16;
  const small = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const sctx = small.getContext('2d', { willReadFrequently: true });
  const samples = [];
  let prevPx = null, prevHist = null, prev2Hist = null;
  for (let t = 0; t < dur; t += step) {
    await seek(video, t);
    sctx.drawImage(video, 0, 0, W, H);
    const px = sctx.getImageData(0, 0, W, H).data;
    const hist = new Float32Array(BINS * 3);
    for (let i = 0; i < px.length; i += 4) { hist[px[i] >> 4]++; hist[BINS + (px[i + 1] >> 4)]++; hist[2 * BINS + (px[i + 2] >> 4)]++; }
    let d = 0, hd = 0, hd2 = 0;
    if (prevPx) {
      for (let i = 0; i < px.length; i += 4) d += Math.abs(px[i] - prevPx[i]) + Math.abs(px[i + 1] - prevPx[i + 1]) + Math.abs(px[i + 2] - prevPx[i + 2]);
      d /= W * H * 3 * 255;
      for (let i = 0; i < hist.length; i++) hd += Math.abs(hist[i] - prevHist[i]);
      hd /= 2 * 3 * W * H;
      if (prev2Hist) { for (let i = 0; i < hist.length; i++) hd2 += Math.abs(hist[i] - prev2Hist[i]); hd2 /= 2 * 3 * W * H; }
    }
    samples.push({ t, d, hd, hd2 });
    prev2Hist = prevHist; prevPx = px; prevHist = hist;
    onProgress(0.92 * t / dur);
  }
  return { samples, dur, step };
}
// k < 1 робить пошук чутливішим (більше склейок), k > 1 суворішим
function cutsFrom({ samples, step }, k = 1) {
  const cuts = [0];
  for (const { t, d, hd, hd2 } of samples) {
    const sharp = hd > 0.29 * k || (d > 0.3 * k && hd > 0.2 * k); // hd2 ловить склейку, розмазану на сусідні кадри
    if ((sharp || hd2 > 0.5 * k) && t - cuts[cuts.length - 1] >= 0.35) cuts.push(sharp ? t : t - step);
  }
  return cuts;
}
const thumbCache = new Map();
async function buildShots(video, cuts, dur, onProgress = () => {}) {
  const ratio = video.videoHeight / video.videoWidth || 16 / 9;
  const thumb = Object.assign(document.createElement('canvas'), { width: 160, height: Math.round(160 * ratio) });
  const tctx = thumb.getContext('2d');
  const shots = [];
  for (let n = 0; n < cuts.length; n++) {
    const start = cuts[n], key = start.toFixed(2);
    if (!thumbCache.has(key)) { await seek(video, Math.min(dur - 0.05, start + 0.05)); tctx.drawImage(video, 0, 0, thumb.width, thumb.height); thumbCache.set(key, thumb.toDataURL('image/jpeg', 0.7)); }
    shots.push({ start, img: thumbCache.get(key) });
    onProgress(0.92 + 0.08 * (n + 1) / cuts.length);
  }
  shots.forEach((s, i) => { s.len = (shots[i + 1] ? shots[i + 1].start : dur) - s.start; });
  return shots;
}
const SENS = [1.35, 1.15, 1, 0.86, 0.72];
async function findShots(video, onProgress) {
  thumbCache.clear();
  const m = await measure(video, onProgress);
  const shots = await buildShots(video, cutsFrom(m, SENS[+$('sens').value - 1]), m.dur, onProgress);
  return { shots, dur: m.dur, cut: video.duration > MAX_SECONDS, m };
}

function render(data) {
  lastData = data;
  const { shots, dur, cut } = data;
  const lens = shots.map((s) => s.len);
  const avg = dur / shots.length;
  const longest = shots.reduce((a, b) => (b.len > a.len ? b : a));
  const stat = (label, value) => `<div class="panel stat"><span class="label">${label}</span><b>${value}</b></div>`;
  const sec = (v) => t('{0} с', fmt(v));
  $('stats').innerHTML = stat(t('Тривалість'), sec(dur)) + stat(t('Кадрів'), shots.length) + stat(t('Перший кадр'), sec(lens[0])) + stat(t('Середній кадр'), sec(avg));
  $('strip').replaceChildren(...shots.map((s, i) => { const d = document.createElement('button'); d.type = 'button'; d.style.flex = Math.max(s.len, 0.05) + ' 1 0'; d.title = sec(s.start); d.setAttribute('aria-label', t('Кадр {0}', i + 1)); d.addEventListener('click', () => selectShot(i, true)); return d; }));

  const half = dur / 2;
  const a = shots.filter((s) => s.start < half).length, b = shots.length - a;
  const notes = [
    t('Перший кадр триває {0} с. Саме стільки часу є у хука, щоб зачепити.', fmt(lens[0])),
    shots.length > 1 ? t('У середньому склейка кожні {0} с.', fmt(avg)) : t('Склейок не знайдено: відео зняте одним кадром або переходи дуже плавні.'),
    t('Найдовший кадр: {0} с, починається на {1} с.', fmt(longest.len), fmt(longest.start)),
  ];
  if (shots.length > 3) notes.push(b > a ? t('У другій половині склейки частіші ({0} кадрів проти {1}): темп зростає до кінця.', b, a) : a > b ? t('У першій половині склейки частіші ({0} кадрів проти {1}): темп сповільнюється до кінця.', a, b) : t('Темп рівний: у першій і другій половині однакова кількість кадрів.'));
  if (cut) notes.push(t('Розібрано лише перші {0} с відео.', MAX_SECONDS));
  $('notes').innerHTML = notes.map((n) => `<li>${n}</li>`).join('');

  $('shots').innerHTML = shots.map((s, i) => `<button type="button" class="shot" data-i="${i}"><img src="${s.img}" alt="${t('Кадр {0}', i + 1)}"><span>${sec(s.start)} · ${sec(s.len)}</span><span class="mute">${t('Кадр {0}', i + 1)}</span></button>`).join('');
  if (current >= 0 && current < shots.length) selectShot(current, false);
  lastText = t('Розкадровка, {0} кадрів, {1} с', shots.length, fmt(dur)) + '\n' + shots.map((s, i) => t('{0}. початок {1} с, тривалість {2} с', i + 1, fmt(s.start), fmt(s.len))).join('\n');
  const mx = Math.max(...lens);
  $('rhythm').replaceChildren(...shots.map((s, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.height = Math.max(6, Math.round(s.len / mx * 100)) + '%'; b.title = `${t('Кадр {0}', i + 1)}: ${sec(s.len)}`; b.setAttribute('aria-label', b.title); b.addEventListener('click', () => selectShot(i, true)); return b; }));
  $('order-script').href = orderLink(t('Привіт! Хочу сценарій за цим відео.') + '\n\n' + lastText);
  lastCsv = 'shot,start_s,length_s\n' + shots.map((s, i) => `${i + 1},${s.start.toFixed(2)},${s.len.toFixed(2)}`).join('\n');
  $('result').hidden = false;
}

async function analyze(file) {
  if (!file || busy) return;
  if (!hasAccess() && (+store.get('kadro-free') || 0) >= FREE_RUNS) { pendingFile = file; $('gate-err').hidden = true; $('gate').hidden = false; $('code').focus(); return; }
  busy = true; lastName = file.name.replace(/\.[^.]+$/, '') || 'video';
  const video = $('vid');
  $('an-err').hidden = true; $('result').hidden = true; $('empty').hidden = true;
  $('progress').hidden = false; $('bar-fill').style.width = '0';
  $('progress-text').textContent = t('Відкриваю відео');
  $('progress').scrollIntoView({ block: 'center', behavior: 'smooth' });
  try {
    video.hidden = false; $('slot-hint').hidden = true; current = -1; $('shotpanel').hidden = true;
    await openVideo(video, file);
    spv.src = video.src; spv.load();
    const data = await findShots(video, (p) => { $('bar-fill').style.width = Math.round(p * 100) + '%'; $('progress-text').textContent = t('Переглянуто {0}%', Math.round(p * 100)); });
    video.currentTime = 0;
    render(data);
    $('result').scrollIntoView({ block: 'start', behavior: 'smooth' });
    if (!hasAccess()) store.set('kadro-free', String((+store.get('kadro-free') || 0) + 1));
    const works = loadWorks();
    works.unshift({ name: file.name, date: new Date().toISOString().slice(0, 10), shots: data.shots.length, dur: data.dur, first: data.shots[0].len, list: data.shots.map((x) => [+x.start.toFixed(2), +x.len.toFixed(2)]) });
    store.set('kadro-works', JSON.stringify(works.slice(0, 30)));
  } catch (err) {
    $('an-err').textContent = String(err.message).startsWith('timeout')
      ? t('Відео не відкрилося за 20 секунд. Спробуй ще раз або візьми коротший файл.')
      : t('Не вдалося відкрити це відео. Спробуй файл у форматі MP4 або MOV.');
    video.hidden = true; $('slot-hint').hidden = false;
    $('an-err').hidden = false; $('empty').hidden = false;
  }
  $('progress').hidden = true; busy = false;
}
let busy = false;
$('file').addEventListener('change', () => { const f = $('file').files[0]; $('file').value = ''; if (f) { $('file-name').textContent = f.name; analyze(f); } }); // очищення дає змогу вибрати той самий файл ще раз
// перетягування файла на сторінку розбору
{ const zone = $('v-rozbir');
  zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('drag'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
  zone.addEventListener('drop', (e) => { e.preventDefault(); zone.classList.remove('drag'); const f = [...e.dataTransfer.files].find((x) => x.type.startsWith('video/')); if (f) analyze(f); }); }
// чутливість: перерахунок без повторного перегляду відео
$('sens').addEventListener('change', async () => {
  if (!lastData || busy) return; busy = true;
  const video = $('vid'); current = -1; $('shotpanel').hidden = true;
  const shots = await buildShots(video, cutsFrom(lastData.m, SENS[+$('sens').value - 1]), lastData.dur);
  video.currentTime = 0; render({ ...lastData, shots }); busy = false;
});
// розкадровка однією картинкою з логотипом, щоб нею було зручно ділитися
$('dl-img').addEventListener('click', async () => {
  if (!lastData) return;
  const { shots, dur } = lastData, W = 1080, P = 56, COLS = 4, GAP = 18;
  const tw = (W - 2 * P - (COLS - 1) * GAP) / COLS, imgs = await Promise.all(shots.map((s) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = s.img; })));
  const th = tw * (imgs[0].height / imgs[0].width), rows = Math.ceil(shots.length / COLS), top = 330;
  const c = Object.assign(document.createElement('canvas'), { width: W, height: Math.round(top + rows * (th + 64 + GAP) + 110) }), g = c.getContext('2d');
  g.fillStyle = '#07080a'; g.fillRect(0, 0, c.width, c.height); g.textBaseline = 'alphabetic';
  g.fillStyle = '#f4f4f2'; g.font = '700 64px Manrope, sans-serif'; g.fillText('Kadro Studio', P, 104);
  g.fillStyle = '#a9abb0'; g.font = '500 30px Manrope, sans-serif'; g.fillText(`${lastName} · ${t('{0} с', fmt(dur))} · ${t('Кадрів')}: ${shots.length}`.slice(0, 60), P, 152);
  let x = P; const sw = W - 2 * P; // стрічка кадрів
  shots.forEach((s, i) => { const w = Math.max(4, s.len / dur * sw - 4); g.fillStyle = i ? '#3a3b40' : '#bdbab4'; g.beginPath(); g.roundRect(x, 196, w, 70, 8); g.fill(); x += w + 4; });
  imgs.forEach((im, i) => { const cx = P + (i % COLS) * (tw + GAP), cy = top + Math.floor(i / COLS) * (th + 64 + GAP);
    g.save(); g.beginPath(); g.roundRect(cx, cy, tw, th, 14); g.clip(); g.drawImage(im, cx, cy, tw, th); g.restore();
    g.fillStyle = '#f4f4f2'; g.font = '500 24px "JetBrains Mono", monospace'; g.fillText(`${String(i + 1).padStart(2, '0')}  ${t('{0} с', fmt(shots[i].start))}`, cx, cy + th + 32);
    g.fillStyle = '#a9abb0'; g.fillText(t('{0} с', fmt(shots[i].len)), cx, cy + th + 60); });
  g.fillStyle = '#a9abb0'; g.font = '500 26px Manrope, sans-serif'; g.fillText('kadroappstudio.github.io', P, c.height - 44);
  c.toBlob((blob) => { if (blob) saveBlob(blob, `${lastName}-storyboard.png`); }, 'image/png');
});
function saveText(text, name, type) { saveBlob(new Blob([text], { type }), name); }
$('dl-txt').addEventListener('click', () => saveText(lastText, `${lastName}-storyboard.txt`, 'text/plain'));
$('dl-csv').addEventListener('click', () => saveText(lastCsv, `${lastName}-storyboard.csv`, 'text/csv'));
// клавіші: стрілки перемикають кадри, пробіл ставить на паузу
addEventListener('keydown', (e) => {
  if ($('shotpanel').hidden || $('v-rozbir').hidden || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === 'ArrowRight') $('sp-next').click(); else if (e.key === 'ArrowLeft') $('sp-prev').click(); else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); $('sp-play').click(); }
});

// ---- Відкритий кадр: програвання по колу, стоп-кадр, фрагмент ----
let current = -1, recording = false;
const spv = $('sp-video');
function paintShot() {
  $('sp-play').textContent = spv.paused ? t('Грати') : t('Пауза');
  $('sp-sound').textContent = spv.muted ? t('Увімкнути звук') : t('Вимкнути звук');
}
function selectShot(i, jump) {
  if (!lastData || recording) return;
  const s = lastData.shots[i]; current = i;
  const sec = (v) => t('{0} с', fmt(v));
  $('shotpanel').hidden = false;
  $('sp-title').textContent = t('Кадр {0}', i + 1);
  $('sp-time').textContent = `${sec(s.start)} → ${sec(s.start + s.len)} · ${sec(s.len)}`;
  $('sp-note').textContent = '';
  [...$('strip').children].forEach((b, k) => b.classList.toggle('sel', k === i));
  document.querySelectorAll('#shots .shot').forEach((b, k) => b.classList.toggle('sel', k === i));
  if (jump) { spv.currentTime = s.start + 0.01; spv.play().catch(() => {}); $('shotpanel').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  paintShot();
}
spv.addEventListener('timeupdate', () => { if (current < 0 || recording || !lastData) return; const s = lastData.shots[current]; if (spv.currentTime >= s.start + s.len - 0.04 || spv.currentTime < s.start - 0.2) spv.currentTime = s.start + 0.01; });
spv.addEventListener('play', paintShot); spv.addEventListener('pause', paintShot);
$('shots').addEventListener('click', (e) => { const b = e.target.closest('.shot'); if (b) selectShot(+b.dataset.i, true); });
$('sp-prev').addEventListener('click', () => { if (lastData) selectShot((current - 1 + lastData.shots.length) % lastData.shots.length, true); });
$('sp-next').addEventListener('click', () => { if (lastData) selectShot((current + 1) % lastData.shots.length, true); });
$('sp-play').addEventListener('click', () => { if (spv.paused) spv.play().catch(() => {}); else spv.pause(); });
$('sp-sound').addEventListener('click', () => { spv.muted = !spv.muted; paintShot(); });
function saveBlob(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
function frameCanvas() { const sc = Math.min(1, 720 / spv.videoWidth); const c = Object.assign(document.createElement('canvas'), { width: Math.round(spv.videoWidth * sc / 2) * 2, height: Math.round(spv.videoHeight * sc / 2) * 2 }); return c; }
$('sp-still').addEventListener('click', () => {
  if (current < 0 || !spv.videoWidth) return;
  const c = frameCanvas(); c.getContext('2d').drawImage(spv, 0, 0, c.width, c.height);
  c.toBlob((blob) => { if (blob) { saveBlob(blob, `kadro-shot-${current + 1}.jpg`); $('sp-note').textContent = t('Стоп-кадр збережено.'); } }, 'image/jpeg', 0.92);
});
$('sp-clip').addEventListener('click', async () => {
  if (current < 0 || recording || !spv.videoWidth) return;
  const type = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
  const c = frameCanvas();
  if (!type || !c.captureStream) { $('sp-note').textContent = t('Цей браузер не вміє зберігати фрагмент. Спробуй Chrome на комп\'ютері.'); return; }
  const s = lastData.shots[current], ctx = c.getContext('2d'), chunks = [];
  const rec = new MediaRecorder(c.captureStream(30), { mimeType: type, videoBitsPerSecond: 6e6 });
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const done = new Promise((res) => { rec.onstop = res; });
  recording = true; spv.pause(); spv.currentTime = s.start + 0.01;
  await new Promise((res) => spv.addEventListener('seeked', res, { once: true }));
  rec.start(); await spv.play().catch(() => {});
  await new Promise((res) => { const tick = () => { ctx.drawImage(spv, 0, 0, c.width, c.height);
    const p = (spv.currentTime - s.start) / s.len; $('sp-note').textContent = t('Записую фрагмент: {0}%', Math.max(0, Math.min(100, Math.round(p * 100))));
    if (p >= 1 || spv.ended || spv.paused) res(); else requestAnimationFrame(tick); }; tick(); });
  spv.pause(); rec.stop(); await done; recording = false;
  saveBlob(new Blob(chunks, { type }), `kadro-shot-${current + 1}.${type.includes('mp4') ? 'mp4' : 'webm'}`);
  $('sp-note').textContent = t('Фрагмент збережено без звуку.');
});
document.querySelectorAll('.lock').forEach((b) => b.addEventListener('click', () => { $('lock-note').hidden = false; $('lock-note').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }));

$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(lastText); $('copy').textContent = t('Скопійовано'); }
  catch { $('copy').textContent = t('Не вдалося скопіювати'); }
  setTimeout(() => { $('copy').textContent = t('Скопіювати текстом'); }, 1800);
});

// ---- Старт ----
setTheme(store.get('kadro-theme') === 'read');
setLang(LANG);
openApp(); // студія відкрита всім: перший розбір безкоштовний, далі потрібен код
if (store.get('kadro-intro') !== '1') showIntro();
