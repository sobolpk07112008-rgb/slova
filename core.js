/* Логика без интерфейса: пиньинь и тоны, повторения, CSV и Markdown.
   Работает и в браузере (window.Core), и в Node (тесты). */
(function (root) {
  'use strict';

  /* ---------- Пиньинь ---------- */

  const SYLLABLES = new Set((
    'a ai an ang ao e ei en eng er o ou ' +
    'ba bai ban bang bao bei ben beng bi bian biao bie bin bing bo bu ' +
    'pa pai pan pang pao pei pen peng pi pian piao pie pin ping po pou pu ' +
    'ma mai man mang mao me mei men meng mi mian miao mie min ming miu mo mou mu ' +
    'fa fan fang fei fen feng fo fou fu ' +
    'da dai dan dang dao de dei den deng di dia dian diao die ding diu dong dou du duan dui dun duo ' +
    'ta tai tan tang tao te teng ti tian tiao tie ting tong tou tu tuan tui tun tuo ' +
    'na nai nan nang nao ne nei nen neng ni nian niang niao nie nin ning niu nong nou nu nü nuan nüe nuo ' +
    'la lai lan lang lao le lei leng li lia lian liang liao lie lin ling liu lo long lou lu lü luan lüe lun luo ' +
    'ga gai gan gang gao ge gei gen geng gong gou gu gua guai guan guang gui gun guo ' +
    'ka kai kan kang kao ke kei ken keng kong kou ku kua kuai kuan kuang kui kun kuo ' +
    'ha hai han hang hao he hei hen heng hong hou hu hua huai huan huang hui hun huo ' +
    'ji jia jian jiang jiao jie jin jing jiong jiu ju juan jue jun ' +
    'qi qia qian qiang qiao qie qin qing qiong qiu qu quan que qun ' +
    'xi xia xian xiang xiao xie xin xing xiong xiu xu xuan xue xun ' +
    'zha zhai zhan zhang zhao zhe zhei zhen zheng zhi zhong zhou zhu zhua zhuai zhuan zhuang zhui zhun zhuo ' +
    'cha chai chan chang chao che chen cheng chi chong chou chu chua chuai chuan chuang chui chun chuo ' +
    'sha shai shan shang shao she shei shen sheng shi shou shu shua shuai shuan shuang shui shun shuo ' +
    'ran rang rao re ren reng ri rong rou ru rua ruan rui run ruo ' +
    'za zai zan zang zao ze zei zen zeng zi zong zou zu zuan zui zun zuo ' +
    'ca cai can cang cao ce cen ceng ci cong cou cu cuan cui cun cuo ' +
    'sa sai san sang sao se sen seng si song sou su suan sui sun suo ' +
    'ya yan yang yao ye yi yin ying yo yong you yu yuan yue yun ' +
    'wa wai wan wang wei wen weng wo wu r'
  ).split(' '));

  const MARKS = { '\u0304': 1, '\u0301': 2, '\u030c': 3, '\u0300': 4 };
  const MARK_OF = ['', '\u0304', '\u0301', '\u030c', '\u0300'];
  const HAN = /\p{Script=Han}/u;
  const isHan = (s) => HAN.test(s || '');

  /* Буквы без знака тона; тон хранится рядом. */
  function letters(run) {
    const out = [];
    for (const ch of run.normalize('NFC')) {
      let base = '', tone = 0;
      for (const c of ch.normalize('NFD')) {
        if (MARKS[c]) tone = MARKS[c]; else base += c;
      }
      out.push({ raw: ch, base: base.normalize('NFC').toLowerCase().replace('v', 'ü'), tone });
    }
    return out;
  }

  /* Все способы разбить слитную запись на слоги: число слогов -> самый дешёвый вариант.
     Слог на a/o/e внутри слова пишут через апостроф, поэтому без него такой разбор штрафуется. */
  function splitRun(run) {
    const L = letters(run);
    const best = Array.from({ length: L.length + 1 }, () => new Map());
    best[0].set(0, { cost: 0, parts: [] });
    for (let i = 0; i < L.length; i++) {
      if (!best[i].size) continue;
      let base = '', tone = 0, raw = '';
      for (let j = i; j < Math.min(L.length, i + 6); j++) {
        if (/[a-zü]/.test(L[j].base)) {
          base += L[j].base; raw += L[j].raw;
          if (L[j].tone) { if (tone) break; tone = L[j].tone; }
        } else break;
        if (!SYLLABLES.has(base)) continue;
        let end = j + 1, t = tone, digit = false;
        if (end < L.length && /[0-5]/.test(L[end].base)) {
          t = tone || (+L[end].base || 5); end++; digit = true;
        }
        if (base === 'r' && i === 0) continue;
        const penalty = (i > 0 && /^[aoe]/.test(base) ? 2 : 0) + (base === 'r' ? 1 : 0);
        const text = digit ? markSyllable(raw, t) : raw;
        for (const [n, v] of best[i]) {
          const cost = v.cost + 1 + penalty;
          const old = best[end].get(n + 1);
          if (!old || cost < old.cost) {
            best[end].set(n + 1, { cost, parts: v.parts.concat({ text, base, tone: t || 5 }) });
          }
        }
      }
    }
    return best[L.length];
  }

  /* Разбить чтение на слоги. count — сколько слогов ожидаем (по числу иероглифов). */
  function splitPinyin(reading, count) {
    let acc = new Map([[0, { cost: 0, parts: [] }]]);
    const runs = (reading || '').normalize('NFC').match(/[\p{L}\p{M}0-5]+/gu) || [];
    for (const run of runs) {
      const options = splitRun(run);
      if (!options.size) continue; // латиница внутри фразы (OK, wifi) слогов не даёт
      const next = new Map();
      for (const [a, va] of acc) for (const [b, vb] of options) {
        const cost = va.cost + vb.cost, old = next.get(a + b);
        if (!old || cost < old.cost) next.set(a + b, { cost, parts: va.parts.concat(vb.parts) });
      }
      acc = next;
    }
    if (count != null) return acc.has(count) ? acc.get(count).parts : null;
    let res = null;
    for (const v of acc.values()) if (!res || v.cost < res.cost) res = v;
    return res ? res.parts : [];
  }

  /* hao + 3 -> hǎo */
  function markSyllable(syl, tone) {
    const s = syl.normalize('NFC').replace(/v/g, 'ü').replace(/V/g, 'Ü');
    if (!tone || tone === 5) return s;
    const low = s.toLowerCase();
    let i = low.search(/[ae]/);
    if (i < 0) i = low.indexOf('ou');
    if (i < 0) for (let k = low.length - 1; k >= 0; k--) if ('iouü'.includes(low[k])) { i = k; break; }
    if (i < 0) return s;
    return (s.slice(0, i + 1) + MARK_OF[tone] + s.slice(i + 1)).normalize('NFC');
  }

  /* ni3hao3 -> nǐhǎo; запись со знаками не меняется. */
  function normalizeReading(reading, lang) {
    const s = (reading || '').normalize('NFC').trim();
    if (lang !== 'zh' || !/[a-zü:]\s?[0-5]/i.test(s)) return s;
    return s.replace(/u:/g, 'ü').replace(/U:/g, 'Ü').replace(/[\p{L}\p{M}]+[0-5][\p{L}\p{M}0-5]*/gu, (run) => {
      const options = [...splitRun(run).values()].sort((a, b) => a.cost - b.cost);
      if (!options.length) return run;
      return options[0].parts.map((p, i) => (i && /^[aoe]/.test(p.base) ? "'" : '') + p.text).join('');
    });
  }

  /* Каждому иероглифу — его слог и тон. null, если чтение не совпало по длине. */
  function align(text, reading) {
    const chars = [...(text || '')];
    const n = chars.filter(isHan).length;
    if (!n || !reading) return null;
    const syl = splitPinyin(reading, n);
    if (!syl) return null;
    let k = 0;
    return chars.map((ch) => (isHan(ch) ? { ch, py: syl[k].text, tone: syl[k++].tone } : { ch }));
  }

  const plain = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const squash = (s) => plain(s).replace(/[\s'’\-]/g, '');

  /* Подсказать пиньинь для нового слова по уже известным карточкам. */
  function guessReading(word, cards) {
    if (![...word].every(isHan)) return '';
    const words = new Map(), chars = new Map();
    for (const c of cards) {
      if (c.lang !== 'zh') continue;
      const a = align(c.word, c.reading);
      if (!a || !a.every((x) => x.py)) continue;
      if (!words.has(c.word)) words.set(c.word, a.map((x) => x.py));
      for (const x of a) if (!chars.has(x.ch)) chars.set(x.ch, x.py);
    }
    const src = [...word], out = [];
    for (let i = 0; i < src.length;) {
      let hit = 0;
      for (let len = src.length - i; len > 1 && !hit; len--) {
        const w = words.get(src.slice(i, i + len).join(''));
        if (w) { out.push(...w); hit = len; }
      }
      if (!hit) {
        const p = chars.get(src[i]);
        if (!p) return '';
        out.push(p); hit = 1;
      }
      i += hit;
    }
    return out.map((s) => s.toLowerCase()).join(' ');
  }

  /* ---------- Пропуск в предложении ---------- */

  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const cleanExample = (s) => (s || '').replace(/\*([^*]+)\*/g, '$1');

  /* {before, gap, after} или null, если слова в примере нет. */
  function findGap(card) {
    const ex = card.ex || '';
    const m = ex.match(/\*([^*]+)\*/);
    if (m) return { before: cleanExample(ex.slice(0, m.index)), gap: m[1], after: cleanExample(ex.slice(m.index + m[0].length)) };
    const w = (card.word || '').trim();
    if (!w || !ex) return null;
    const cut = (i, len) => ({ before: ex.slice(0, i), gap: ex.slice(i, i + len), after: ex.slice(i + len) });
    if (card.lang === 'zh') {
      const i = ex.indexOf(w);
      return i < 0 ? null : cut(i, w.length);
    }
    const parts = w.split(/\s+/);
    const exact = ex.match(new RegExp('(?<![\\p{L}])' + parts.map(escRe).join('\\s+') + '(?![\\p{L}])', 'iu'));
    if (exact) return cut(exact.index, exact[0].length);
    if (parts[0].length < 3) return null;
    const stem = escRe(parts[0].replace(/(e|y)$/i, ''));
    const rest = parts.slice(1).map((p) => '\\s+' + escRe(p)).join('');
    const loose = ex.match(new RegExp('(?<![\\p{L}])' + stem + '\\p{L}{0,4}' + rest + '(?![\\p{L}])', 'iu'));
    return loose ? cut(loose.index, loose[0].length) : null;
  }

  /* ---------- Повторения ---------- */

  const MIN = 60e3, DAY = 864e5;
  const dayStart = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const addDays = (t, n) => { const d = new Date(dayStart(t)); d.setDate(d.getDate() + n); return d.getTime(); };

  /* Оценки: 1 снова, 2 трудно, 3 хорошо, 4 легко. */
  function nextInterval(card, grade) {
    const ivl = card.ivl || 0, ease = card.ease || 2.5;
    if (grade === 1) return 0;
    if (!ivl) return [0, 0, 0, 1, 4][grade];
    const hard = Math.max(ivl + 1, Math.round(ivl * 1.2));
    const good = Math.max(hard + 1, Math.round(ivl * ease));
    const easy = Math.max(good + 1, Math.round(ivl * ease * 1.3));
    return Math.min(3650, [0, 0, hard, good, easy][grade]);
  }

  function schedule(card, grade, now) {
    const c = { ...card };
    const ivl = nextInterval(c, grade);
    let ease = c.ease || 2.5;
    if (c.ivl) {
      ease += [0, -0.2, -0.15, 0, 0.15][grade];
      if (grade === 1) c.lapses = (c.lapses || 0) + 1;
    }
    c.ease = Math.round(Math.min(3.5, Math.max(1.3, ease)) * 100) / 100;
    c.ivl = ivl;
    c.due = ivl ? addDays(now, ivl) : now + (grade === 1 ? MIN : 10 * MIN);
    c.reps = (c.reps || 0) + 1;
    c.seen = c.seen || now;
    c.last = now;
    return c;
  }

  function buildQueue(cards, opts, now) {
    const today = dayStart(now);
    const pool = cards.filter((c) =>
      (opts.lang === 'all' || c.lang === opts.lang) &&
      (!opts.deck || c.deck === opts.deck) &&
      (opts.mode !== 'context' || findGap(c)));
    const due = pool.filter((c) => c.seen && c.due <= now + (c.ivl ? 0 : 20 * MIN)).sort((a, b) => a.due - b.due);
    const startedToday = pool.filter((c) => c.seen >= today).length;
    const limit = Math.max(0, opts.newPerDay + (opts.extra || 0) - startedToday);
    const fresh = pool.filter((c) => !c.seen).sort((a, b) => a.added - b.added);
    return { due: due.map((c) => c.id), fresh: fresh.slice(0, limit).map((c) => c.id), freshLeft: Math.max(0, fresh.length - limit) };
  }

  /* ---------- Поля файлов ---------- */

  const CONTENT = ['lang', 'word', 'reading', 'en', 'ru', 'ex', 'exReading', 'exRu', 'deck'];
  const PROGRESS = ['due', 'ivl', 'ease', 'reps', 'lapses', 'seen', 'last'];
  const CSV_NAME = { ex: 'example', exReading: 'example_reading', exRu: 'example_ru', ivl: 'interval_days' };
  const MD_NAME = {
    lang: 'Язык', word: 'Слово', reading: 'Чтение', en: 'English', ru: 'Русский',
    ex: 'Пример', exReading: 'Чтение примера', exRu: 'Перевод примера',
  };
  const ALIASES = {
    lang: 'lang language язык',
    word: 'word слово иероглиф иероглифы hanzi chinese simplified term front китайский 汉字 单词',
    reading: 'reading чтение пиньинь pinyin transcription транскрипция ipa 拼音',
    en: 'en english английский meaning definition значение',
    ru: 'ru russian русский перевод translation back',
    ex: 'example sentence пример предложение context контекст ex 例句',
    exReading: 'example_reading example_pinyin sentence_pinyin чтение_примера пиньинь_примера exreading',
    exRu: 'example_ru example_translation sentence_translation перевод_примера exru',
    deck: 'deck колода tag tags тег теги',
    due: 'due', ivl: 'interval_days interval ivl', ease: 'ease', reps: 'reps', lapses: 'lapses', seen: 'seen', last: 'last',
  };
  const FIELD = {};
  for (const [k, v] of Object.entries(ALIASES)) for (const a of v.split(' ')) FIELD[a] = k;
  const fieldOf = (h) => FIELD[(h || '').trim().toLowerCase().replace(/[*_`]{2,}/g, '').replace(/[\s-]+/g, '_')];

  const isTime = (k) => k === 'due' || k === 'seen' || k === 'last';
  function cell(card, k) {
    const v = card[k];
    if (v == null || v === '') return '';
    if (PROGRESS.includes(k) && !card.seen) return '';
    return isTime(k) ? new Date(v).toISOString() : String(v);
  }

  /* ---------- CSV ---------- */

  function toCSV(cards, withProgress) {
    const cols = withProgress ? CONTENT.concat(PROGRESS) : CONTENT;
    const q = (s) => (/[",;\t\r\n]|^\s|\s$/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);
    const rows = [cols.map((k) => CSV_NAME[k] || k)].concat(cards.map((c) => cols.map((k) => q(cell(c, k)))));
    return '\ufeff' + rows.map((r) => r.join(',')).join('\r\n') + '\r\n';
  }

  function detectDelimiter(text) {
    const n = { ',': 0, ';': 0, '\t': 0 };
    let quoted = false;
    for (const ch of text) {
      if (ch === '"') quoted = !quoted;
      else if (!quoted && ch === '\n') { if (n[','] + n[';'] + n['\t']) break; }
      else if (!quoted && ch in n) n[ch]++;
    }
    if (n['\t']) return '\t';
    return n[';'] > n[','] ? ';' : ',';
  }

  function parseDelimited(text, d) {
    const rows = [];
    let row = [], cur = '', quoted = false;
    const endRow = () => { row.push(cur); cur = ''; if (row.some((x) => x.trim())) rows.push(row); row = []; };
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (quoted) {
        if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else quoted = false; } else cur += ch;
      } else if (ch === '"' && !cur.trim()) { quoted = true; cur = ''; }
      else if (ch === d) { row.push(cur); cur = ''; }
      else if (ch === '\n') endRow();
      else if (ch !== '\r') cur += ch;
    }
    endRow();
    return rows;
  }

  function fromCSV(text) {
    text = text.replace(/^\ufeff/, '');
    const rows = parseDelimited(text, detectDelimiter(text));
    if (!rows.length) return [];
    const head = rows[0].map(fieldOf);
    if (head.includes('word')) return rows.slice(1).map((r) => rowToCard(head, r));
    const cols = guessColumns(rows);
    return rows.map((r) => rowToCard(cols, r));
  }

  /* ---------- Markdown ---------- */

  function toMarkdown(cards, withProgress) {
    const cols = CONTENT.filter((k) => k !== 'deck').concat(withProgress ? PROGRESS : []);
    const esc = (s) => s.replace(/\\/g, '\\\\').replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
    const decks = new Map();
    for (const c of cards) { const d = c.deck || 'Без колоды'; if (!decks.has(d)) decks.set(d, []); decks.get(d).push(c); }
    let out = '# Слова и иероглифы\n';
    for (const [d, list] of decks) {
      out += `\n## ${d}\n\n| ${cols.map((k) => MD_NAME[k] || CSV_NAME[k] || k).join(' | ')} |\n|${cols.map(() => ' --- |').join('')}\n`;
      for (const c of list) out += `| ${cols.map((k) => esc(cell(c, k))).join(' | ')} |\n`;
    }
    return out;
  }

  function mdCells(line) {
    const out = [];
    let cur = '';
    const s = line.trim().replace(/^\|/, '');
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '\\' && (s[i + 1] === '|' || s[i + 1] === '\\')) cur += s[++i];
      else if (s[i] === '|') { out.push(cur); cur = ''; } else cur += s[i];
    }
    if (cur.trim()) out.push(cur);
    return out.map((c) => c.trim().replace(/<br\s*\/?>/gi, '\n'));
  }

  function fromMarkdown(text) {
    const cards = [], loose = [];
    const lines = text.replace(/^\ufeff/, '').split(/\r?\n/);
    let deck = '';
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const h = line.match(/^#{1,6}\s+(.+?)\s*#*$/);
      if (h) { deck = h[1] === 'Без колоды' ? '' : h[1]; continue; }
      if (/^\s*\|/.test(line)) {
        const block = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) block.push(lines[i++]);
        i--;
        const isRule = (l) => /^[\s|:-]+$/.test(l) && l.includes('-');
        const rows = block.filter((l) => !isRule(l)).map(mdCells);
        if (!rows.length) continue;
        let cols = rows[0].map(fieldOf), body = rows.slice(1);
        if (!cols.includes('word')) {
          body = block[1] && isRule(block[1]) ? rows.slice(1) : rows;
          if (!body.length) continue;
          cols = guessColumns(body);
        }
        for (const r of body) { const c = rowToCard(cols, r); if (!c.deck) c.deck = deck; cards.push(c); }
        continue;
      }
      const li = line.match(/^\s*(?:[-*+]|\d+[.)])\s+(.+)$/);
      if (li) {
        let s = li[1].replace(/^\[[ x]\]\s+/i, '').replace(/\*\*|__|`/g, ''), reading = '';
        s = s.replace(/^([^\s[(（][^[(（—–=:：]*?)\s*[[(（]([^\])）]+)[\])）]/, (_, w, r) => { reading = r; return w; });
        const parts = s.split(/\s+[-—–=]+\s+|\s*[—–：]\s*|:\s+/).map((x) => x.trim()).filter(Boolean);
        if (parts.length < 2 && !reading) continue;
        const c = rowToCard(guessColumns([parts]), parts);
        if (reading) c.reading = normalizeReading(reading, c.lang);
        if (!c.deck) c.deck = deck;
        loose.push(c);
      }
    }
    return cards.concat(loose);
  }

  /* ---------- Общий разбор ---------- */

  /* Файл без заголовка: понять назначение столбцов по содержимому. */
  function guessColumns(rows) {
    const sample = rows.slice(0, 30), width = Math.max(...sample.map((r) => r.length));
    const col = (i) => sample.map((r) => (r[i] || '').trim()).filter(Boolean);
    const most = (i, f) => { const c = col(i); return c.length > 0 && c.filter(f).length * 2 > c.length; };
    let word = 0;
    for (let i = 0; i < width; i++) if (most(i, isHan)) { word = i; break; }
    const zh = most(word, isHan), cols = Array(width).fill(undefined);
    cols[word] = 'word';
    const put = (i, ...names) => { const n = names.find((x) => !cols.includes(x)); if (n) cols[i] = n; };
    for (let i = 0; i < width; i++) {
      if (i === word || !col(i).length) continue;
      if (most(i, (s) => /[а-яё]/i.test(s))) put(i, 'ru', 'exRu');
      else if (most(i, isHan)) put(i, 'ex');
      else if (zh && most(i, looksPinyin)) put(i, 'reading', 'exReading');
      else if (!zh && most(i, (s) => /^[[/]|[əɪʊɔæʌɒθðʃʒŋɜɑˈ]/.test(s))) put(i, 'reading');
      else if (!zh && most(i, (s) => /[.!?]$/.test(s) && s.split(' ').length > 2)) put(i, 'ex', 'en');
      else put(i, 'en', 'ex');
    }
    return cols;
  }

  function looksPinyin(s) {
    if (!/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]|[a-zü][1-5]/i.test(s)) return false;
    return (s.match(/[\p{L}\p{M}0-5]+/gu) || []).every((r) => splitRun(r).size > 0);
  }

  function rowToCard(cols, row) {
    const c = {};
    cols.forEach((k, i) => { if (k && c[k] === undefined) c[k] = (row[i] || '').trim(); });
    for (const k of CONTENT) c[k] = c[k] || '';
    const l = c.lang.toLowerCase();
    c.lang = isHan(c.word) || /^(zh|cn|ch|кит|中)/.test(l) ? 'zh' : 'en';
    c.reading = normalizeReading(c.reading, c.lang);
    c.exReading = normalizeReading(c.exReading, c.lang);
    const p = {};
    for (const k of PROGRESS) {
      if (c[k]) { const v = isTime(k) ? Date.parse(c[k]) : Number(c[k]); if (Number.isFinite(v) && v >= 0) p[k] = v; }
      delete c[k];
    }
    if (p.seen && p.due != null) {
      Object.assign(c, { ivl: 0, ease: 2.5, reps: 1, lapses: 0, last: p.seen }, p);
      c.ease = Math.min(3.5, Math.max(1.3, c.ease));
      c.ivl = Math.min(3650, Math.round(c.ivl));
    }
    return c;
  }

  function parseFile(text, name) {
    const md = /\.(md|markdown)$/i.test(name || '') ||
      (!/\.(csv|tsv)$/i.test(name || '') && /^\s*(\||#{1,6}\s|[-*+]\s|\d+[.)]\s)/m.test(text));
    return md ? fromMarkdown(text) : fromCSV(text);
  }

  /* Excel в русской Windows сохраняет CSV в cp1251, поэтому не только UTF-8. */
  function decodeBytes(buf) {
    const b = new Uint8Array(buf);
    if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b);
    if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch (e) { return new TextDecoder('windows-1251').decode(b); }
  }

  const readingKey = (c) => {
    if (c.lang !== 'zh') return '';
    const s = splitPinyin(c.reading, [...c.word].filter(isHan).length || null);
    return s && s.length ? s.map((x) => x.base + x.tone).join('') : squash(c.reading);
  };
  const wordKey = (c) => c.lang + '|' + c.word.normalize('NFC').toLowerCase().replace(/\s+/g, ' ');

  /* Что изменится при импорте. Пустые поля файла ничего не стирают,
     прогресс берётся тот, где повторение было позже. */
  function planImport(existing, incoming) {
    const byWord = new Map();
    const index = (c) => { const k = wordKey(c); if (!byWord.has(k)) byWord.set(k, []); byWord.get(k).push(c); };
    existing.forEach(index);
    const add = [], update = new Map();
    let same = 0, bad = 0;
    for (const inc of incoming) {
      if (!inc.word || !(inc.reading || inc.en || inc.ru || inc.ex)) { bad++; continue; }
      const twins = byWord.get(wordKey(inc)) || [];
      const rk = readingKey(inc);
      // 长 cháng и 长 zhǎng — разные карточки; без чтения берём единственную подходящую
      const i = twins.findIndex((c) => !rk || !c.reading || readingKey(c) === rk);
      if (i < 0) { const c = { ...inc }; add.push(c); index(c); continue; }
      const old = twins[i], merged = { ...old };
      for (const k of CONTENT) if (inc[k]) merged[k] = inc[k];
      if (inc.last && inc.last > (old.last || 0)) for (const k of PROGRESS) merged[k] = inc[k];
      if (CONTENT.concat(PROGRESS).every((k) => (merged[k] || '') === (old[k] || ''))) { same++; continue; }
      if (add.includes(old)) { Object.assign(old, merged); same++; continue; }
      update.set(old.id, merged);
      twins[i] = merged;
    }
    return { add, update: [...update.values()], same, bad };
  }

  const Core = {
    SYLLABLES, CONTENT, PROGRESS, DAY, isHan, splitPinyin, markSyllable, normalizeReading, align, guessReading,
    plain, squash, cleanExample, findGap, dayStart, addDays, nextInterval, schedule, buildQueue,
    toCSV, fromCSV, toMarkdown, fromMarkdown, parseFile, decodeBytes, planImport,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = Core;
  else root.Core = Core;
})(typeof self !== 'undefined' ? self : this);
