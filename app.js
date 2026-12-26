// ---- Налаштування ----
// Тут лежать лише SHA-256 відбитки кодів доступу, самих кодів у репозиторії немає.
// Перевірка все одно відбувається в браузері: це зручність, а не захист платних функцій.
const ACCESS_HASHES = ['f0f29e8097494db8bb7a95697e4a9bc18116300748e7b0e96bd6d68ad4db7aae'];
const WHATSAPP_URL = ''; // наприклад 'https://wa.me/380XXXXXXXXX'
const MAX_SECONDS = 180;

const $ = (id) => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* приватний режим */ } },
};

// ---- Вхід ----
function openApp() { $('gate').hidden = true; $('app').hidden = false; route(); if (store.get('kadro-intro') !== '1') showIntro(); }
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
$('gate-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const ok = ACCESS_HASHES.includes(await sha256($('code').value.trim().toUpperCase()));
  $('gate-err').hidden = ok;
  if (ok) { store.set('kadro-access', '1'); openApp(); }
});

// ---- Тема ----
function setTheme(read) {
  if (read) document.documentElement.dataset.theme = 'read';
  else delete document.documentElement.dataset.theme;
  $('theme').textContent = read ? 'Увімкнути темну тему' : 'Увімкнути режим читання';
  document.querySelector('meta[name="theme-color"]').content = read ? '#e6e4de' : '#07080a';
  store.set('kadro-theme', read ? 'read' : 'dark');
}
setTheme(store.get('kadro-theme') === 'read');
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
document.querySelectorAll('.logo span').forEach((el, i) => el.style.setProperty('--i', i));
function showIntro() {
  const intro = $('intro');
  intro.hidden = false; intro.scrollTop = 0;
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('seen')), { root: intro, threshold: 0.5 });
  intro.querySelectorAll('.slide').forEach((sl, i) => { sl.classList.remove('seen'); if (i) io.observe(sl); });
}
function closeIntro() { $('intro').hidden = true; store.set('kadro-intro', '1'); }
$('intro-skip').addEventListener('click', closeIntro);
$('intro-done').addEventListener('click', closeIntro);
$('intro-again').addEventListener('click', () => { $('menu').close(); showIntro(); });

// ---- Профіль ----
let pendingPhoto = null;
function paintProfile() {
  const name = store.get('kadro-name') || '';
  const photo = store.get('kadro-photo');
  $('who-name').textContent = name || 'Гість';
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
  $('works').innerHTML = works.map((w) => `<div class="panel card work"><p class="label">${esc(w.date)}</p><h3>${esc(w.name)}</h3><p class="mute"><b>${w.shots}</b> кадрів · <b>${fmt(w.dur)}</b> с · перший кадр <b>${fmt(w.first)}</b> с · середній <b>${fmt(w.dur / w.shots)}</b> с</p></div>`).join('');
}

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
  $('strip').replaceChildren(...shots.map((s) => { const d = document.createElement('div'); d.style.flex = Math.max(s.len, 0.05) + ' 1 0'; d.title = fmt(s.start) + ' с'; return d; }));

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
  $('result').scrollIntoView({ block: 'start', behavior: 'smooth' });
}

$('file').addEventListener('change', async () => {
  const file = $('file').files[0];
  if (!file) return;
  const video = $('vid');
  $('an-err').hidden = true; $('result').hidden = true; $('empty').hidden = true;
  $('progress').hidden = false; $('bar-fill').style.width = '0';
  $('progress-text').textContent = 'Відкриваю відео';
  $('progress').scrollIntoView({ block: 'center', behavior: 'smooth' });
  try {
    video.hidden = false; $('slot-hint').hidden = true;
    await openVideo(video, file);
    const data = await findShots(video, (p) => { $('bar-fill').style.width = Math.round(p * 100) + '%'; $('progress-text').textContent = 'Переглянуто ' + Math.round(p * 100) + '%'; });
    video.currentTime = 0;
    render(data);
    const works = loadWorks();
    works.unshift({ name: file.name, date: new Date().toLocaleDateString('uk-UA'), shots: data.shots.length, dur: data.dur, first: data.shots[0].len });
    store.set('kadro-works', JSON.stringify(works.slice(0, 30)));
  } catch (err) {
    $('an-err').textContent = String(err.message).startsWith('timeout')
      ? 'Відео не відкрилося за 20 секунд. Спробуй ще раз або візьми коротший файл.'
      : 'Не вдалося відкрити це відео. Спробуй файл у форматі MP4 або MOV.';
    video.hidden = true; $('slot-hint').hidden = false;
    $('an-err').hidden = false; $('empty').hidden = false;
  }
  $('progress').hidden = true;
});

$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(lastText); $('copy').textContent = 'Скопійовано'; }
  catch { $('copy').textContent = 'Не вдалося скопіювати'; }
  setTimeout(() => { $('copy').textContent = 'Скопіювати текстом'; }, 1800);
});

// ---- Старт ----
paintProfile();
if (store.get('kadro-access') === '1') openApp(); else $('gate').hidden = false;
