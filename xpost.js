// ---- «Пост для X»: посилання -> аналіз, тренди з джерелами, новий пост, тред, стаття, ідея фото і сценарій ----
const XP_ERR = { busy: 'Gemini зараз перевантажений. Спробуй за кілька хвилин, спроба не зарахована.', login: 'Увійди у профілі, щоб користуватися цією функцією.', plan: 'Ця функція входить у тариф Max.', limit: 'Місячний ліміт ШІ-дій вичерпано.', post: 'Не вдалося прочитати пост. Він може бути закритий або видалений: встав текст нижче.', input: 'Встав посилання на пост або його текст.' };
function sourceLine(name, list) { const p = el('p', 'small mute', t(name) + ': '); list.forEach(([text, url], i) => { const a = el('a', '', text); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; if (i) p.append(' · '); p.append(a); }); return p; }
function textCard(title, val, copy, found) {
  const c = el('div', 'panel pad'), head = el('div', 'row between'), plain = Array.isArray(val) ? val.join('\n\n') : val; head.append(el('h3', '', t(title)));
  if (copy) { const b = el('button', 'pill', t('Скопіювати')); b.type = 'button'; b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(plain); b.textContent = t('Скопійовано'); } catch { b.textContent = t('Не вдалося скопіювати'); } setTimeout(() => { b.textContent = t('Скопіювати'); }, 1800); }); head.append(b); }
  c.append(head); if (Array.isArray(val)) { const l = el('ol', 'xp-list'); l.append(...val.map((x) => el('li', '', x))); c.append(l); } else c.append(el('p', 'xp-text', val));
  if (found) { const src = found.sources.filter((s) => /^https:\/\//.test(s.url)); if (src.length) c.append(sourceLine('Джерела', src.map((s) => [s.title || s.url, s.url]))); if (found.queries.length) c.append(sourceLine('Пошук Google', found.queries.map((x) => [x, 'https://www.google.com/search?q=' + encodeURIComponent(x)]))); }
  return c;
}
function paintXpost() {
  const on = online(); $('xp-soon').hidden = on; for (const e of $('xp-form').elements) e.disabled = !on;
}
$('xp-form').addEventListener('submit', async (e) => {
  e.preventDefault(); const note = $('xp-note'), btn = $('xp-go'), out = $('xp-out'), link = $('xp-link').value.trim(), text = $('xp-text').value.trim();
  if (!online() || btn.disabled) return;
  if (!link && !text) { note.textContent = t(XP_ERR.input); return; }
  if (!session) { note.textContent = t(XP_ERR.login); return; }
  out.hidden = true; const stop = waiting(note, btn, t('Читаю пост і шукаю тренди. Це займе до двох хвилин.'));
  try {
    const r = await askAI('post', { lang: LANG, link, text, niche: $('xp-niche').value.trim() });
    const card = textCard;
    const parts = [card('Чому цей пост працює', r.why), card('Цікава історія всередині', r.story)];
    if (r.trends) parts.push(card('Міні-тренди зараз', r.trends, false, r));
    parts.push(card('Кому це цікаво', r.niches), card('Свіжі кути', r.angles), card('Готовий пост', r.post, true), card('Тред', r.thread, true), card('Стаття', [r.article_title, ...r.article], true), card('Опис для генерації фото', r.image_prompt, true), card('Сценарій відео', r.video, true), card('Перевір перед публікацією', r.check));
    out.replaceChildren(...parts); out.hidden = false; stop(true); out.scrollIntoView({ block: 'start', behavior: 'smooth' });
  } catch (err) { stop(); note.textContent = t(XP_ERR[err.message] || 'Не вдалося зробити матеріал. Спроба не зарахована.'); if (err.message === 'post') $('xp-more').open = true; }
});
paintXpost();
