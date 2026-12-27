// ---- «Пост для X»: посилання -> аналіз, тренди з джерелами, новий пост, тред, стаття, ідея фото і сценарій ----
const XP_ERR = { login: 'Увійди у профілі, щоб користуватися цією функцією.', plan: 'Ця функція входить у тариф Max.', limit: 'На сьогодні ліміт вичерпано.', post: 'Не вдалося прочитати пост. Він може бути закритий або видалений: встав текст нижче.', input: 'Встав посилання на пост або його текст.' };
function paintXpost() {
  const on = online(); $('xp-soon').hidden = on; for (const e of $('xp-form').elements) e.disabled = !on;
}
$('xp-form').addEventListener('submit', async (e) => {
  e.preventDefault(); const note = $('xp-note'), btn = $('xp-go'), out = $('xp-out'), link = $('xp-link').value.trim(), text = $('xp-text').value.trim();
  if (!online() || btn.disabled) return;
  if (!link && !text) { note.textContent = t(XP_ERR.input); return; }
  if (!session) { note.textContent = t(XP_ERR.login); return; }
  btn.disabled = true; out.hidden = true; note.textContent = t('Читаю пост і шукаю тренди. Це займе до хвилини.');
  try {
    const r = await api('/functions/v1/post', { body: { lang: LANG, link, text, niche: $('xp-niche').value.trim() } });
    const card = (title, val, copy) => { const c = el('div', 'panel pad'), head = el('div', 'row between'); head.append(el('h3', '', t(title))); const plain = Array.isArray(val) ? val.join('\n\n') : val;
      if (copy) { const b = el('button', 'pill', t('Скопіювати')); b.type = 'button'; b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(plain); b.textContent = t('Скопійовано'); } catch { b.textContent = t('Не вдалося скопіювати'); } setTimeout(() => { b.textContent = t('Скопіювати'); }, 1800); }); head.append(b); }
      c.append(head); if (Array.isArray(val)) { const l = el('ol', 'xp-list'); l.append(...val.map((x) => el('li', '', x))); c.append(l); } else c.append(el('p', 'xp-text', val)); return c; };
    const parts = [card('Чому цей пост працює', r.why), card('Цікава історія всередині', r.story)];
    if (r.trends) { const c = card('Міні-тренди зараз', r.trends), src = el('p', 'small mute', t('Джерела') + ': '); r.sources.forEach((s, i) => { if (!/^https:\/\//.test(s.url)) return; const a = el('a', '', s.title || s.url); a.href = s.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; if (i) src.append(' · '); src.append(a); }); c.append(src);
      if (r.queries.length) { const q = el('p', 'small mute', t('Пошук Google') + ': '); r.queries.forEach((x, i) => { const a = el('a', '', x); a.href = 'https://www.google.com/search?q=' + encodeURIComponent(x); a.target = '_blank'; a.rel = 'noopener noreferrer'; if (i) q.append(' · '); q.append(a); }); c.append(q); } parts.push(c); }
    parts.push(card('Кому це цікаво', r.niches), card('Свіжі кути', r.angles), card('Готовий пост', r.post, true), card('Тред', r.thread, true), card('Стаття', [r.article_title, ...r.article], true), card('Опис для генерації фото', r.image_prompt, true), card('Сценарій відео', r.video, true), card('Перевір перед публікацією', r.check));
    out.replaceChildren(...parts); out.hidden = false; note.textContent = ''; out.scrollIntoView({ block: 'start', behavior: 'smooth' });
  } catch (err) { note.textContent = t(XP_ERR[err.message] || 'Не вдалося зробити матеріал. Спроба не зарахована.'); if (err.message === 'post') $('xp-more').open = true; }
  btn.disabled = false;
});
paintXpost();
