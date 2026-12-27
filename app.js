// ---- Налаштування ----
// Тут лежать лише SHA-256 відбитки кодів доступу, самих кодів у репозиторії немає.
// Перевірка все одно відбувається в браузері: це зручність, а не захист платних функцій.
const ACCESS_HASHES = [
  "f0f29e8097494db8bb7a95697e4a9bc18116300748e7b0e96bd6d68ad4db7aae",
  "6f88455bb546bf7b5f9e325093aa3223fa9d78eac2155d29fa2c635235373f29",
  "6dd2e63d290fc1ab041b1fd0f7835f796f07a6875c03f36710ce940198581660",
  "fc3fae922756af6fe8a686ca0bb8cc61110faeb72de10e233ce3e84ccd46c24a",
  "33133584dc9103e7dade60c8513d3abb433f84569dcb1a43fa96d2a20161b41e",
  "c9440bb3eaa77411be701c13605a2e601365f6b4e09428c761253d555f8d75f4",
  "b27879806c2aeb2ac58c5ec39ce77a1a1921d336a24d513b1b8ddefa2afe4052",
  "84597826a15c71ed7a1c1a466fa5ef5552e7edf9189b050cc901504d15965561",
  "4f1fc609c5e93d21590b3bc95a87c6b24dd0ad7626317b2b78b64690acc1c85c",
  "ee5f9632ea79e6faf38c984d646eb5a729fb5befe114beb45497414cbcc8d1f7",
  "d69ccf7833455c9aadd0743a9071f6c91dec72d1d9df76cb7b156f4a711a985d",
  "4895004d617a4a04bb101fbf13d9dd0f9a0a0ca22a2d6e02013fde23fd72cf6c",
  "c71774379180204b04d14df78c4816a5f788d5de81d5058af3442d739b7c8ece",
  "b220ebd156f876c5367cdcbb00c5766cd445a97b23dc471af34771213b87172b",
  "b0ede6c373e71cc961648ce28f326d9d65ae4f691bd8fb86ebacf222425c7c0e",
  "436ba70f927f17e15959d80e7d24fa900b5f2ee089a6ad1ffd292df657a8c9a2",
  "7aa7d7825348dc42dfa49a66e7e3c8571ad6b8a0713aa40a7560751401d8f145",
  "3c935963be2528b461cc524b6cd7a8027c52bd6f1fa9ef7cbb2b1a76c8db56ee",
  "defe64e115716eb0e54bf5c6c233d63178433202b2ad6dd27ab5b6bfef929b48",
  "130ca4f80f3b81d7bbbcba4e65f26ee7f8476099957ee00a140bcaa78b8c8936",
  "696e20f6b563592d0713cbef54a81997cd75a0ad0a51519b747dcf6f383d2d16",
  "9ccbe5ad4be037c2cdd5bd699d2839d540b150e9c7966c5056b7e7e7e2c1a3d1",
  "11e1e1582041ec8af666af465d53d84b8dc8f48d9c5584213d3a6d71a613f07b",
  "fe6dc928e4abf82ca32fc9a0bf028e0a5d50749169ce4a316f99813ed7d15bbf",
  "6075b4489c39fd83841cfcb94623742844b2b8cda2037423970fcce37fcdca6a",
  "f7d5479bb6c93e53caa6ac63db3a6057926e6ab0e65e3819267aeea7c0c94a62",
  "ffe68592b5e34076acee8ef1933d2408322e353d8a9955dfb7bb563392e68aa8",
  "bccf4329da03c1488cedeaa90d21e1bee755ed51fb3b040021b305916b09c03e",
  "f895444093a18422175507dce2ba6332da3b362e570d55fcd03fadf6b22abc47",
  "21ddc9f4f8a77d77e260a8f5d46e1172617d691697582f8e68acbae23e1c139a",
  "e084fc63b6f67bb723e51a4c175eb2df76c021282ff0ae07935a6a1860c25bdb",
  "c0cc8ff0833282c7b26c9132e50000786982c0ccdc35bd5983d16fce8a1f1b42",
  "772883bb7b0f9c731cdd565e7c8f823d2b1128be2a3f521c9557051696e40dcc",
  "78c9628414e8c4028087375c04ba010e41529f721687953528ea916c9245dcca",
  "40e1e20caafaf915f4effa25a6586f0ced255d4d2fe4649789dddb89888438a1",
  "ed9878c11df11f13b6101379f86d9a5a1cea6dda267dd160cd4ec454e11e3185",
  "db18d1e5867a915fd168d351d7ab06fe229aab67879fae1e3b64eccd74d74c6c",
  "2d991e72f00f2cab3079e1815b33055851c095ad17eb4a0373ca7d501ce471a5",
  "1433672ba8590bdbe791832079eaf02a54c2d2380c757bcd4491ea0b40188f12",
  "5d7e4ab657c36963616392ef554e3dce9c14fce5425b463a94125cf1f8a06396",
  "578816b0c80578a63f21cdc80b991c6afe659cbcafb60140b5a2b90b3a5ed749",
  "fc57ba809e0d7bba1eb62b58cffe7ec9fa19434e664222569247a5d2f9a79a7a",
  "e3ca24b4da8b0bd974b3518b7737f10c388f05a97a8e678966ec9c31f48f89d9",
  "3ff4493b65db889d10282724799d43891fa6dd35a7022f608552d511df508073",
  "49eab3304b9e7f28a60d63423bf2a7dd030c5dfc373e021f25ac5968816319e6",
  "0ef423c1659a0adda3acb3b35157816c024c1eee9a082db79d8bb73471e0b3ca",
  "e5a71c9a3b1e1671fa5da4125a7b036e2dc44e8761eb38f7f10e1fc7aaacb1b0",
  "5755c2605816034f1198e6581988ef3ed4dc9b1d67fa004162011d821ecd5fc0",
  "ad7b31404349e2d38d6f4ec4d5c7eeb7c9a041c4f2acfdd8231ad340f7a00a9b",
  "b96fb0a04f6e5bb49e2729f8717954a059374e3a602265a6be555340e062c376",
  "2ccf26cfdc0ff7a91fb6f7dd03dda8e8a656855d5e493cb2b103e343768b4c65"
];
// Куди вести замовлення: посилання на чат (WhatsApp, Telegram). Порожнє — кнопки ведуть на сторінку «Замовити».
const ORDER_URL = '';
// Ключ форми замовлень (Web3Forms). Він публічний за задумом: заявки з форми приходять на пошту власника ключа.
const FORM_KEY = '';
const FREE_RUNS = 3; // скільки розборів на місяць доступно без коду
const MAX_SECONDS = 180;

const $ = (id) => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* приватний режим */ } },
};

// ---- Мови ----
// Українська — мова розмітки; переклади лежать у i18n.js за українським текстом як ключем.
const LANGS = { en: ['EN', 'English'], uk: ['UA', 'Українська'], ru: ['RU', 'Русский'], cs: ['CZ', 'Čeština'], pl: ['PL', 'Polski'], de: ['DE', 'Deutsch'], es: ['ES', 'Español'], fr: ['FR', 'Français'] };
// Кожен новий захід починається англійською з інтро й головної. Вибрана мова діє до закриття вкладки.
const visit = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch { /* приватний режим */ } } };
let LANG = visit.get('kadro-lang');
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
  LANG = lang; visit.set('kadro-lang', lang);
  translatePage();
  for (const b of document.querySelectorAll('.langs button')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  for (const b of document.querySelectorAll('.lang-btn [data-live]')) b.textContent = LANGS[lang][0];
  setTheme(isWhite());
  paintProfile(); renderWorks(); paintShot();
  if (!FORM_KEY) $('of-note').textContent = t('Форма ще підключається. Зовсім скоро заявки надходитимуть нам на пошту.');
  if (lastData) render(lastData);
  fillRefs(); paintFree();
  if (typeof onLang === 'function') onLang();
  if (typeof paintRhythms === 'function') paintRhythms();
  if (typeof paintSocial === 'function') paintSocial();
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
const hasAccess = () => !!window.fullAccess || store.get('kadro-access') === '1';
$('plan-code').addEventListener('click', () => { pendingFile = null; $('gate-err').hidden = true; $('gate').hidden = false; $('code').focus(); });
$('gate-back').addEventListener('click', () => { $('gate').hidden = true; pendingFile = null; });
async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
$('gate-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const srv = online(), res = srv ? await redeem($('code').value) : '';
  const ok = srv ? res === 'ok' : ACCESS_HASHES.includes(await sha256($('code').value.trim().toUpperCase()));
  $('gate-err').textContent = t(CODE_TEXT[srv && !ok ? res : 'wrong'] || CODE_TEXT.wrong);
  $('gate-err').hidden = ok;
  if (ok) { if (!srv) store.set('kadro-access', '1'); paintProfile(); $('gate').hidden = true; paintFree(); if (typeof paintRhythms === 'function') paintRhythms(); const f = pendingFile; pendingFile = null; if (f) analyze(f); }
});

// ---- Тема ----
const isWhite = () => document.documentElement.dataset.theme === 'white';
function setTheme(white) {
  if (white) document.documentElement.dataset.theme = 'white';
  else delete document.documentElement.dataset.theme;
  for (const b of document.querySelectorAll('.theme-btn [data-live]')) b.textContent = white ? t('Чорна тема') : t('Біла тема');
  document.querySelector('meta[name="theme-color"]').content = white ? '#f3f3f2' : '#07080a';
  store.set('kadro-theme', white ? 'white' : 'dark');
}
for (const b of document.querySelectorAll('.theme-btn')) b.addEventListener('click', () => setTheme(!isWhite()));

// ---- Навігація ----
const VIEWS = ['start', 'rozbir', 'works', 'compare', 'rhythms', 'social', 'xpost', 'rating', 'plans', 'guide', 'roadmap', 'profile', 'order', 'terms', 'privacy', 'refunds'];
let lastView = '';
function slideTo(name) {
  const el = $('v-' + name); if (lastView && lastView !== name && !calm()) { el.style.setProperty('--from', (VIEWS.indexOf(name) > VIEWS.indexOf(lastView) ? 1 : -1) * 34 + 'px'); el.classList.remove('slide-view'); void el.offsetWidth; el.classList.add('slide-view'); }
  lastView = name; requestAnimationFrame(moveInk);
}
function moveInk() { const on = document.querySelector('#tabs a[aria-current="page"]'), ink = $('tab-ink'); ink.classList.toggle('off', !on); if (on) { ink.style.width = on.offsetWidth + 'px'; ink.style.transform = `translateX(${on.offsetLeft}px)`; } }
addEventListener('resize', moveInk);
function route() {
  const name = VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'start';
  for (const v of VIEWS) $('v-' + v).hidden = v !== name;
  for (const a of document.querySelectorAll('#nav a, #tabs a')) {
    if (a.getAttribute('href') === '#' + name) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  if ($('menu').open) closeMenu();
  slideTo(name);
  $('tip-btn').hidden = !['start', 'rozbir', 'works', 'compare', 'rhythms', 'guide', 'roadmap'].includes(name); $('tip-btn').classList.remove('away');
  if (name === 'works') renderWorks();
  if (name === 'compare') fillRefs();
  if (name === 'rozbir') paintFree();
  if (name === 'start') centerFilm();
  if (typeof onRoute === 'function') onRoute(name);
  if (name === 'rhythms' && typeof paintRhythms === 'function') paintRhythms();
  if (name === 'social' && typeof paintSocial === 'function') paintSocial();
  if (name === 'profile') paintProfile();
  window.scrollTo(0, 0);
}
addEventListener('hashchange', route);

// ---- Меню ----
for (const id of ['menu-btn', 'tab-menu']) $(id).addEventListener('click', () => $('menu').showModal());
// меню закривається з анімацією, а не зникає
function closeMenu() { const m = $('menu'); if (!m.open || m.classList.contains('bye')) return; if (calm()) { m.close(); return; } m.classList.add('bye'); setTimeout(() => { m.classList.remove('bye'); m.close(); }, 220); }
$('menu').addEventListener('cancel', (e) => { e.preventDefault(); closeMenu(); });
$('menu-close').addEventListener('click', closeMenu);
$('menu').addEventListener('click', (e) => { if (e.target === $('menu')) closeMenu(); });

// ---- Вступ ----
function showIntro() {
  const intro = $('intro');
  intro.hidden = false; intro.scrollTop = 0;
  intro.classList.remove('play'); void intro.offsetWidth; intro.classList.add('play');
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('seen')), { root: intro, threshold: 0.5 });
  intro.querySelectorAll('.slide').forEach((sl, i) => { sl.classList.remove('seen'); if (i) io.observe(sl); });
}
function closeIntro() { $('intro').hidden = true; visit.set('kadro-intro', '1'); }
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
  $('who-name').textContent = name || t('Гість'); $('p-name').textContent = name || t('Гість');
  $('p-plan').textContent = typeof status === 'object' && status && status.pro ? 'Max' : hasAccess() ? t('Повний доступ') : t('Безкоштовний доступ'); $('p-plan').classList.toggle('on', hasAccess());
  { const w = loadWorks(), shots = w.reduce((a, x) => a + x.shots, 0); $('ps-n').textContent = w.length; $('ps-shots').textContent = shots; $('ps-first').textContent = w.length ? t('{0} с', fmt(w.reduce((a, x) => a + x.first, 0) / w.length)) : '—'; }
  paintRoad();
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

// ---- Плівка на головній: кадр у центрі світиться ----
const film = $('film');
const filmFrames = [...film.children];
const filmMid = (el) => el.offsetLeft + el.offsetWidth / 2 - film.clientWidth / 2;
const filmNow = () => filmFrames.reduce((a, b, i) => (Math.abs(filmMid(b) - film.scrollLeft) < Math.abs(filmMid(filmFrames[a]) - film.scrollLeft) ? i : a), 0);
function paintFilm() { const n = filmNow(); filmFrames.forEach((f, i) => f.classList.toggle('on', i === n)); $('film-prev').disabled = n === 0; $('film-next').disabled = n === filmFrames.length - 1; }
function filmGo(n, smooth) { film.scrollTo({ left: filmMid(filmFrames[Math.max(0, Math.min(filmFrames.length - 1, n))]), behavior: smooth && !calm() ? 'smooth' : 'instant' }); }
// ---- Очікування: крапки, стрічка кадрів, лічильник часу й підказка. stop(true) пише, за скільки готово ----
const TIPS = ['Не закривай сторінку: результат з’явиться тут.', 'Перший кадр вирішує: покажи результат одразу.', 'Одна думка на кадр читається краще за три.', 'Перевір ролик без звуку: чи все зрозуміло?', 'Текст на екрані тримай вище кнопок Reels.', 'Останній кадр тримай довше, щоб його встигли прочитати.'];
function waiting(note, btn, text) {
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }, t0 = Date.now(), name = document.title;
  const box = mk('span', 'wait'), row = mk('span', 'wait-row'), dots = mk('span', 'dots'), clock = mk('span', 'mono wait-t', '0:00'), film = mk('span', 'wait-film'), tip = mk('span', 'wait-tip small', t(TIPS[0]));
  for (let i = 0; i < 3; i++) dots.append(mk('i')); for (let i = 0; i < 9; i++) film.append(mk('i')); for (const e of [dots, clock, film, tip]) e.setAttribute('aria-hidden', 'true');
  row.append(mk('span', '', text), dots, clock); box.append(row, film, tip); note.replaceChildren(box); btn.disabled = true; btn.classList.add('busy'); box.scrollIntoView({ block: 'nearest', behavior: calm() ? 'instant' : 'smooth' });
  const time = () => { const s = Math.floor((Date.now() - t0) / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const beat = setInterval(() => { clock.textContent = time(); document.title = time() + ' · Kadro Studio'; const n = Math.floor((Date.now() - t0) / 8000) % TIPS.length; if (tip.dataset.n !== String(n)) { tip.dataset.n = n; tip.textContent = t(TIPS[n]); } }, 1000);
  let lock = null, over = false; if (navigator.wakeLock) navigator.wakeLock.request('screen').then((l) => { lock = l; if (over) l.release(); }, () => {}); // екран не гасне, доки чекаємо
  return (ok) => { over = true; clearInterval(beat); if (lock) lock.release().catch(() => {}); document.title = name; btn.disabled = false; btn.classList.remove('busy'); note.textContent = ok ? t('Готово за {0}', time()) : ''; if (ok && navigator.vibrate) navigator.vibrate(30); };
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let filmReady = false;
function centerFilm() { if (!filmReady && film.clientWidth) { filmReady = true; filmGo(1); } paintFilm(); }
film.addEventListener('scroll', paintFilm, { passive: true });
addEventListener('resize', () => { if (film.clientWidth) paintFilm(); });
$('film-prev').addEventListener('click', () => filmGo(filmNow() - 1, true));
$('film-next').addEventListener('click', () => filmGo(filmNow() + 1, true));

// ---- Живий таймкод: час і активний кадр ідуть за лінією ----
{ const ai = document.querySelector('.ai.live'), head = ai.querySelector('.ai-head'), tc = ai.querySelector('.ai-tc'), frames = [...ai.querySelectorAll('.ai-frame')], LEN = 15;
  let raf = 0;
  const tick = () => { const w = head.parentElement.clientWidth, x = parseFloat(getComputedStyle(head).left) || 0, s = Math.min(LEN, Math.max(0, x / w * LEN)), two = (n) => String(n).padStart(2, '0');
    tc.textContent = `00:${two(Math.floor(s))}:${two(Math.floor(s % 1 * 25))}`;
    const on = frames.findLastIndex((f) => f.offsetLeft <= x); frames.forEach((f, i) => f.classList.toggle('on', i === Math.max(0, on)));
    raf = requestAnimationFrame(tick); };
  if (!calm() && 'IntersectionObserver' in window) { ai.classList.add('ticking'); new IntersectionObserver(([e]) => { cancelAnimationFrame(raf); if (e.isIntersecting) tick(); }).observe(ai); } }

// ---- Дорожня карта: номер етапу, який зараз у розробці (0 — перший). Змінюється одним числом. ----
const ROAD_STAGE = 5; // скільки етапів уже працює
function paintRoad() {
  for (const list of document.querySelectorAll('.route, .road')) [...list.children].forEach((li, i) => {
    li.classList.toggle('done', i < ROAD_STAGE); li.classList.toggle('wip', i === ROAD_STAGE);
    li.querySelector('.state').textContent = i < ROAD_STAGE ? t('працює') : i === ROAD_STAGE ? t('в розробці') : t('далі'); });
  const n = document.querySelector('.route').children.length;
  $('stage-text').textContent = t('Етап {0} з {1}', ROAD_STAGE + 1, n); $('stage-fill').style.width = Math.round((ROAD_STAGE + 0.5) / n * 100) + '%';
}

// ---- Перший екран зникає під час гортання ----
{ const hero = document.querySelector('.hero2'); let raf = 0;
  const upd = () => { raf = 0; hero.style.setProperty('--p', Math.max(0, Math.min(1, scrollY / (innerHeight * 0.7))).toFixed(3)); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); }

// кнопка підказок не закриває вміст: ховається, коли гортають вниз, і повертається, коли вгору
{ let last = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - last) < 8) return; $('tip-btn').classList.toggle('away', y > last && y > 60); last = y; }, { passive: true }); }

// ---- Підказки під кнопкою «i» ----
{ const TIPS = [['Хук', 'Подивись на довжину першого кадру. Якщо він тягнеться, а нічого не відбувається, глядач гортає далі: спробуй вкоротити його або почати з дії.'], ['Ритм', 'Порівняй першу й другу половину ролика. Коли склейки до кінця частішають, відео розганяється і його легше додивитися.'], ['Найдовший кадр', 'Знайди найдовший кадр у розборі. Він має бути найсильнішим у ролику; якщо ні, розріж його надвоє.'], ['Свій ролик', 'Скопіюй розкадровку текстом і знімай під неї: ті самі тривалості, але свої кадри й свій текст.']];
  let n = 0; const show = () => { $('tip-title').textContent = t(TIPS[n][0]); $('tip-text').textContent = t(TIPS[n][1]); };
  $('tip-btn').addEventListener('click', () => { const pop = $('tip-pop'), r = $('tip-btn').getBoundingClientRect(); show(); pop.showModal(); pop.style.left = Math.max(8, r.right - pop.offsetWidth) + 'px'; pop.style.top = Math.max(8, r.top - pop.offsetHeight - 10) + 'px'; });
  $('tip-next').addEventListener('click', () => { n = (n + 1) % TIPS.length; show(); });
  $('tip-pop').addEventListener('click', (e) => { if (e.target === $('tip-pop')) $('tip-pop').close(); }); }

// ---- Замовлення ----
const orderLink = (text) => ORDER_URL ? ORDER_URL + (text ? (ORDER_URL.includes('?') ? '&' : '?') + 'text=' + encodeURIComponent(text) : '') : '#order';
for (const a of document.querySelectorAll('[data-order]')) { a.href = orderLink(''); if (ORDER_URL) { a.target = '_blank'; a.rel = 'noopener'; } }
// ---- Форма замовлення: заявка йде на пошту через сервіс форм ----
{ const form = $('order-form'), note = $('of-note'), btn = $('of-send');
  if (!FORM_KEY) { btn.disabled = true; note.textContent = t('Форма ще підключається. Зовсім скоро заявки надходитимуть нам на пошту.'); }
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (!FORM_KEY || btn.disabled) return;
    btn.disabled = true; note.textContent = t('Надсилаю заявку…');
    const body = { access_key: FORM_KEY, subject: 'Kadro Studio: ' + $('of-type').value, name: $('of-name').value.trim(), contact: $('of-contact').value.trim(), type: $('of-type').value, message: $('of-msg').value.trim(), botcheck: $('of-hp').value };
    try { const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }); const j = await r.json();
      if (!r.ok || !j.success) throw new Error('send'); form.reset(); note.textContent = t('Заявку надіслано. Ми відповімо на вказаний контакт.'); }
    catch { note.textContent = t('Не вдалося надіслати заявку. Перевір інтернет і спробуй ще раз.'); }
    btn.disabled = false;
  });
  $('order-script').addEventListener('click', () => { $('of-type').value = 'script'; $('of-msg').value = t('Привіт! Хочу сценарій за цим відео.') + '\n\n' + lastText; });
  for (const a of document.querySelectorAll('[data-code]')) a.addEventListener('click', () => { $('of-type').value = 'code'; $('gate').hidden = true; });
}

// ---- Встановлення ----
let installEvent = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; $('install').hidden = false; });
$('install').addEventListener('click', async () => { if (installEvent) { installEvent.prompt(); installEvent = null; $('install').hidden = true; } });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

// ---- Безкоштовні розбори: лічильник на цьому пристрої, щомісяця починається з нуля ----
const thisMonth = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; };
function freeUsed() { const [m, n] = (store.get('kadro-free') || '').split(':'); return Math.max(m === thisMonth() ? +n || 0 : 0, (typeof status === 'object' && status && status.used) || 0); }
function paintFree() { $('free-left').textContent = hasAccess() ? '' : t('Безкоштовних розборів цього місяця: {0} з {1}', Math.max(0, FREE_RUNS - freeUsed()), FREE_RUNS).replace(/(\d) (\S+) (\d)/, '$1\u00a0$2\u00a0$3'); }

// ---- Розбір відео ----
const fmt = (s) => s.toLocaleString(LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
let lastData = null, lastM = null;
let lastText = '', lastCsv = '', lastName = 'video', lastWorkId = 0;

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
// Кадри злітаються у розкадровку один раз після розбору, коли до неї догортали
let dealIO = null;
function dealShots() {
  if (dealIO) dealIO.disconnect();
  const box = $('shots'); box.classList.remove('wait');
  if (calm() || !('IntersectionObserver' in window)) return;
  box.classList.add('wait');
  dealIO = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; dealIO.disconnect(); box.classList.remove('wait');
    const r = box.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + Math.min(r.height, innerHeight * 0.6) / 2;
    [...box.children].slice(0, 24).forEach((el, n) => { const q = el.getBoundingClientRect(); const dx = cx - q.left - q.width / 2, dy = cy - q.top - q.height / 2;
      el.animate([{ opacity: 0, transform: `translate(${dx}px, ${dy}px) rotate(${n % 2 ? 12 : -12}deg) scale(0.6)` }, { opacity: 1, transform: 'none' }], { duration: 750, delay: n * 55, easing: 'cubic-bezier(0.2, 1.15, 0.3, 1)', fill: 'backwards' }); });
  }, { threshold: 0.05 });
  dealIO.observe(box);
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
  lastCsv = 'shot,start_s,length_s\n' + shots.map((s, i) => `${i + 1},${s.start.toFixed(2)},${s.len.toFixed(2)}`).join('\n');
  $('result').hidden = false;
  if (typeof onRender === 'function') onRender(data.m !== lastM);
  lastM = data.m;
}

async function analyze(file) {
  if (!file || busy) return;
  if (!hasAccess() && freeUsed() >= FREE_RUNS) { pendingFile = file; $('gate-err').hidden = true; $('gate').hidden = false; $('code').focus(); return; }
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
    if (!hasAccess()) store.set('kadro-free', `${thisMonth()}:${freeUsed() + 1}`);
    paintFree(); dealShots();
    const works = loadWorks();
    lastWorkId = Date.now();
    works.unshift({ id: lastWorkId, name: file.name, date: new Date().toISOString().slice(0, 10), shots: data.shots.length, dur: data.dur, first: data.shots[0].len, list: data.shots.map((x) => [+x.start.toFixed(2), +x.len.toFixed(2)]) });
    store.set('kadro-total', String(Math.max(+store.get('kadro-total') || 0, works.length - 1) + 1));
    store.set('kadro-works', JSON.stringify(works.slice(0, 30)));
    if (typeof onBreakdown === 'function') onBreakdown(works[0]);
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
  const works = loadWorks(), w = works.find((x) => x.id === lastWorkId); // список і порівняння мають бачити ту саму чутливість
  if (w) { Object.assign(w, { shots: shots.length, first: shots[0].len, list: shots.map((x) => [+x.start.toFixed(2), +x.len.toFixed(2)]) }); store.set('kadro-works', JSON.stringify(works)); }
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

// ---- Порівняння свого ролика з референсом ----
let refKey = '', mine = null; // refKey — ключ вибраного розбору, mine — { name, dur, lens, cut }
const workKey = (w) => String(w.id || w.name + w.date + w.dur);
const refWorks = () => loadWorks().filter((w) => w.list && w.list.length).concat(typeof extraRefs === 'function' ? extraRefs() : []);
function fillRefs() {
  const works = refWorks();
  if (!works.some((w) => workKey(w) === refKey)) refKey = works.length ? workKey(works[0]) : '';
  $('cmp-ref').replaceChildren(...works.map((w) => { const o = document.createElement('option'); o.value = workKey(w); o.textContent = `${w.name} · ${t('{0} с', fmt(w.dur))}`; o.selected = o.value === refKey; return o; }));
  $('cmp-none').hidden = works.length > 0; $('cmp-have').hidden = !works.length;
  renderCompare();
}
const measureOf = (lens, dur) => ({ dur, lens, first: lens[0], avg: dur / lens.length, longest: Math.max(...lens), rate: (lens.length - 1) / dur * 10 });
function renderCompare() {
  const w = refWorks().find((x) => workKey(x) === refKey);
  $('cmp-out').hidden = !(w && mine); if (!w || !mine) return;
  const a = measureOf(w.list.map((x) => x[1]), w.dur), b = measureOf(mine.lens, mine.dur);
  const sec = (v) => t('{0} с', fmt(v));
  const rows = [['first', 'Перший кадр'], ['avg', 'Середній кадр'], ['longest', 'Найдовший кадр'], ['rate', 'Склейок на 10 секунд']].map(([k, label]) => ({ k, label, a: a[k], b: b[k], show: k === 'rate' ? fmt : sec }));
  // різниця помітна, якщо вона більша за 15 % і за 0,2 (крок вимірювання — 0,1–0,2 с)
  const differs = (x) => Math.abs(x.a - x.b) > Math.max(0.2, 0.15 * Math.max(x.a, x.b));
  const size = (x) => Math.abs(Math.log((x.b + 0.1) / (x.a + 0.1)));
  const diff = rows.filter(differs), noCuts = a.lens.length < 2 || b.lens.length < 2;
  const HEAD = { first: 'Твій перший кадр {0} с, у референсі {1} с', avg: 'Твій середній кадр {0} с, у референсі {1} с', longest: 'Твій найдовший кадр {0} с, у референсі {1} с', rate: 'У тебе {0} склейки на 10 секунд, у референсі {1}' };
  // різниця в першому кадрі важливіша за решту, тому вона йде першою, якщо помітна
  const top = diff.find((x) => x.k === 'first') || [...diff].sort((x, y) => size(y) - size(x))[0];
  $('cmp-head').textContent = b.lens.length < 2 ? t('У твоєму ролику склейок не знайдено') : a.lens.length < 2 ? t('У референсі склейок не знайдено') : top ? t(HEAD[top.k], fmt(top.b), fmt(top.a)) : t('Ритм дуже близький до референсу');

  $('cmp-head').textContent = $('cmp-head').textContent.replace(/(\d) (?=[sс](?![a-zа-яіїєґ]))/gi, '$1\u00a0'); // число не відривається від «с»
  const max = Math.max(a.dur, b.dur);
  $('cmp-strips').replaceChildren(...[[t('Референс'), a, ''], [t('Твій ролик'), b, 'mine']].map(([name, m, cls]) => {
    const box = document.createElement('div'), cap = document.createElement('p'), strip = document.createElement('div');
    cap.className = 'small mute'; cap.textContent = `${name} · ${sec(m.dur)} · ${t('Кадрів')}: ${m.lens.length}`;
    strip.className = 'strip ' + cls; strip.style.width = (m.dur / max * 100) + '%';
    strip.append(...m.lens.map((len) => { const d = document.createElement('div'); d.style.flex = Math.max(len, 0.05) + ' 1 0'; d.title = sec(len); return d; }));
    box.append(cap, strip); return box;
  }));
  $('cmp-metrics').innerHTML = rows.map((x) => { const m = Math.max(x.a, x.b) || 1;
    const line = (name, v, cls) => `<div class="cmp-line ${cls}"><span>${name}</span><b>${x.show(v)}</b><div class="bar"><div data-w="${Math.max(2, v / m * 100)}"></div></div></div>`;
    return `<div class="panel stat"><span class="label">${t(x.label)}</span>${line(t('Твій ролик'), x.b, 'mine')}${line(t('Референс'), x.a, '')}</div>`; }).join('');
  requestAnimationFrame(() => $('cmp-metrics').querySelectorAll('[data-w]').forEach((e) => { e.style.width = e.dataset.w + '%'; }));

  const notes = [], by = (k) => diff.find((x) => x.k === k), gap = (x) => fmt(Math.abs(x.a - x.b));
  if (!noCuts) {
    if (by('first')) notes.push(b.first > a.first ? t('Перша склейка в тебе настає на {0} с пізніше, ніж у референсі.', gap(by('first'))) : t('Перша склейка в тебе настає на {0} с раніше, ніж у референсі.', gap(by('first'))));
    if (by('avg')) notes.push(b.avg > a.avg ? t('Твої кадри в середньому довші на {0} с: монтаж повільніший.', gap(by('avg'))) : t('Твої кадри в середньому коротші на {0} с: монтаж швидший.', gap(by('avg'))));
    if (by('longest')) { const n = b.lens.indexOf(b.longest); notes.push(t('Твій найдовший кадр має номер {0} і триває {1} с, у референсі найдовший {2} с.', n + 1, fmt(b.longest), fmt(a.longest))); }
    if (!notes.length) notes.push(t('Перший кадр, темп і найдовший кадр майже збігаються.'));
  } else notes.push(t('Коли склейок немає, можна порівняти лише тривалість роликів.'));
  if (mine.cut) notes.push(t('Розібрано лише перші {0} с відео.', MAX_SECONDS));
  $('cmp-match').textContent = !noCuts && typeof cutMatch === 'function' ? t('Збіг склейок з референсом: {0}%', cutMatch(a.lens, b.lens)) : '';
  $('cmp-notes').replaceChildren(...notes.map((n) => { const li = document.createElement('li'); li.textContent = n; return li; }));
}
$('cmp-ref').addEventListener('change', () => { refKey = $('cmp-ref').value; renderCompare(); });
$('to-compare').addEventListener('click', () => { refKey = String(lastWorkId); });
$('cmp-file').addEventListener('change', async () => {
  const f = $('cmp-file').files[0]; $('cmp-file').value = ''; if (!f || busy) return;
  busy = true; mine = null; $('cmp-out').hidden = true; $('cmp-err').hidden = true;
  const video = $('cmp-vid'), show = (p, text) => { $('cmp-fill').style.width = Math.round(p * 100) + '%'; $('cmp-text').textContent = text; };
  $('cmp-name').textContent = f.name; video.hidden = false; $('cmp-progress').hidden = false; show(0, t('Відкриваю відео'));
  try {
    await openVideo(video, f);
    const m = await measure(video, (p) => show(p, t('Переглянуто {0}%', Math.round(p * 100))));
    const cuts = cutsFrom(m, SENS[+$('sens').value - 1]);
    mine = { name: f.name, dur: m.dur, lens: cuts.map((s, n) => (cuts[n + 1] ?? m.dur) - s), cut: video.duration > MAX_SECONDS };
    video.currentTime = 0;
  } catch (err) {
    video.hidden = true; $('cmp-err').hidden = false;
    $('cmp-err').textContent = String(err.message).startsWith('timeout') ? t('Відео не відкрилося за 20 секунд. Спробуй ще раз або візьми коротший файл.') : t('Не вдалося відкрити це відео. Спробуй файл у форматі MP4 або MOV.');
  }
  $('cmp-progress').hidden = true; busy = false; fillRefs();
  if (!$('cmp-out').hidden) $('cmp-out').scrollIntoView({ block: 'start', behavior: 'smooth' });
});

// ---- Старт ----
setTheme(['white', 'read'].includes(store.get('kadro-theme'))); // 'read' — стара назва світлої теми
setLang(LANG);
// юридичні сторінки й повернення після входу відкриваються напряму, решта посилань веде через інтро на головну
const direct = visit.get('kadro-intro') === '1' || ['#terms', '#privacy', '#refunds'].includes(location.hash) || /[?&](code|error)=/.test(location.search);
if (!direct && location.hash) history.replaceState(null, '', location.pathname + location.search);
openApp(); // студія відкрита всім: є безкоштовні розбори на місяць, далі потрібен код
if (!direct) showIntro();
