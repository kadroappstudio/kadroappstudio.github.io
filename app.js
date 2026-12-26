// ---- Налаштування ----
// Код доступу перевіряється в браузері. Це зручність, а не захист: справжнє
// закриття платних функцій з'явиться разом із сервером і входом через акаунт.
const ACCESS_CODES = ['KADRO-START'];
const WHATSAPP_URL = ''; // наприклад 'https://wa.me/380XXXXXXXXX'
const MAX_SECONDS = 180;

const $ = (id) => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* приватний режим */ } },
};

// ---- Вхід ----
function openApp() { $('gate').hidden = true; $('app').hidden = false; route(); }
if (store.get('kadro-access') === '1') openApp(); else $('gate').hidden = false;
$('gate-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const ok = ACCESS_CODES.includes($('code').value.trim().toUpperCase());
  $('gate-err').hidden = ok;
  if (ok) { store.set('kadro-access', '1'); openApp(); }
});

// ---- Тема ----
function setTheme(read) {
  if (read) document.documentElement.dataset.theme = 'read';
  else delete document.documentElement.dataset.theme;
  $('theme').setAttribute('aria-pressed', String(read));
  document.querySelector('meta[name="theme-color"]').content = read ? '#e6e4de' : '#07080a';
  store.set('kadro-theme', read ? 'read' : 'dark');
}
setTheme(store.get('kadro-theme') === 'read');
$('theme').addEventListener('click', () => setTheme(document.documentElement.dataset.theme !== 'read'));

// ---- Навігація ----
const VIEWS = ['start', 'rozbir', 'guide', 'roadmap', 'order'];
function route() {
  const name = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'start';
  for (const v of VIEWS) $('v-' + v).hidden = v !== name;
  for (const a of document.querySelectorAll('#nav a')) {
    if (a.getAttribute('href') === '#' + name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);

// ---- Замовлення ----
if (WHATSAPP_URL) { $('wa').href = WHATSAPP_URL; $('wa').target = '_blank'; $('wa').rel = 'noopener'; $('wa-note').hidden = true; }

// ---- Встановлення ----
let installEvent = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; $('install').hidden = false; });
$('install').addEventListener('click', async () => { if (installEvent) { installEvent.prompt(); installEvent = null; $('install').hidden = true; } });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

// ---- Розбір відео ----
const fmt = (s) => s.toFixed(1).replace('.', ',');
let lastText = '';

function seek(video, t) {
  return new Promise((resolve, reject) => {
    const done = () => { video.removeEventListener('seeked', done); resolve(); };
    video.addEventListener('seeked', done);
    video.addEventListener('error', () => reject(new Error('seek')), { once: true });
    video.currentTime = t;
  });
}

// Порівнює сусідні кадри в малій роздільності; різкий стрибок = склейка.
async function findShots(video, onProgress) {
  const dur = Math.min(video.duration, MAX_SECONDS);
  const step = dur <= 60 ? 0.1 : 0.2;
  const W = 48, H = 48;
  const small = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const sctx = small.getContext('2d', { willReadFrequently: true });
  const ratio = video.videoHeight / video.videoWidth || 16 / 9;
  const thumb = Object.assign(document.createElement('canvas'), { width: 160, height: Math.round(160 * ratio) });
  const tctx = thumb.getContext('2d');
  const snap = () => { tctx.drawImage(video, 0, 0, thumb.width, thumb.height); return thumb.toDataURL('image/jpeg', 0.7); };

  const shots = [];
  let prev = null;
  for (let t = 0; t < dur; t += step) {
    await seek(video, t);
    sctx.drawImage(video, 0, 0, W, H);
    const px = sctx.getImageData(0, 0, W, H).data;
    let diff = 0;
    if (prev) { for (let i = 0; i < px.length; i += 4) diff += Math.abs(px[i] - prev[i]) + Math.abs(px[i + 1] - prev[i + 1]) + Math.abs(px[i + 2] - prev[i + 2]); diff /= W * H * 3 * 255; }
    const last = shots[shots.length - 1];
    if (!prev || (diff > 0.16 && t - last.start >= 0.3)) shots.push({ start: t, img: snap() });
    prev = px;
    onProgress(t / dur);
  }
  shots.forEach((s, i) => { s.len = (shots[i + 1] ? shots[i + 1].start : dur) - s.start; });
  return { shots, dur, cut: video.duration > MAX_SECONDS };
}

function render({ shots, dur, cut }) {
  const lens = shots.map((s) => s.len);
  const avg = dur / shots.length;
  const longest = shots.reduce((a, b) => (b.len > a.len ? b : a));
  const stat = (label, value) => `<div class="panel stat"><span class="label">${label}</span><b>${value}</b></div>`;
  $('stats').innerHTML = stat('Тривалість', fmt(dur) + ' с') + stat('Кадрів', shots.length) + stat('Перший кадр', fmt(lens[0]) + ' с') + stat('Середній кадр', fmt(avg) + ' с');
  $('strip').innerHTML = shots.map((s) => `<div style="flex:${Math.max(s.len, 0.05)} 1 0" title="${fmt(s.start)} с"></div>`).join('');

  const half = dur / 2;
  const a = shots.filter((s) => s.start < half).length, b = shots.length - a;
  const notes = [
    `Перший кадр триває ${fmt(lens[0])} с. Саме стільки часу є у хука, щоб зачепити.`,
    shots.length > 1 ? `У середньому склейка кожні ${fmt(avg)} с.` : 'Склейок не знайдено: відео зняте одним кадром або переходи дуже плавні.',
    `Найдовший кадр: ${fmt(longest.len)} с, починається на ${fmt(longest.start)} с.`,
  ];
  if (shots.length > 3) notes.push(b > a ? `У другій половині склейки частіші (${b} кадрів проти ${a}): темп зростає до кінця.` : a > b ? `У першій половині склейки частіші (${a} кадрів проти ${b}): темп сповільнюється до кінця.` : 'Темп рівний: у першій і другій половині однакова кількість кадрів.');
  if (cut) notes.push(`Розібрано лише перші ${MAX_SECONDS} с відео.`);
  $('notes').innerHTML = notes.map((n) => `<li>${n}</li>`).join('');

  $('shots').innerHTML = shots.map((s, i) => `<div class="shot"><img src="${s.img}" alt="Кадр ${i + 1}"><span>${fmt(s.start)} с · ${fmt(s.len)} с</span><span class="mute">Кадр ${i + 1}</span></div>`).join('');
  lastText = 'Розкадровка, ' + shots.length + ' кадрів, ' + fmt(dur) + ' с\n' + shots.map((s, i) => `${i + 1}. початок ${fmt(s.start)} с, тривалість ${fmt(s.len)} с`).join('\n');
  $('result').hidden = false;
}

$('file').addEventListener('change', async () => {
  const file = $('file').files[0];
  if (!file) return;
  const video = $('vid');
  $('an-err').hidden = true; $('result').hidden = true; $('empty').hidden = true;
  $('progress').hidden = false; $('bar-fill').style.width = '0';
  $('progress-text').textContent = 'Відкриваю відео';
  try {
    if (video.src) URL.revokeObjectURL(video.src);
    video.src = URL.createObjectURL(file);
    await new Promise((res, rej) => { video.onloadeddata = res; video.onerror = () => rej(new Error('format')); });
    video.hidden = false; $('slot-hint').hidden = true;
    const data = await findShots(video, (p) => { $('bar-fill').style.width = Math.round(p * 100) + '%'; $('progress-text').textContent = 'Переглянуто ' + Math.round(p * 100) + '%'; });
    video.currentTime = 0;
    render(data);
  } catch (err) {
    $('an-err').textContent = 'Не вдалося відкрити це відео. Спробуй файл у форматі MP4 або WebM.';
    $('an-err').hidden = false; $('empty').hidden = false;
  }
  $('progress').hidden = true;
});

$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(lastText); $('copy').textContent = 'Скопійовано'; }
  catch { $('copy').textContent = 'Не вдалося скопіювати'; }
  setTimeout(() => { $('copy').textContent = 'Скопіювати текстом'; }, 1800);
});
