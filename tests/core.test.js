const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../slova/core.js');
const deck = require('../slova/deck.js');

const tones = (w, r) => (C.align(w, r) || []).filter((x) => x.py).map((x) => x.tone).join('');
const syl = (r, n) => C.splitPinyin(r, n).map((x) => x.text).join(' ');

test('слитный пиньинь делится на слоги', () => {
  assert.equal(syl('nǐhǎo'), 'nǐ hǎo');
  assert.equal(syl('xīnxiān'), 'xīn xiān');
  assert.equal(syl("Xī'ān"), 'Xī ān');
  assert.equal(syl('fāngàn', 2), 'fān gàn');
  assert.equal(syl('tiānānmén', 3), 'tiān ān mén');
  assert.equal(syl('nǚ’ér'), 'nǚ ér');
  assert.equal(tones('哪儿', 'nǎr'), '35');
  assert.equal(tones('朋友', 'péngyou'), '25');
  assert.equal(C.align('你好', 'nǐ'), null);
});

test('цифры тонов превращаются в знаки', () => {
  const n = (s) => C.normalizeReading(s, 'zh');
  assert.equal(n('ni3hao3'), 'nǐhǎo');
  assert.equal(n('ni3 hao3'), 'nǐ hǎo');
  assert.equal(n('lu:4 se4'), 'lǜ sè');
  assert.equal(n('nv3ren2'), 'nǚrén');
  assert.equal(n('gui4 liu2 dou1 xue2'), 'guì liú dōu xué');
  assert.equal(n('peng2you5'), 'péngyou');
  assert.equal(n("Xi1an1"), "Xī'ān");
  assert.equal(n('nǐ hǎo'), 'nǐ hǎo');
  assert.equal(C.normalizeReading('/tuː 2/', 'en'), '/tuː 2/');
});

test('стартовая база: у каждой карточки всё сходится', () => {
  const seen = new Set();
  for (const c of deck) {
    for (const k of ['word', 'reading', 'en', 'ru', 'ex', 'exRu', 'deck']) assert.ok(c[k], `${c.word}: пусто ${k}`);
    const key = c.lang + c.word;
    assert.ok(!seen.has(key), 'дубль ' + c.word); seen.add(key);
    const gap = C.findGap(c);
    assert.ok(gap, `${c.word}: нет слова в примере`);
    if (c.lang !== 'zh') continue;
    const w = C.align(c.word, c.reading), s = C.align(c.ex, c.exReading);
    assert.ok(w, `${c.word}: чтение не по длине`);
    assert.ok(s, `${c.word}: чтение примера не по длине: ${c.ex}`);
    const at = [...gap.before].length;
    const inside = s.slice(at, at + [...c.word].length);
    assert.equal(inside.map((x) => x.py.toLowerCase()).join(' '), w.map((x) => x.py.toLowerCase()).join(' '), c.word + ': чтение в примере другое');
  }
});

test('пропуск в английском находит изменённые формы', () => {
  const g = (word, ex) => (C.findGap({ lang: 'en', word, ex }) || {}).gap;
  assert.equal(g('make', 'She is making tea.'), 'making');
  assert.equal(g('give up', 'Never give up!'), 'give up');
  assert.equal(g('art', 'We started late.'), undefined);
  assert.equal(g('go', 'He went home.'), undefined);
  assert.equal(g('go', 'He *went* home.'), 'went');
});

test('интервалы растут и упорядочены', () => {
  const now = new Date(2026, 0, 10, 15).getTime();
  let c = C.schedule({ id: 1 }, 3, now);
  assert.equal(c.ivl, 1);
  assert.equal(c.due, new Date(2026, 0, 11).getTime());
  for (let i = 0; i < 6; i++) {
    const [h, g, e] = [2, 3, 4].map((x) => C.nextInterval(c, x));
    assert.ok(c.ivl < h && h < g && g < e);
    c = C.schedule(c, 3, c.due + 1000);
  }
  const lapsed = C.schedule(c, 1, now);
  assert.equal(lapsed.ivl, 0); assert.equal(lapsed.lapses, 1); assert.ok(lapsed.ease < c.ease);
});

test('очередь: сначала повторения, новых не больше лимита', () => {
  const now = Date.now();
  const cards = deck.map((c, i) => ({ ...c, id: 'c' + i, added: i }));
  const o = { lang: 'zh', mode: 'cards', newPerDay: 10 };
  let q = C.buildQueue(cards, o, now);
  assert.equal(q.fresh.length, 10); assert.equal(q.due.length, 0);
  cards[0] = C.schedule(cards[0], 3, now);
  cards[1] = C.schedule(cards[1], 1, now);
  q = C.buildQueue(cards, o, now);
  assert.equal(q.fresh.length, 8); assert.deepEqual(q.due, ['c1']);
  assert.deepEqual(C.buildQueue(cards, o, now + 2 * C.DAY).due.sort(), ['c0', 'c1']);
});

const nasty = [
  { lang: 'zh', word: '妙', reading: 'miào', en: 'good, "fine"', ru: 'хорошо; ладно', ex: '好|吗\\？', exReading: 'hǎo ma', exRu: 'строка 1\nстрока 2', deck: 'Моя, колода' },
  { lang: 'en', word: 'call off', reading: '/kɔːl ɒf/', en: '', ru: 'сдаваться', ex: 'She *gave up*.', exReading: '', exRu: '', deck: '' },
];

test('CSV и Markdown возвращают ровно то, что выгрузили', () => {
  const now = new Date(2026, 5, 1, 12).getTime();
  const all = nasty.concat(deck).map((c, i) => (i % 3 ? { ...c } : C.schedule({ ...c }, 3, now)));
  for (const [to, from] of [[C.toCSV, C.fromCSV], [C.toMarkdown, C.fromMarkdown]]) {
    const key = (l) => l.map((c) => JSON.stringify(C.CONTENT.concat(C.PROGRESS).map((k) => c[k] || ''))).sort();
    assert.deepEqual(key(from(to(all, true))), key(all));
    const p = C.planImport(all.map((c, i) => ({ ...c, id: i })), from(to(all, true)));
    assert.deepEqual([p.add.length, p.update.length, p.same, p.bad], [0, 0, all.length, 0]);
  }
});

test('чужие файлы: разделители, без заголовка, русские заголовки', () => {
  let r = C.fromCSV('Слово;Пиньинь;Перевод\n银行;yin2hang2;банк\n');
  assert.deepEqual([r[0].word, r[0].reading, r[0].ru, r[0].lang], ['银行', 'yínháng', 'банк', 'zh']);
  r = C.fromCSV('银行\tyínháng\tbank\tбанк\n雪\txuě\tsnow\tснег');
  assert.deepEqual([r[1].word, r[1].reading, r[1].en, r[1].ru], ['雪', 'xuě', 'snow', 'снег']);
  r = C.fromCSV('snow,снег\nrain,дождь');
  assert.deepEqual([r.length, r[1].word, r[1].ru, r[1].lang], [2, 'rain', 'дождь', 'en']);
});

test('Markdown: списки и таблицы из заметок', () => {
  const r = C.parseFile('# Урок 5\n\n- 银行 (yínháng) — bank — банк\n- **snow** - снег\n- 雪 [xue3]: снег\n- просто пункт\n\n| 汉字 | Pinyin | Перевод |\n|:--|--|--|\n| 云 | yun2 | облако |\n', 'x.md');
  const by = Object.fromEntries(r.map((c) => [c.word, c]));
  assert.equal(r.length, 4);
  assert.deepEqual([by['银行'].reading, by['银行'].en, by['银行'].ru, by['银行'].deck], ['yínháng', 'bank', 'банк', 'Урок 5']);
  assert.equal(by.snow.ru, 'снег');
  assert.deepEqual([by['雪'].reading, by['雪'].ru], ['xuě', 'снег']);
  assert.deepEqual([by['云'].reading, by['云'].ru], ['yún', 'облако']);
});

test('импорт: омографы отдельно, пустое не стирает, прогресс новее побеждает', () => {
  const base = [{ id: 'a', lang: 'zh', word: '长', reading: 'cháng', en: 'long', ru: 'длинный', deck: 'Д', seen: 5, last: 50, due: 60, ivl: 1, reps: 1, ease: 2.5 }];
  const row = (o) => ({ lang: 'zh', word: '长', reading: '', en: '', ru: '', ex: '', exReading: '', exRu: '', deck: '', ...o });
  let p = C.planImport(base, [row({ reading: 'zhǎng', ru: 'расти' })]);
  assert.equal(p.add.length, 1);
  p = C.planImport(base, [row({ ru: 'долгий' })]);
  assert.deepEqual([p.update[0].ru, p.update[0].en, p.update[0].last], ['долгий', 'long', 50]);
  p = C.planImport(base, [row({ ru: 'длинный', seen: 5, last: 40, due: 41, ivl: 9 })]);
  assert.equal(p.same, 1);
  p = C.planImport(base, [row({ ru: 'длинный', seen: 5, last: 90, due: 99, ivl: 9 })]);
  assert.equal(p.update[0].ivl, 9);
  p = C.planImport([], [row({ ru: 'x' }), row({ ru: 'x' }), row({}), row({ word: '' })]);
  assert.deepEqual([p.add.length, p.same, p.bad], [1, 1, 2]);
});

test('кодировка cp1251 и UTF-16 из Excel', () => {
  assert.equal(C.decodeBytes(Uint8Array.from([0xf1, 0xed, 0xe5, 0xe3]).buffer), 'снег');
  assert.equal(C.decodeBytes(new Uint8Array([0xff, 0xfe, 0x7d, 0x59]).buffer).replace('\ufeff', ''), '好');
});

test('подсказка пиньиня по базе', () => {
  assert.equal(C.guessReading('火车票', deck), 'huǒ chē piào');
  assert.equal(C.guessReading('龘', deck), '');
});
