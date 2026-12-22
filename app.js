/* Интерфейс. Данные живут в IndexedDB этого браузера; сетевых запросов в коде нет. */
(async function () {
  'use strict';
  const C = window.Core;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const byRu = (a, b) => a.localeCompare(b, 'ru');
  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    return `${n} ${a === 1 && b !== 11 ? one : a > 1 && a < 5 && (b < 12 || b > 14) ? few : many}`;
  };
  const cardsN = (n) => plural(n, 'карточка', 'карточки', 'карточек');

  /* ---------- Хранилище ---------- */

  let db = null;
  const warn = (t) => { $('warn').textContent = t; $('warn').hidden = false; };
  const openDB = () => new Promise((ok, no) => {
    const r = indexedDB.open('slova', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('cards', { keyPath: 'id' }); r.result.createObjectStore('meta'); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  const read = (store, key) => new Promise((ok, no) => {
    const s = db.transaction(store).objectStore(store), r = key ? s.get(key) : s.getAll();
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  function write(puts, dels, meta) {
    if (!db) return Promise.resolve();
    return new Promise((ok, no) => {
      const t = db.transaction(['cards', 'meta'], 'readwrite');
      (puts || []).forEach((c) => t.objectStore('cards').put(c));
      (dels || []).forEach((id) => t.objectStore('cards').delete(id));
      Object.entries(meta || {}).forEach(([k, v]) => t.objectStore('meta').put(v, k));
      t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error);
    }).catch(() => warn('Не получилось сохранить изменения: браузер не дал записать данные. Проверьте свободное место и выгрузите карточки в файл.'));
  }

  let seq = Date.now() * 1000;
  const withId = (c) => { seq++; return { ...c, id: 'c' + seq.toString(36) + Math.random().toString(36).slice(2, 6), added: seq }; };

  const cards = new Map();
  let S = { lang: 'zh', mode: 'cards', dir: 'word', hint: false, newPerDay: 10, deck: '', extraDay: 0, extra: 0 };
  try {
    db = await openDB();
    (await read('cards')).forEach((c) => cards.set(c.id, c));
    Object.assign(S, (await read('meta', 'settings')) || {});
    if (!(await read('meta', 'seeded'))) {
      const seed = window.STARTER_DECK.map(withId);
      seed.forEach((c) => cards.set(c.id, c));
      await write(seed, [], { seeded: 1 });
    }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  } catch (e) {
    db = null;
    if (!cards.size) window.STARTER_DECK.map(withId).forEach((c) => cards.set(c.id, c));
    warn('Браузер не даёт хранить данные (например, в приватном окне). Прогресс пропадёт, когда вы закроете страницу.');
  }
  const all = () => [...cards.values()];
  const saveSettings = () => write([], [], { settings: { ...S } });

  /* ---------- Общие куски ---------- */

  let toastTimer;
  function toast(text, action, fn) {
    const t = $('toast');
    t.innerHTML = `<span>${esc(text)}</span>${action ? `<button type="button">${esc(action)}</button>` : ''}`;
    if (action) t.querySelector('button').onclick = () => { t.hidden = true; fn(); };
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, action ? 8000 : 3500);
  }

  const decksOf = (lang) => [...new Set(all().filter((c) => c.deck && (lang === 'all' || c.lang === lang)).map((c) => c.deck))].sort(byRu);
  const deckOptions = (list, sel, allText) => `<option value="">${allText}</option>` + list.map((d) => `<option${d === sel ? ' selected' : ''}>${esc(d)}</option>`).join('');

  function toned(word, reading) {
    const a = C.align(word, reading);
    return a ? a.map((x) => (x.py ? `<span class="t${x.tone}">${esc(x.ch)}</span>` : esc(x.ch))).join('') : esc(word);
  }
  function tonedPinyin(c) {
    if (c.lang !== 'zh') return esc(c.reading);
    const a = C.align(c.word, c.reading);
    return a ? a.filter((x) => x.py).map((x) => `<span class="t${x.tone}">${esc(x.py)}</span>`).join('') : esc(c.reading);
  }
  function cells(c, color) {
    const chars = [...c.word], n = chars.length;
    const a = color && C.align(c.word, c.reading);
    const size = n === 1 ? 176 : n === 2 ? 138 : n === 3 ? 112 : 84;
    return `<div class="cells" lang="zh-CN" style="--s:${size}px;--n:${Math.min(n, 5)}">${chars.map((ch, i) => `<span class="cell"><b class="${a && a[i].py ? 't' + a[i].tone : ''}">${esc(ch)}</b></span>`).join('')}</div>`;
  }
  const bigWord = (c, color) => (c.lang === 'zh' ? cells(c, color) : `<p class="word" lang="en">${esc(c.word)}</p>`);

  /* Пример: у китайского над каждым знаком пиньинь в цвет тона. */
  function example(c) {
    if (!c.ex) return '';
    const text = C.cleanExample(c.ex), g = C.findGap(c);
    const from = g ? [...g.before].length : -1, to = g ? from + [...g.gap].length : -1;
    const a = c.lang === 'zh' ? C.align(text, c.exReading) : null;
    const html = (a || [...text].map((ch) => ({ ch }))).map((x, i) => {
      const s = x.py ? `<ruby class="t${x.tone}">${esc(x.ch)}<rt>${esc(x.py)}</rt></ruby>` : esc(x.ch);
      return (i === from ? '<span class="hit">' : '') + s + (i === to - 1 ? '</span>' : '');
    }).join('');
    return `<div class="ex ${c.lang}"><span lang="${c.lang === 'zh' ? 'zh-CN' : 'en'}">${html}</span>${c.exReading && !a ? `<span class="exPy">${esc(c.exReading)}</span>` : ''}${c.exRu ? `<small>${esc(c.exRu)}</small>` : ''}</div>`;
  }

  /* Только голоса, установленные на устройстве: сетевые в дороге не сработают. */
  const voiceFor = (lang) => ('speechSynthesis' in window ? speechSynthesis.getVoices() : []).find((v) => v.localService && v.lang.toLowerCase().replace('_', '-').startsWith(lang === 'zh' ? 'zh-cn' : 'en'));
  function say(c, text) {
    const v = voiceFor(c.lang);
    if (!v) return;
    const u = new SpeechSynthesisUtterance(text);
    u.voice = v; u.lang = v.lang; u.rate = 0.85;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }
  if ('speechSynthesis' in window) speechSynthesis.getVoices();

  /* ---------- Занятие ---------- */

  let queue = [], freshLeft = 0, shown = false, options = null, picked = null, builtDay = 0;
  const history = [];
  const current = () => cards.get(queue[0]);

  function start() {
    const now = Date.now();
    if (S.deck && !decksOf(S.lang).includes(S.deck)) S.deck = '';
    builtDay = C.dayStart(now);
    const q = C.buildQueue(all(), { ...S, extra: S.extraDay === builtDay ? S.extra : 0 }, now);
    queue = q.due.concat(q.fresh);
    freshLeft = q.freshLeft;
    show();
  }
  function show() { shown = false; options = null; picked = null; renderStudy(); }

  const fmt = (c, g) => {
    const d = C.nextInterval(c, g);
    if (!d) return g === 1 ? '1 мин' : '10 мин';
    return d < 31 ? `${d} дн.` : d < 365 ? `${Math.round(d / 30)} мес.` : `${(d / 365).toFixed(1).replace('.', ',').replace(',0', '')} г.`;
  };
  const GRADES = ['', 'Снова', 'Трудно', 'Хорошо', 'Легко'];
  const gradeButtons = (c, list) => `<div class="acts" style="grid-template-columns:repeat(${list.length},minmax(0,1fr))">${list.map((g) => `<button type="button" data-grade="${g}"${g === 3 ? ' class="main"' : ''}>${GRADES[g]}<small>${fmt(c, g)}</small></button>`).join('')}</div>`;

  function answer(c, withExample) {
    return `${c.reading ? `<p class="py" lang="${c.lang === 'zh' ? 'zh-Latn' : 'en'}">${tonedPinyin(c)}</p>` : ''}
      ${c.ru ? `<p class="ru">${esc(c.ru)}</p>` : ''}${c.en ? `<p class="enT" lang="en">${esc(c.en)}</p>` : ''}
      ${withExample ? example(c) : ''}
      ${voiceFor(c.lang) ? '<button type="button" class="say" data-say>Послушать</button>' : ''}`;
  }

  function makeOptions(c) {
    const key = (x) => C.squash(x.word);
    const used = new Set([key(c)]), out = [];
    const pool = all().filter((x) => x.lang === c.lang && x.id !== c.id && x.ru !== c.ru);
    const rank = (x) => (x.deck === c.deck ? 0 : 2) + ([...x.word].length === [...c.word].length ? 0 : 1) + Math.random() * 1.5;
    for (const [, x] of pool.map((x) => [rank(x), x]).sort((a, b) => a[0] - b[0])) {
      if (out.length === 3) break;
      if (!used.has(key(x))) { used.add(key(x)); out.push(x); }
    }
    out.splice(Math.floor(Math.random() * (out.length + 1)), 0, c);
    return out.map((x) => ({ id: x.id, word: x.word }));
  }

  function renderStudy() {
    document.querySelectorAll('#langs button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.lang === S.lang));
    document.querySelectorAll('#modes button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === S.mode));
    $('undo').hidden = !history.length;
    const live = queue.filter((id) => cards.has(id));
    const fresh = live.filter((id) => !cards.get(id).seen).length;
    $('left').textContent = live.length ? [live.length - fresh ? `Повторить: ${live.length - fresh}` : '', fresh ? `Новых: ${fresh}` : ''].filter(Boolean).join(', ') : '';
    const c = current(), box = $('card');
    if (!c) { box.innerHTML = doneHtml(); return; }

    if (S.mode === 'context') {
      const g = C.findGap(c);
      options = options || makeOptions(c);
      const ok = picked === c.id;
      const opts = options.map((o) => `<button type="button" class="opt ${c.lang}${picked ? (o.id === c.id ? ' right' : o.id === picked ? ' wrong' : '') : ''}" lang="${c.lang === 'zh' ? 'zh-CN' : 'en'}" ${picked ? 'disabled' : `data-pick="${o.id}"`}>${esc(o.word)}</button>`).join('');
      box.innerHTML = picked
        ? `<div class="sheet" tabindex="-1">${bigWord(c, true)}${answer(c, true)}</div>
           <p class="verdict" role="status">${ok ? 'Верно' : `Вы выбрали «${esc(options.find((o) => o.id === picked).word)}»`}</p>
           ${ok ? gradeButtons(c, [2, 3, 4]) : '<div class="acts one"><button type="button" class="main" data-grade="1">Дальше<small>карточка скоро вернётся</small></button></div>'}`
        : `<div class="sheet"><p class="sent ${c.lang}" lang="${c.lang === 'zh' ? 'zh-CN' : 'en'}">${esc(g.before)}<span class="gap" role="img" aria-label="пропуск"${c.lang === 'zh' ? ` style="min-width:${[...g.gap].length}em"` : ''}></span>${esc(g.after)}</p>${c.exRu ? `<p class="enT" style="margin-top:18px">${esc(c.exRu)}</p>` : ''}</div>
           <div class="acts two">${opts}</div>`;
    } else {
      const front = S.dir === 'tr' && (c.ru || c.en)
        ? `<p class="word">${esc(c.ru || c.en)}</p>${c.ru && c.en ? `<p class="enT" lang="en">${esc(c.en)}</p>` : ''}`
        : bigWord(c, S.hint) + (S.hint && c.reading ? `<p class="py">${tonedPinyin(c)}</p>` : '');
      box.innerHTML = shown
        ? `<div class="sheet" tabindex="-1">${bigWord(c, true)}${answer(c, true)}</div>${gradeButtons(c, [1, 2, 3, 4])}`
        : `<div class="sheet flip" data-flip>${front}</div><div class="acts one"><button type="button" class="main" data-flip>Показать ответ</button></div>`;
    }
    if (shown || picked) box.querySelector('.sheet').focus({ preventScroll: true });
  }

  function doneHtml() {
    const now = Date.now(), pool = all().filter((c) => (S.lang === 'all' || c.lang === S.lang) && (!S.deck || c.deck === S.deck));
    const usable = S.mode === 'context' ? pool.filter((c) => C.findGap(c)) : pool;
    if (!usable.length) return `<div class="sheet done"><h2>Здесь пока пусто</h2><p>${pool.length ? 'У этих карточек нет предложений с изучаемым словом. Добавьте пример в карточку или выберите режим «Карточки».' : 'Добавьте слово или загрузите файл с карточками.'}</p><button type="button" class="main" data-go="${pool.length ? 'words' : 'files'}">${pool.length ? 'Открыть слова' : 'Загрузить файл'}</button></div>`;
    const did = usable.filter((c) => c.last >= C.dayStart(now)).length;
    const next = usable.filter((c) => c.seen && c.due < C.addDays(now, 2)).length;
    return `<div class="sheet done"><h2>На сегодня всё</h2><p>${did ? `Сегодня пройдено: ${cardsN(did)}. ` : ''}${next ? `Завтра на повторение: ${cardsN(next)}.` : 'На завтра повторений нет.'}</p>${freshLeft ? `<button type="button" class="main" data-extra>Взять ещё ${Math.min(10, freshLeft)} новых</button>` : ''}</div>`;
  }

  function flip() { if (S.mode === 'cards' && current() && !shown) { shown = true; renderStudy(); } }
  function pick(id) { if (current() && !picked) { picked = id; renderStudy(); } }

  function grade(g) {
    const c = current();
    if (!c || !(shown || picked)) return;
    history.push({ card: c, queue: queue.slice() });
    if (history.length > 50) history.shift();
    const next = C.schedule(c, g, Date.now());
    cards.set(c.id, next);
    write([next]);
    queue.shift();
    if (!next.ivl) queue.splice(Math.min(g === 1 ? 4 : 8, queue.length), 0, c.id);
    if (!queue.length) start(); else show();
  }
  function undo() {
    const h = history.pop();
    if (!h) return;
    if (cards.has(h.card.id)) { cards.set(h.card.id, h.card); write([h.card]); }
    queue = h.queue.filter((id) => cards.has(id));
    show();
  }
  const restart = () => { history.length = 0; saveSettings(); start(); };

  $('langs').onclick = (e) => { const l = e.target.dataset.lang; if (l) { S.lang = l; restart(); } };
  $('modes').onclick = (e) => { const m = e.target.dataset.mode; if (m) { S.mode = m; restart(); } };
  $('undo').onclick = undo;
  $('card').onclick = (e) => {
    const b = e.target.closest('[data-grade],[data-pick],[data-extra],[data-say],[data-go],[data-flip]');
    if (!b) return;
    const d = b.dataset;
    if (d.grade) grade(+d.grade);
    else if (d.pick) pick(d.pick);
    else if ('say' in d) say(current(), current().word + (current().ex ? '. ' + C.cleanExample(current().ex) : ''));
    else if (d.go) go(d.go);
    else if ('extra' in d) {
      const day = C.dayStart(Date.now());
      S.extra = (S.extraDay === day ? S.extra : 0) + 10; S.extraDay = day;
      saveSettings(); start();
    } else flip();
  };
  document.addEventListener('keydown', (e) => {
    if (document.body.dataset.tab !== 'study' || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (/^[1-4]$/.test(e.key)) {
      const b = picked || shown ? document.querySelector(`#card [data-grade="${e.key}"]`) : document.querySelectorAll('#card [data-pick]')[e.key - 1];
      if (b) b.click();
    } else if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button')) {
      e.preventDefault();
      if (shown) grade(3); else if (picked) grade(picked === current().id ? 3 : 1); else flip();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !shown && !picked && (!queue.length || builtDay !== C.dayStart(Date.now()))) start();
  });

  /* Настройки занятия */
  $('openOpts').onclick = () => {
    $('oDeck').innerHTML = deckOptions(decksOf(S.lang), S.deck, 'Все колоды');
    $('oDir').value = S.dir; $('oNew').value = S.newPerDay; $('oHint').checked = S.hint;
    $('legend').innerHTML = ['mā первый', 'má второй', 'mǎ третий', 'mà четвёртый', 'ma нейтральный'].map((t, i) => `<span class="t${i + 1}">${t}</span>`).join('');
    $('opts').showModal();
  };
  $('opts').onclose = () => {
    const n = parseInt($('oNew').value, 10);
    const next = { deck: $('oDeck').value, dir: $('oDir').value, hint: $('oHint').checked, newPerDay: Number.isFinite(n) ? Math.min(200, Math.max(0, n)) : S.newPerDay };
    if (Object.keys(next).some((k) => next[k] !== S[k])) { Object.assign(S, next); restart(); }
  };

  /* ---------- Слова ---------- */

  let limit = 100, listDeck = '';
  function whenText(c) {
    if (!c.seen) return 'новое';
    const d = Math.round((C.dayStart(c.due) - C.dayStart(Date.now())) / C.DAY);
    return d <= 0 ? 'сегодня' : d === 1 ? 'завтра' : `через ${d} дн.`;
  }
  function renderWords() {
    const decks = decksOf('all');
    if (listDeck && !decks.includes(listDeck)) listDeck = '';
    $('deckF').innerHTML = deckOptions(decks, listDeck, 'Все колоды');
    const raw = $('q').value.trim(), q = C.plain(raw), sq = C.squash(raw), exact = raw.toLowerCase();
    const found = all().filter((c) => (!listDeck || c.deck === listDeck) && (!q ||
      (c.word + '\n' + c.ru + '\n' + c.en).toLowerCase().includes(exact) || C.plain(c.word + '\n' + c.ru + '\n' + c.en).includes(q) ||
      (sq && c.lang === 'zh' && C.squash(c.reading).includes(sq)) || c.ex.includes(raw))).sort((a, b) => a.added - b.added);
    $('count').textContent = found.length ? cardsN(found.length) : cards.size ? 'Ничего не нашлось' : 'Карточек пока нет';
    $('list').innerHTML = found.slice(0, limit).map((c) => `<li><button type="button" data-id="${c.id}"><span><span class="w ${c.lang}" lang="${c.lang === 'zh' ? 'zh-CN' : 'en'}">${c.lang === 'zh' ? toned(c.word, c.reading) : esc(c.word)}</span><span class="r">${esc(c.reading)}</span></span><span class="d">${whenText(c)}</span><span class="tr">${esc([c.ru, c.en].filter(Boolean).join(' · '))}</span></button></li>`).join('');
    $('more').hidden = found.length <= limit;
  }
  $('q').oninput = () => { limit = 100; renderWords(); };
  $('deckF').onchange = (e) => { listDeck = e.target.value; limit = 100; renderWords(); };
  $('more').onclick = () => { limit += 200; renderWords(); };
  $('list').onclick = (e) => { const b = e.target.closest('[data-id]'); if (b) openEdit(cards.get(b.dataset.id)); };
  $('add').onclick = () => openEdit(null);

  /* Карточка: создать или изменить */
  let editing = null, guessed = '';
  const F = $('editForm');
  const formCard = () => {
    const c = Object.fromEntries(C.CONTENT.map((k) => [k, (F.elements[k].value || '').trim()]));
    c.reading = C.normalizeReading(c.reading, c.lang);
    c.exReading = c.lang === 'zh' ? C.normalizeReading(c.exReading, c.lang) : '';
    return c;
  };
  function openEdit(c) {
    editing = c; guessed = '';
    $('editT').textContent = c ? 'Карточка' : 'Новая карточка';
    const v = c || { lang: S.lang === 'en' ? 'en' : 'zh', deck: listDeck };
    for (const k of C.CONTENT) F.elements[k].value = v[k] || '';
    $('decks').innerHTML = decksOf('all').map((d) => `<option value="${esc(d)}">`).join('');
    $('eDel').hidden = !c; $('eErr').textContent = '';
    preview();
    $('edit').showModal();
    $('edit').scrollTop = 0;
  }
  function preview() {
    const c = formCard(), zh = c.lang === 'zh';
    $('eReadingL').textContent = zh ? 'Пиньинь' : 'Транскрипция';
    $('eReading').placeholder = zh ? 'nǐ hǎo или ni3 hao3' : '/həˈləʊ/';
    $('eEnL').textContent = zh ? 'Английский перевод' : 'Толкование на английском';
    $('eExRBox').hidden = !zh;
    $('pv').innerHTML = c.word ? `<span class="${c.lang}">${zh ? toned(c.word, c.reading) : esc(c.word)}</span>${tonedPinyin(c)}` : '';
    $('eGap').textContent = c.word && c.ex && !C.findGap(c) ? 'В предложении не нашлось этого слова, поэтому в режиме «Контекст» карточки не будет. Отметьте его звёздочками: *слово*.' : '';
    $('eNote').textContent = !zh ? '' : guessed && c.reading === guessed ? 'Пиньинь подставлен по знакомым иероглифам. Проверьте его: у некоторых знаков несколько чтений.'
      : c.word && c.reading && !C.align(c.word, c.reading) ? 'Число слогов не совпадает с числом иероглифов, поэтому цвета тонов не будет.' : '';
  }
  F.oninput = preview;
  $('eWord').onchange = () => {
    if (C.isHan($('eWord').value) && F.elements.lang.value !== 'zh') F.elements.lang.value = 'zh';
    if (F.elements.lang.value === 'zh' && (!$('eReading').value.trim() || $('eReading').value === guessed)) {
      guessed = C.guessReading($('eWord').value.trim(), all());
      $('eReading').value = guessed;
    }
    preview();
  };
  F.onsubmit = (e) => {
    e.preventDefault();
    const c = formCard();
    if (!c.word) { $('eErr').textContent = 'Впишите слово.'; return; }
    if (!c.ru && !c.en) { $('eErr').textContent = 'Добавьте хотя бы один перевод.'; return; }
    if (!C.planImport(all().filter((x) => x !== editing), [c]).add.length) { $('eErr').textContent = `Карточка «${c.word}» уже есть.`; return; }
    const next = editing ? { ...editing, ...c } : withId(c);
    cards.set(next.id, next);
    write([next]);
    $('edit').close();
    refresh();
    toast(editing ? 'Сохранено' : 'Карточка добавлена');
  };
  $('eCancel').onclick = () => $('edit').close();
  $('eDel').onclick = () => {
    const c = editing;
    cards.delete(c.id); write([], [c.id]);
    $('edit').close(); refresh();
    toast(`«${c.word}» удалено`, 'Вернуть', () => { cards.set(c.id, c); write([c]); refresh(); });
  };
  function refresh() {
    history.length = 0;
    if (document.body.dataset.tab === 'words') renderWords();
    if (document.body.dataset.tab === 'files') renderFiles();
    start();
  }

  /* ---------- Файлы ---------- */

  function exportFile(kind) {
    const deck = $('expDeck').value, prog = $('expProg').checked;
    const list = all().filter((c) => !deck || c.deck === deck).sort((a, b) => a.added - b.added);
    if (!list.length) { toast('Нет карточек для выгрузки'); return null; }
    const d = new Date(), day = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
    const text = kind === 'csv' ? C.toCSV(list, prog) : C.toMarkdown(list, prog);
    return new File([text], `slova-${day}.${kind}`, { type: kind === 'csv' ? 'text/csv' : 'text/markdown' });
  }
  function download(kind) {
    const f = exportFile(kind);
    if (!f) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f); a.download = f.name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  async function share(kind) {
    const f = exportFile(kind);
    if (!f) return;
    try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') toast('Не получилось отправить. Попробуйте скачать файл.'); }
  }
  let canShare = { csv: false, md: false };
  try {
    canShare = {
      csv: !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.csv', { type: 'text/csv' })] }),
      md: !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.md', { type: 'text/markdown' })] }),
    };
  } catch (e) { /* нет отправки файлов — остаётся скачивание */ }

  let plan = null;
  function check(text, name) {
    let rows = [];
    try { rows = C.parseFile(text, name); } catch (e) { console.error(e); }
    plan = C.planImport(all(), rows);
    const p = plan, sum = p.add.length + p.update.length;
    const facts = [p.add.length && `новых: ${p.add.length}`, p.update.length && `изменятся: ${p.update.length}`, p.same && `уже есть: ${p.same}`, p.bad && `пропущено без слова или перевода: ${p.bad}`].filter(Boolean).join(', ');
    const noPy = p.add.filter((c) => c.lang === 'zh' && !C.align(c.word, c.reading)).length;
    const sample = p.add.concat(p.update).slice(0, 8);
    $('preview').innerHTML = !rows.length ? '<h4>Карточек не нашлось</h4><p>Проверьте, что в файле есть столбец со словом и хотя бы один перевод.</p>' :
      `<h4>${sum ? 'Готово к загрузке' : 'Загружать нечего'}</h4><p>${facts[0].toUpperCase() + facts.slice(1)}.</p>
       ${noPy ? `<p>Без подсветки тонов: ${noPy}. У них нет пиньиня или он не совпадает по числу слогов.</p>` : ''}
       ${sum ? `<table>${sample.map((c) => `<tr><td lang="${c.lang === 'zh' ? 'zh-CN' : 'en'}">${c.lang === 'zh' ? toned(c.word, c.reading) : esc(c.word)}</td><td>${esc(c.reading)}</td><td>${esc([c.ru, c.en].filter(Boolean).join(' · '))}</td></tr>`).join('')}</table>
       <div class="row"><button type="button" class="main" id="apply">Загрузить ${cardsN(sum)}</button><button type="button" id="drop0">Отмена</button></div>` : ''}`;
    if (sum) {
      $('apply').onclick = () => applyPlan(plan);
      $('drop0').onclick = () => { plan = null; $('preview').innerHTML = ''; };
    }
    $('preview').scrollIntoView({ block: 'nearest' });
  }
  function applyPlan(p) {
    const added = p.add.map(withId), before = p.update.map((c) => cards.get(c.id)).filter(Boolean);
    added.concat(p.update).forEach((c) => cards.set(c.id, c));
    write(added.concat(p.update));
    plan = null; $('preview').innerHTML = ''; $('paste').value = '';
    refresh();
    toast(`Загружено: ${cardsN(added.length + p.update.length)}`, 'Отменить', () => {
      added.forEach((c) => cards.delete(c.id));
      before.forEach((c) => cards.set(c.id, c));
      write(before, added.map((c) => c.id));
      refresh();
    });
  }
  async function takeFile(f) { if (f) check(C.decodeBytes(await f.arrayBuffer()), f.name); }

  document.querySelectorAll('[data-exp]').forEach((b) => { b.onclick = () => download(b.dataset.exp); });
  document.querySelectorAll('[data-share]').forEach((b) => { b.hidden = !canShare[b.dataset.share]; b.onclick = () => share(b.dataset.share); });
  $('shareRow').hidden = !(canShare.csv || canShare.md);
  $('file').onchange = (e) => { takeFile(e.target.files[0]); e.target.value = ''; };
  $('check').onclick = () => { if ($('paste').value.trim()) check($('paste').value, ''); else $('paste').focus(); };
  const drop = $('drop');
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove('over'); takeFile(e.dataTransfer.files[0]); };
  $('reseed').onclick = () => {
    const p = C.planImport(all(), window.STARTER_DECK);
    if (p.add.length) applyPlan({ add: p.add, update: [] }); else toast('Все стартовые слова на месте');
  };

  function renderFiles() {
    $('expDeck').innerHTML = deckOptions(decksOf('all'), $('expDeck').value, `Все, ${cardsN(cards.size)}`);
    renderOffline();
  }

  /* ---------- Работа без сети и установка ---------- */

  let offline = 'wait', installEvent = null;
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function renderOffline() {
    const how = installed ? '' : ' Чтобы открывать его как обычное приложение, в меню браузера выберите «На экран „Домой“» или «Установить».';
    $('offline').textContent = {
      ready: 'Приложение сохранено на устройстве и открывается без интернета.' + how,
      wait: 'Сохраняю приложение на устройство…',
      file: 'Страница открыта из папки: всё работает, но только на этом компьютере. Для телефона приложение нужно один раз открыть по адресу https://.',
      none: 'Этот адрес не позволяет сохранить приложение на устройство. Откройте его по https://.',
    }[offline];
    $('install').hidden = !installEvent;
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvent = e; renderOffline(); });
  $('install').onclick = async () => { const e = installEvent; installEvent = null; renderOffline(); await e.prompt(); };
  if (location.protocol === 'file:') offline = 'file';
  else if (!('serviceWorker' in navigator)) offline = 'none';
  else navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { offline = 'ready'; renderOffline(); }).catch(() => { offline = 'none'; renderOffline(); });

  /* ---------- Разделы ---------- */

  function go(tab) {
    document.body.dataset.tab = tab;
    for (const id of ['study', 'words', 'files']) $(id).hidden = id !== tab;
    document.querySelectorAll('nav button').forEach((b) => (b.dataset.go === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
    if (tab === 'words') renderWords();
    if (tab === 'files') renderFiles();
    if (tab === 'study' && !current()) start();
    window.scrollTo(0, 0);
  }
  document.querySelector('nav').onclick = (e) => { const b = e.target.closest('[data-go]'); if (b) go(b.dataset.go); };

  start();
})();
