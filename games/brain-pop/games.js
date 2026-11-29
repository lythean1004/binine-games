/* 두뇌 팡팡 놀이 30가지.
   각 놀이의 make(a) 는 a.ask(질문) 후 a.stage 를 채우고, 끝나면 a.done(맞음, 설명) 을 부른다.
   a.solution = () => [눌러야 할 단추들]  (자동 검사용)
   단계 a.lv : 0 꼬마, 1 어린이, 2 청소년·어른, 3 어르신 */
const R = {
  int: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  pick: arr => arr[Math.floor(Math.random() * arr.length)],
  shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
  some(arr, n) { return R.shuffle(arr).slice(0, n); }
};
const decks = {};
function draw(key, pool) { // 같은 문제가 바로 또 나오지 않게 섞어서 하나씩
  if (!decks[key] || !decks[key].length) decks[key] = R.shuffle(pool);
  return decks[key].pop();
}
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function btn(cls, text, fn) { const b = el('button', cls, text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }
const byLv = (lv, arr) => arr[lv];

/* 보기 고르기 공통. items: [{t:글자}|{node}] , ok: 정답 번호 */
function choices(a, items, ok, opt = {}) {
  const box = el('div', 'choices' + (opt.cls ? ' ' + opt.cls : ''));
  const buttons = items.map((it, i) => {
    const b = btn('choice', null, () => {
      if (a.over) return;
      b.classList.add(i === ok ? 'good' : 'bad');
      buttons[ok].classList.add('good');
      a.done(i === ok, opt.explain || (i === ok ? '' : (items[ok].label ? '정답: ' + items[ok].label : '')));
    });
    b.dataset.key = i + 1;
    if (it.node) b.appendChild(it.node); else b.textContent = it.t;
    box.appendChild(b);
    return b;
  });
  a.stage.appendChild(box);
  a.solution = () => [buttons[ok]];
  return buttons;
}
/* 글자 보기: 정답 + 오답들을 섞는다 */
function textChoices(a, right, wrongs, opt = {}) {
  const list = R.shuffle([right, ...wrongs]);
  choices(a, list.map(t => ({ t: String(t), label: String(t) })), list.indexOf(right), opt);
}
function numberWrongs(ans, n = 3, min = 0) {
  const set = new Set();
  const near = [1, -1, 2, -2, 10, -10, 3, -3, 4, 5];
  for (const d of R.shuffle(near.slice(0, ans >= 10 ? 6 : 4)).concat(near, [6, 7, 8, 9])) {
    if (set.size >= n) break;
    if (ans + d >= min) set.add(ans + d);
  }
  return [...set];
}
function bigText(a, text, cls) { const d = el('div', 'big ' + (cls || ''), text); a.stage.appendChild(d); return d; }

/* 흩뿌리기: cols×rows 칸에 조금씩 흔들어 놓는다 (겹치지 않음) */
function scene(cols, rows, ratio) {
  const s = el('div', 'scene');
  s.style.aspectRatio = ratio;
  s.cell = (i, j = 0.12) => ({
    x: ((i % cols) + 0.5 + (Math.random() - 0.5) * j * 2) / cols * 100,
    y: (Math.floor(i / cols) + 0.5 + (Math.random() - 0.5) * j * 2) / rows * 100
  });
  s.put = (emoji, pos, size, rot = 0, fn) => {
    const b = btn('item', emoji, fn);
    b.style.left = pos.x + '%'; b.style.top = pos.y + '%';
    b.style.fontSize = size + 'cqw';
    b.style.transform = `translate(-50%,-50%) rotate(${rot}deg)`;
    s.appendChild(b); return b;
  };
  return s;
}

const PLACES = [
  { name: '숲속', items: ['🌳','🌲','🍄','🌼','🍃','🐿️','🦔','🐛','🌰','🪵','🐌','🌷','🐞','🦋','🍂','🪨','🐸','🌿'] },
  { name: '바닷속', items: ['🐠','🐟','🐡','🐙','🦀','🐚','🦐','🐳','🐬','🦑','🪸','⚓','🫧','🐢','🦞','🦈','🌊','⛵'] },
  { name: '부엌', items: ['🍳','🥄','🍴','🥕','🍅','🥦','🍞','🧀','🥚','🍲','🫖','☕','🧂','🍎','🥒','🧅','🥛','🍽️'] },
  { name: '장난감 방', items: ['🧸','🪀','🎈','🚂','🧩','🪁','🎲','🤖','🛹','🎨','📚','🥁','🚗','⚽','🪆','🎺','🖍️','🎀'] }
];
const HIDE = ['🔑','👓','🧦','⏰','💍','🎩','✂️','🪙','🕯️','🔔','🌂','🧤','📌','🪥','🔦','🧲'];

const GAMES = [];
const G = (id, cat, emoji, name, make, opt = {}) => GAMES.push(Object.assign({ id, cat, emoji, name, make, min: 0, time: 1 }, opt));

/* ───────── 찾기 ───────── */
G('hidden', '찾기', '🔍', '숨은그림찾기', a => {
  const [cols, rows, n] = byLv(a.lv, [[5, 5, 2], [7, 7, 3], [8, 9, 4], [6, 7, 3]]);
  const place = R.pick(PLACES), targets = R.some(HIDE, n);
  a.ask(`${place.name}에 숨은 물건 ${n}개를 찾아 눌러요`);
  const list = el('div', 'targets');
  const tags = targets.map(t => { const s = el('span', 'tag', t); list.appendChild(s); return s; });
  const s = scene(cols, rows, `${cols}/${rows}`);
  const spots = R.some([...Array(cols * rows).keys()], n);
  let found = 0, miss = 0; const hit = [];
  for (let i = 0; i < cols * rows; i++) {
    const k = spots.indexOf(i);
    const emoji = k >= 0 ? targets[k] : R.pick(place.items);
    const b = s.put(emoji, s.cell(i), 100 / cols * (0.62 + Math.random() * 0.14), R.int(-25, 25), () => {
      if (a.over || b.classList.contains('found')) return;
      if (k >= 0) {
        b.classList.add('found'); tags[k].classList.add('got');
        a.good(); if (++found === n) a.done(true);
      } else {
        a.miss(b);
        if (++miss >= 4) { hit.forEach(h => h.classList.add('found')); a.done(false, '노란 동그라미가 숨은 물건이에요'); }
      }
    });
    if (k >= 0) hit[k] = b;
  }
  a.stage.append(list, s, el('p', 'small', '잘못 누르면 4번까지만 괜찮아요'));
  a.solution = () => hit;
}, { time: 2 });

G('diff', '찾기', '👀', '틀린그림찾기', a => {
  const [cols, rows, n] = byLv(a.lv, [[3, 2, 2], [4, 3, 4], [5, 4, 5], [4, 3, 3]]);
  const place = R.pick(PLACES);
  a.ask(`두 그림에서 다른 곳 ${n}군데를 찾아요 (아무 쪽이나 눌러요)`);
  const total = cols * rows;
  const base = scene(cols, rows, '1');
  const items = [...Array(total).keys()].map(i => ({ e: R.pick(place.items), pos: base.cell(i, 0.1), size: 100 / cols * 0.55, rot: R.int(-12, 12) }));
  const changed = R.some([...Array(total).keys()], n);
  const kinds = R.shuffle(['swap', 'swap', 'gone', 'size', 'swap', 'gone']);
  const other = items.map(it => Object.assign({}, it));
  changed.forEach((i, k) => {
    const kind = kinds[k % kinds.length];
    if (kind === 'swap') other[i].e = R.pick(place.items.filter(e => e !== items[i].e));
    else if (kind === 'gone') other[i].e = '';
    else other[i].size = items[i].size * (a.lv === 2 ? 0.62 : 0.55);
  });
  const panels = [], marks = [[], []]; let found = new Set(), miss = 0;
  const count = el('p', 'small');
  const update = () => count.textContent = `찾은 곳 ${found.size} / ${n}  ·  틀린 기회 ${4 - miss}번`;
  [items, other].forEach((data, p) => {
    const s = scene(cols, rows, `${cols}/${rows}`); s.classList.add('panel');
    data.forEach((it, i) => {
      const hot = btn('hot', null, () => {
        if (a.over || found.has(i)) return;
        if (changed.includes(i)) {
          found.add(i); marks.forEach(m => m[i].classList.add('found')); a.good(); update();
          if (found.size === n) a.done(true);
        } else {
          a.miss(hot); miss++; update();
          if (miss >= 4) { changed.forEach(c => marks.forEach(m => m[c].classList.add('found'))); a.done(false, '동그라미 친 곳이 달라요'); }
        }
      });
      hot.style.cssText = `left:${(i % cols) / cols * 100}%;top:${Math.floor(i / cols) / rows * 100}%;width:${100 / cols}%;height:${100 / rows}%`;
      const pic = el('span', 'pic', it.e);
      pic.style.fontSize = it.size + 'cqw';
      pic.style.left = ((it.pos.x - (i % cols) / cols * 100) * cols) + '%';
      pic.style.top = ((it.pos.y - Math.floor(i / cols) / rows * 100) * rows) + '%';
      pic.style.transform = `translate(-50%,-50%) rotate(${it.rot}deg)`;
      hot.appendChild(pic); s.appendChild(hot); marks[p][i] = hot;
    });
    panels.push(s);
  });
  update();
  const wrap = el('div', 'twopanel'); wrap.append(...panels);
  a.stage.append(wrap, count);
  a.solution = () => changed.map(i => marks[0][i]);
}, { time: 2.5 });

const ODD = [
  [['🐶','🐱'],['🍎','🍌'],['⭐','🌙'],['🚗','🚌'],['🐸','🐷'],['⚽','🏀']],
  [['🍎','🍅'],['🐵','🐒'],['🌲','🌳'],['🚗','🚕'],['🐰','🐭'],['🌸','🌺'],['🍊','🍑']],
  [['맘','밤'],['우','유'],['6','9'],['O','Q'],['己','已'],['댜','다'],['🌕','🌝'],['😀','😃'],['곰','공'],['8','B']]
];
G('odd', '찾기', '🧐', '다른 하나 찾기', a => {
  const n = byLv(a.lv, [3, 5, 7, 4]);
  const pool = a.lv === 3 ? ODD[1] : ODD[a.lv];
  let [x, y] = draw('odd' + a.lv, pool); if (Math.random() < 0.5) [x, y] = [y, x];
  a.ask('하나만 달라요. 어디에 있을까요?');
  const at = R.int(0, n * n - 1);
  const items = [...Array(n * n).keys()].map(i => ({ t: i === at ? y : x }));
  const grid = choices(a, items, at, { cls: 'grid' });
  grid[0].parentNode.style.gridTemplateColumns = `repeat(${n},1fr)`;
  grid[0].parentNode.style.setProperty('--fs', (52 / n) + 'cqw');
});

const MANY = ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🦆','🦉','🐴','🦄','🐝','🦋','🐌','🐞','🐢','🐍','🐙','🦀','🐠','🐳','🐘','🦒','🦓','🐊','🐫','🦘','🐿️','🦔','🍎','🍌','🍇','🍓','🍉','🍒','🥝','🍍','🥕','🌽','🍔','🍕','🍩','🍪','🍦','⚽','🏀','🎈','🎁','🚗','🚀','⛵','🎸','🔔','🔑','☂️','🌻'];
G('twin', '찾기', '👯', '짝꿍 찾기', a => {
  const [cols, rows] = byLv(a.lv, [[3, 4], [5, 5], [6, 7], [4, 5]]);
  a.ask('똑같은 그림이 딱 두 개 있어요. 둘 다 눌러요');
  const total = cols * rows, set = R.some(MANY, total - 1), pair = set[0];
  const deck = R.shuffle([...set, pair]);
  const s = scene(cols, rows, `${cols}/${rows}`);
  let got = 0, miss = 0; const ans = [];
  deck.forEach((e, i) => {
    const b = s.put(e, s.cell(i, 0.08), 100 / cols * 0.62, R.int(-15, 15), () => {
      if (a.over || b.classList.contains('found')) return;
      if (e === pair) { b.classList.add('found'); a.good(); if (++got === 2) a.done(true); }
      else { a.miss(b); if (++miss >= 3) { ans.forEach(x => x.classList.add('found')); a.done(false, '동그라미가 짝꿍이에요'); } }
    });
    if (e === pair) ans.push(b);
  });
  a.stage.append(s);
  a.solution = () => ans;
}, { time: 1.5 });

G('count', '찾기', '🔢', '몇 개일까?', a => {
  const kinds = R.some(['🍓','🍋','🍇','🐥','🐟','⭐','🎈','🌼','🍪','🐞'], byLv(a.lv, [2, 3, 4, 3]));
  const [lo, hi] = byLv(a.lv, [[2, 5], [4, 8], [6, 11], [3, 7]]);
  const counts = kinds.map(() => R.int(lo, hi));
  const list = R.shuffle(kinds.flatMap((k, i) => Array(counts[i]).fill(k)));
  const cols = 7, rows = Math.max(5, Math.ceil(list.length / 6));
  const spots = R.some([...Array(cols * rows).keys()], list.length);
  const s = scene(cols, rows, `${cols}/${rows}`);
  list.forEach((e, i) => s.put(e, s.cell(spots[i]), 9.5, R.int(-30, 30)).tabIndex = -1);
  a.ask(`${kinds[0]} 는 모두 몇 개일까요?`, '그림 속에서 이 친구는 모두 몇 개일까요?');
  a.stage.append(s);
  textChoices(a, counts[0], numberWrongs(counts[0], 3, 1), { cls: 'four' });
});

/* ───────── 기억 ───────── */
G('cards', '기억', '🃏', '카드 짝 맞추기', a => {
  const [pairs, cols, limit] = byLv(a.lv, [[3, 3, 8], [6, 4, 8], [8, 4, 10], [4, 4, 8]]);
  a.ask(`같은 그림 짝을 모두 맞춰요`);
  const faces = R.some(MANY, pairs), deck = R.shuffle([...faces, ...faces]);
  const box = el('div', 'board'); box.style.gridTemplateColumns = `repeat(${cols},1fr)`;
  const info = el('p', 'small');
  let open = [], left = pairs, miss = 0, lock = true;
  const update = () => info.textContent = `틀려도 되는 횟수 ${Math.max(0, limit - miss)}번`;
  const cards = deck.map(e => {
    const b = btn('card open', e, () => {
      if (a.over || lock || b.classList.contains('open')) return;
      b.classList.add('open'); b.textContent = e; open.push(b); a.click();
      if (open.length < 2) return;
      const [p, q] = open; open = [];
      if (p.dataset.e === q.dataset.e) {
        p.classList.add('matched'); q.classList.add('matched'); a.good();
        if (--left === 0) a.done(true);
      } else {
        lock = true; miss++; update();
        a.later(750, () => { [p, q].forEach(c => { c.classList.remove('open'); c.textContent = '❔'; }); lock = false; if (miss >= limit) a.done(false, '조금만 더 기억해 봐요'); });
      }
    });
    b.dataset.e = e; box.appendChild(b); return b;
  });
  update();
  a.stage.append(box, info);
  a.hold();
  a.later(byLv(a.lv, [2500, 2500, 2200, 3500]), () => {
    cards.forEach(c => { c.classList.remove('open'); c.textContent = '❔'; }); lock = false; a.start();
  });
  a.solution = () => faces.flatMap(f => cards.filter(c => c.dataset.e === f));
}, { time: 2.5 });

G('simon', '기억', '🎵', '순서 따라 누르기', a => {
  const len = byLv(a.lv, [3, 4, 6, 3]);
  a.ask('불이 켜지는 순서를 잘 보고 똑같이 눌러요');
  const info = el('div', 'phase', '잘 보세요 👀');
  const box = el('div', 'pads');
  const seq = []; while (seq.length < len) { const n = R.int(0, 3); if (seq[seq.length - 1] !== n) seq.push(n); }
  let step = 0, ready = false;
  const lit = (b, i) => { b.classList.add('lit'); a.note(i); a.later(380, () => b.classList.remove('lit')); };
  const pads = ['🍎','🍋','🍀','💧'].map((e, i) => {
    const b = btn('pad p' + i, e, () => {
      if (a.over || !ready) return;
      lit(b, i);
      if (seq[step] !== i) return a.done(false, '순서: ' + seq.map(n => ['🍎','🍋','🍀','💧'][n]).join(' '));
      if (++step === len) a.done(true);
    });
    b.dataset.key = i + 1; box.appendChild(b); return b;
  });
  a.stage.append(info, box);
  a.hold();
  const gap = byLv(a.lv, [900, 750, 600, 900]);
  seq.forEach((n, k) => a.later(900 + k * gap, () => lit(pads[n], n)));
  a.later(900 + len * gap, () => { ready = true; info.textContent = '이제 눌러요 ☝️'; a.start(); });
  a.solution = () => seq.map(n => pads[n]);
});

G('vanish', '기억', '🫥', '사라진 것 찾기', a => {
  const n = byLv(a.lv, [3, 6, 9, 4]);
  a.ask('그림을 잘 기억하세요. 곧 하나가 사라져요!');
  const set = R.some(MANY, n + 3), shown = set.slice(0, n), gone = R.pick(shown);
  const box = el('div', 'showrow');
  shown.forEach(e => box.appendChild(el('span', null, e)));
  const info = el('div', 'phase', '기억하는 중… 🧠');
  a.stage.append(info, box);
  a.hold();
  a.later(byLv(a.lv, [3500, 4000, 4500, 5000]), () => {
    info.textContent = '❓ 무엇이 사라졌을까요?';
    box.textContent = '';
    R.shuffle(shown.filter(e => e !== gone)).forEach(e => box.appendChild(el('span', null, e)));
    textChoices(a, gone, R.some(set.slice(n), 3), { cls: 'four emoji' });
    a.start();
  });
});

G('spots', '기억', '💡', '위치 기억하기', a => {
  const [n, k] = byLv(a.lv, [[3, 2], [4, 5], [5, 7], [3, 3]]);
  a.ask('노랗게 켜지는 칸의 위치를 기억했다가 눌러요');
  const info = el('div', 'phase', '기억하는 중… 🧠');
  const box = el('div', 'board tiles'); box.style.gridTemplateColumns = `repeat(${n},1fr)`;
  const lit = new Set(R.some([...Array(n * n).keys()], k));
  let ready = false, got = 0, miss = 0;
  const cells = [...Array(n * n).keys()].map(i => {
    const b = btn('tile', '', () => {
      if (a.over || !ready || b.classList.contains('on') || b.classList.contains('no')) return;
      if (lit.has(i)) { b.classList.add('on'); a.good(); if (++got === k) a.done(true); }
      else { b.classList.add('no'); a.miss(b); if (++miss >= 2) { lit.forEach(j => cells[j].classList.add('on')); a.done(false, '노란 칸이 정답이에요'); } }
    });
    box.appendChild(b); return b;
  });
  a.stage.append(info, box);
  a.hold();
  a.later(600, () => lit.forEach(i => cells[i].classList.add('on')));
  a.later(600 + byLv(a.lv, [2000, 2200, 2500, 2800]), () => {
    cells.forEach(c => c.classList.remove('on')); ready = true; info.textContent = `이제 ${k}칸을 눌러요 (1번은 틀려도 괜찮아요)`; a.start();
  });
  a.solution = () => [...lit].map(i => cells[i]);
});

G('digits', '기억', '🔁', '숫자 기억하기', a => {
  const len = byLv(a.lv, [3, 4, 5, 3]), back = a.lv === 1 || a.lv === 2;
  a.ask(back ? '숫자를 기억했다가 거꾸로 눌러요' : '숫자를 기억했다가 똑같이 눌러요');
  const nums = []; while (nums.length < len) { const d = R.int(1, 9); if (!nums.includes(d)) nums.push(d); }
  const want = back ? nums.slice().reverse() : nums;
  const screen = el('div', 'big digits', nums.join(' '));
  const pad = el('div', 'keypad');
  let typed = [], ready = false;
  const keys = [1,2,3,4,5,6,7,8,9].map(d => {
    const b = btn('key', String(d), () => {
      if (a.over || !ready) return;
      a.note(d % 4); typed.push(d); screen.textContent = typed.join(' ');
      if (want[typed.length - 1] !== d) return a.done(false, '정답: ' + want.join(' '));
      if (typed.length === len) a.done(true);
    });
    b.dataset.key = d; pad.appendChild(b); return b;
  });
  a.stage.append(screen, pad);
  a.hold();
  a.later(1000 + len * byLv(a.lv, [900, 700, 600, 1000]), () => { ready = true; screen.textContent = back ? '거꾸로 ⬅️' : '똑같이 ➡️'; a.start(); });
  a.solution = () => want.map(d => keys[d - 1]);
});

/* ───────── 수 ───────── */
G('math', '수', '➕', '번개 암산', a => {
  let q, ans;
  if (a.lv === 0) {
    const x = R.int(1, 5), y = R.int(1, 4), f = R.pick(['🍎','🍓','🍪','🐥']);
    ans = x + y; a.ask('모두 몇 개일까요?');
    bigText(a, `${f.repeat(x)} ➕ ${f.repeat(y)}`, 'fruit');
  } else {
    if (a.lv === 1) {
      const t = R.int(0, 2);
      if (t === 0) { const x = R.int(15, 68), y = R.int(13, 29); q = `${x} + ${y}`; ans = x + y; }
      else if (t === 1) { const x = R.int(41, 95), y = R.int(13, 39); q = `${x} − ${y}`; ans = x - y; }
      else { const x = R.int(3, 9), y = R.int(3, 9); q = `${x} × ${y}`; ans = x * y; }
    } else if (a.lv === 2) {
      const t = R.int(0, 2);
      if (t === 0) { const x = R.int(6, 14), y = R.int(4, 9), z = R.int(11, 49); q = `${x} × ${y} + ${z}`; ans = x * y + z; }
      else if (t === 1) { const x = R.int(12, 39), y = R.int(11, 29), z = R.int(3, 6); q = `(${x} + ${y}) × ${z}`; ans = (x + y) * z; }
      else { const d = R.int(4, 9), m = R.int(12, 25), z = R.int(5, 20); q = `${d * m} ÷ ${d} − ${z}`; ans = m - z; }
    } else {
      const x = R.int(21, 59), y = R.int(11, 29), plus = Math.random() < 0.5; q = plus ? `${x} + ${y}` : `${x} − ${y}`; ans = plus ? x + y : x - y;
    }
    a.ask('계산해 보세요'); bigText(a, q + ' = ?');
  }
  textChoices(a, ans, numberWrongs(ans, 3, a.lv === 2 ? -20 : 0), { cls: 'four' });
});

function calc(nums, ops) { // 곱셈·나눗셈 먼저
  const n = [nums[0]], o = [];
  ops.forEach((op, i) => {
    if (op === '×') n[n.length - 1] *= nums[i + 1];
    else if (op === '÷') n[n.length - 1] /= nums[i + 1];
    else { o.push(op); n.push(nums[i + 1]); }
  });
  return o.reduce((s, op, i) => op === '+' ? s + n[i + 1] : s - n[i + 1], n[0]);
}
G('operator', '수', '✖️', '빈칸 기호 넣기', a => {
  const OPS = ['+','−','×','÷'];
  const two = a.lv === 2;
  const combos = two ? OPS.flatMap(x => OPS.map(y => [x, y])) : OPS.map(x => [x]);
  for (;;) {
    const ops = R.pick(combos);
    let nums = two ? [R.int(2, 12), R.int(2, 9), R.int(2, 9)] : [R.int(2, a.lv === 3 ? 12 : 20), R.int(2, 9)];
    if (ops[0] === '÷') nums[0] = nums[1] * R.int(2, 9);
    const r = calc(nums, ops);
    if (!Number.isInteger(r) || r < 0) continue;
    const same = combos.filter(c => calc(nums, c) === r);
    if (same.length !== 1) continue;
    a.ask('□ 안에 들어갈 기호는 무엇일까요?');
    bigText(a, two ? `${nums[0]} □ ${nums[1]} □ ${nums[2]} = ${r}` : `${nums[0]} □ ${nums[1]} = ${r}`);
    const label = c => c.join('  ,  ');
    const wrongs = two ? R.some(combos.filter(c => c !== ops), 3) : combos.filter(c => c !== ops);
    textChoices(a, label(ops), wrongs.map(label), { cls: 'four' });
    return;
  }
}, { min: 1 });

G('sequence', '수', '📈', '숫자 규칙 찾기', a => {
  let s;
  const run = (start, f, n = 6) => { const out = [start]; while (out.length < n) out.push(f(out[out.length - 1], out.length - 1)); return out; };
  if (a.lv === 0) { const k = R.pick([1, 1, 2]); s = run(R.int(1, 5), v => v + k, 5); }
  else if (a.lv === 1) s = R.pick([() => { const k = R.int(3, 9); return run(R.int(1, 20), v => v + k); }, () => { const k = R.int(3, 7); return run(R.int(50, 90), v => v - k); }, () => run(R.int(1, 5), v => v * 2)])();
  else if (a.lv === 2) s = R.pick([
    () => { const x = R.int(1, 9), d = R.int(1, 4); return run(x, (v, i) => v + d + i); },
    () => { const p = R.int(4, 9), m = R.int(1, 3); return run(R.int(5, 15), (v, i) => i % 2 ? v - m : v + p, 7); },
    () => { const f = [R.int(1, 3), R.int(2, 5)]; while (f.length < 6) f.push(f[f.length - 1] + f[f.length - 2]); return f; },
    () => run(R.int(1, 4), v => v * 3, 5),
    () => { const b = R.int(1, 4); return [0, 1, 2, 3, 4, 5].map(i => (i + b) * (i + b)); },
    () => run(R.int(2, 6), v => v * 2 + 1)
  ])();
  else { const k = R.pick([2, 3, 5, 10]); s = run(R.int(1, 12), v => v + k); }
  const ans = s[s.length - 1];
  a.ask('규칙을 찾아 ? 에 들어갈 수를 고르세요');
  bigText(a, s.slice(0, -1).join('  ') + '  ?', 'seq');
  textChoices(a, ans, numberWrongs(ans, 3, 0), { cls: 'four' });
});

G('ascend', '수', '👆', '작은 수부터 누르기', a => {
  const [n, cols] = byLv(a.lv, [[6, 3], [16, 4], [25, 5], [12, 4]]);
  const nums = a.lv === 2 ? R.some([...Array(90).keys()].map(i => i + 1), n) : [...Array(n).keys()].map(i => i + 1);
  const order = nums.slice().sort((x, y) => x - y);
  a.ask('가장 작은 수부터 차례대로 모두 눌러요');
  const box = el('div', 'board'); box.style.gridTemplateColumns = `repeat(${cols},1fr)`;
  const map = {}; let k = 0, miss = 0;
  R.shuffle(nums).forEach(v => {
    const b = btn('card num', String(v), () => {
      if (a.over || b.classList.contains('matched')) return;
      if (v === order[k]) { b.classList.add('matched'); a.click(); if (++k === n) a.done(true); }
      else { a.miss(b); if (++miss >= 4) a.done(false, `다음 차례는 ${order[k]} 였어요`); }
    });
    map[v] = b; box.appendChild(b);
  });
  a.stage.append(box);
  a.solution = () => order.map(v => map[v]);
}, { time: 1.5 });

G('balance', '수', '⚖️', '무게 비교', a => {
  const count = byLv(a.lv, [2, 3, 4, 3]);
  const rank = R.some(['🐶','🐱','🐰','🐻','🐷','🐵','🐸','🐼','🦊'], count); // 앞이 더 무거움
  const scales = [];
  for (let i = 0; i < count - 1; i++) scales.push([rank[i], rank[i + 1]]);
  const heavy = a.lv === 0 || Math.random() < 0.6;
  a.ask(heavy ? '저울을 보고, 가장 무거운 친구를 고르세요' : '저울을 보고, 가장 가벼운 친구를 고르세요');
  const wrap = el('div', 'scales');
  R.shuffle(scales).forEach(([h, l]) => {
    const flip = Math.random() < 0.5;
    const sc = el('div', 'scale ' + (flip ? 'right' : 'left'));
    const beam = el('div', 'beam');
    beam.append(el('span', 'pan', flip ? l : h), el('span', 'pan', flip ? h : l));
    sc.append(beam, el('div', 'stand', '▲'));
    wrap.appendChild(sc);
  });
  a.stage.append(wrap);
  const ans = heavy ? rank[0] : rank[count - 1];
  textChoices(a, ans, rank.filter(x => x !== ans), { cls: 'four emoji', explain: `무거운 순서: ${rank.join(' > ')}` });
});

function clockSVG(h, m) {
  const pt = (deg, r) => [100 + r * Math.sin(deg * Math.PI / 180), 100 - r * Math.cos(deg * Math.PI / 180)];
  let s = '<circle cx="100" cy="100" r="94" fill="#fff" stroke="#6a4bd6" stroke-width="7"/>';
  for (let i = 1; i <= 12; i++) { const [x, y] = pt(i * 30, 74); s += `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="18" fill="#2d2350">${i}</text>`; }
  const [hx, hy] = pt((h % 12) * 30 + m / 2, 46), [mx, my] = pt(m * 6, 66);
  s += `<line x1="100" y1="100" x2="${hx}" y2="${hy}" stroke="#2d2350" stroke-width="8" stroke-linecap="round"/><line x1="100" y1="100" x2="${mx}" y2="${my}" stroke="#ff5f8f" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="100" r="6" fill="#2d2350"/>`;
  return `<svg class="clock" viewBox="0 0 200 200">${s}</svg>`;
}
const timeText = t => { t = ((t % 720) + 720) % 720; const h = Math.floor(t / 60) || 12, m = t % 60; return m ? `${h}시 ${m}분` : `${h}시`; };
G('clock', '수', '🕐', '시계 읽기', a => {
  const step = byLv(a.lv, [60, 5, 5, 30]);
  const t = R.int(0, 720 / step - 1) * step;
  const add = a.lv === 2 ? R.pick([25, 35, 40, 50, 75, 90]) : 0;
  const ans = t + add;
  a.ask(add ? `이 시각에서 ${add}분 뒤는 몇 시일까요?` : '지금 몇 시일까요?');
  const d = el('div'); d.innerHTML = clockSVG(Math.floor(t / 60), t % 60); a.stage.appendChild(d);
  const offs = R.some(a.lv === 0 ? [60, -60, 120, -120, 180] : a.lv === 3 ? [60, -60, 30, -30, 90] : [60, -60, 5, -5, 10, -10, 30], 6);
  const wrongs = [...new Set(offs.map(o => timeText(ans + o)))].filter(x => x !== timeText(ans)).slice(0, 3);
  textChoices(a, timeText(ans), wrongs, { cls: 'four' });
});

/* ───────── 말 ───────── */
function quiz(a, key, levels, title) {
  const pool = a.lv === 3 ? levels[1].concat(levels[2]) : levels[a.lv];
  const [q, right, ...wrong] = draw(key + a.lv, pool);
  if (title) { a.ask(title, title + ' ' + q); bigText(a, q, 'qtext'); } else a.ask(q);
  textChoices(a, right, wrong);
}
G('nonsense', '말', '🤪', '넌센스 퀴즈', a => quiz(a, 'non', DATA.nonsense, '😜 넌센스! 잘 생각해 보세요'));
G('trivia', '말', '📚', '상식 퀴즈', a => quiz(a, 'tri', DATA.trivia));

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const initials = w => [...w].map(c => { const n = c.charCodeAt(0) - 0xac00; return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c; }).join('');
G('chosung', '말', '🔤', '초성 퀴즈', a => {
  const lists = DATA.chosung;
  const pool = a.lv === 3 ? lists[1].concat(lists[2]) : lists[a.lv];
  const [word, hint] = draw('cho' + a.lv, pool);
  const others = lists.flat().map(x => x[0]).filter(w => w.length === word.length && initials(w) !== initials(word));
  const first = others.filter(w => initials(w)[0] === initials(word)[0]);
  const wrongs = [...new Set([...R.some(first, 2), ...R.some(others, 6)])].slice(0, 3);
  a.ask(`초성을 보고 낱말을 맞혀요. 힌트: ${hint}`);
  bigText(a, initials(word), 'cho');
  textChoices(a, word, wrongs, { cls: 'four' });
}, { min: 1 });

G('proverb', '말', '📜', '속담 빈칸', a => {
  const [q, right, ...wrong] = draw('pro', DATA.proverb);
  a.ask('빈칸에 알맞은 말을 고르세요', '빈칸에 알맞은 말은? ' + q.replace('___', '무엇'));
  bigText(a, q.replace('___', '◯◯'), 'qtext');
  textChoices(a, right, wrong, { cls: 'four', explain: q.replace('___', `「${right}」`) });
}, { min: 1 });

G('scramble', '말', '🔀', '글자 순서 맞추기', a => {
  const lists = DATA.scramble;
  const pool = a.lv === 2 ? lists[2] : a.lv === 3 ? lists[1] : a.lv === 1 ? lists[1] : lists[0];
  const word = draw('scr' + a.lv, pool), chars = [...word];
  let mixed; do mixed = R.shuffle(chars); while (mixed.join('') === word);
  a.ask('섞인 글자를 차례대로 눌러 낱말을 만들어요');
  const out = el('div', 'slots');
  const slots = chars.map(() => { const s = el('span', 'slot', ''); out.appendChild(s); return s; });
  const box = el('div', 'letters');
  let k = 0, miss = 0;
  const buttons = mixed.map(c => {
    const b = btn('key', c, () => {
      if (a.over || b.disabled) return;
      if (c === chars[k]) { slots[k].textContent = c; b.disabled = true; a.click(); if (++k === chars.length) a.done(true); }
      else { a.miss(b); if (++miss >= 3) a.done(false, '정답: ' + word); }
    });
    box.appendChild(b); return b;
  });
  a.stage.append(out, box, el('p', 'small', '첫 글자부터 눌러요 · 3번 틀리면 끝'));
  a.solution = () => { const used = new Set(); return chars.map(c => { const b = buttons.find(x => x.textContent === c && !used.has(x)); used.add(b); return b; }); };
}, { min: 1 });

G('opposite', '말', '🔄', '반대말 찾기', a => {
  const pool = a.lv === 3 ? DATA.opposite[1].concat(DATA.opposite[2]) : DATA.opposite[a.lv];
  const [w, right, ...wrong] = draw('opp' + a.lv, pool);
  a.ask(`'${w}'의 반대말은 무엇일까요?`);
  bigText(a, `${w} ↔ ?`);
  textChoices(a, right, wrong, { cls: 'four' });
});

/* ───────── 생각 ───────── */
G('pattern', '생각', '🧩', '그림 규칙', a => {
  const sym = R.some(['🔴','🟦','⭐','🔺','💚','🟨','🌙','🍀'], 4);
  const forms = byLv(a.lv, [['AB'], ['AAB', 'ABC', 'AABB', 'ABB'], ['ABAC', 'AABBC', 'ABCB', 'AABCC', 'grow'], ['AB', 'ABC', 'AAB']]);
  const form = R.pick(forms);
  let seq;
  if (form === 'grow') { seq = []; for (let i = 1; i <= 4; i++) seq.push(...Array(i).fill(sym[0]), sym[1]); seq = seq.slice(0, R.int(10, 13)); }
  else { const unit = [...form].map(c => sym['ABC'.indexOf(c)]); seq = []; for (let i = 0; seq.length < unit.length * 2 + R.int(1, unit.length); i++) seq.push(unit[i % unit.length]); }
  const ans = seq.pop();
  a.ask('규칙을 보고 ? 에 올 그림을 고르세요');
  const row = el('div', 'showrow small-emoji');
  seq.forEach(e => row.appendChild(el('span', null, e)));
  row.appendChild(el('span', 'qmark', '?'));
  a.stage.appendChild(row);
  textChoices(a, ans, sym.filter(e => e !== ans), { cls: 'four emoji' });
});

const norm = cells => { const mx = Math.min(...cells.map(c => c[0])), my = Math.min(...cells.map(c => c[1])); return cells.map(([x, y]) => [x - mx, y - my]).sort((p, q) => p[0] - q[0] || p[1] - q[1]); };
const key = cells => norm(cells).join(';');
const rot = cells => cells.map(([x, y]) => [-y, x]);
const mirror = cells => cells.map(([x, y]) => [-x, y]);
const turns = cells => { const out = [cells]; for (let i = 0; i < 3; i++) out.push(rot(out[i])); return out.map(norm); };
function poly(n) {
  const cells = [[0, 0]];
  while (cells.length < n) {
    const [x, y] = R.pick(cells), [dx, dy] = R.pick([[1, 0], [-1, 0], [0, 1], [0, -1]]);
    if (!cells.some(c => c[0] === x + dx && c[1] === y + dy)) cells.push([x + dx, y + dy]);
  }
  return norm(cells);
}
function chiral(n) { // 네 방향이 모두 다르고, 뒤집은 모양은 돌려도 같아지지 않는 조각
  for (;;) {
    const p = poly(n), t = turns(p).map(key);
    if (new Set(t).size === 4 && !t.includes(key(mirror(p)))) return p;
  }
}
function shapeSVG(cells) {
  const n = norm(cells), w = Math.max(...n.map(c => c[0])) + 1, h = Math.max(...n.map(c => c[1])) + 1, size = Math.max(w, h, 3);
  const ox = (size - w) / 2, oy = (size - h) / 2;
  const d = el('div', 'shape');
  d.innerHTML = `<svg viewBox="0 0 ${size} ${size}">${n.map(([x, y]) => `<rect x="${x + ox + 0.03}" y="${y + oy + 0.03}" width="0.94" height="0.94" rx="0.12" fill="#7c5ce0"/>`).join('')}</svg>`;
  return d;
}
G('rotate', '생각', '🌀', '모양 돌리기', a => {
  const base = chiral(byLv(a.lv, [4, 5, 6, 4]));
  const t = turns(base);
  const right = t[R.int(1, 3)];
  let wrongs;
  if (a.lv === 0) {
    const seen = new Set(t.map(key)); wrongs = [];
    while (wrongs.length < 3) { const p = poly(4); if (!seen.has(key(p))) { turns(p).forEach(q => seen.add(key(q))); wrongs.push(p); } }
  } else wrongs = R.some(turns(mirror(base)), 3);
  a.ask(a.lv === 0 ? '위 모양을 돌리면 어떤 것이 될까요?' : '위 모양을 돌려서 만들 수 있는 것은? (뒤집기는 안 돼요)');
  const top = el('div', 'sample'); top.appendChild(shapeSVG(base)); a.stage.appendChild(top);
  const list = R.shuffle([right, ...wrongs]);
  choices(a, list.map(c => ({ node: shapeSVG(c) })), list.indexOf(right), { cls: 'four' });
});

G('shadow', '생각', '👤', '그림자 맞추기', a => {
  const pool = byLv(a.lv, [
    ['🐘','🦒','🐍','🐢','✈️','🌵','🍌','☂️','🦋','⭐','🚲','🍇'],
    ['🐕','🐈','🐇','🐎','🐄','🐖','🐑','🦌','🦘','🐿️','🦊','🐫'],
    ['🐕','🐈','🐅','🐆','🐎','🦓','🦌','🐂','🐃','🐄','🐐','🐑','🦙','🐩'],
    ['🐘','🦒','🐢','🐇','🐎','🍌','✈️','🌵','🦋','🚲','🐓','🐟']]);
  const set = R.some(pool, 4), ans = set[0];
  a.ask('이 그림자의 주인은 누구일까요?');
  const sh = el('div', 'big shadow', ans); a.stage.appendChild(sh);
  textChoices(a, ans, set.slice(1), { cls: 'four emoji' });
  const show = a.done; a.done = (ok, msg) => { sh.classList.remove('shadow'); show(ok, msg); };
});

G('route', '생각', '🤖', '로봇 길 찾기', a => {
  const [n, len] = byLv(a.lv, [[4, 3], [5, 6], [6, 9], [4, 4]]);
  const DIR = [['⬆️', 0, -1], ['⬇️', 0, 1], ['⬅️', -1, 0], ['➡️', 1, 0]];
  const sx = R.int(0, n - 1), sy = R.int(0, n - 1);
  let x = sx, y = sy; const path = []; let last = -1;
  for (let guard = 0; path.length < len && guard < 500; guard++) {
    const d = R.int(0, 3), [, dx, dy] = DIR[d];
    if (last >= 0 && (d ^ 1) === last) continue; // 바로 되돌아가기 없음
    if (x + dx < 0 || x + dx >= n || y + dy < 0 || y + dy >= n) continue;
    x += dx; y += dy; path.push(d); last = d;
  }
  a.ask('로봇이 화살표대로 움직이면 어느 칸에 도착할까요?');
  const arrows = el('div', 'arrows'); path.forEach((d, i) => arrows.appendChild(el('span', null, DIR[d][0])));
  const box = el('div', 'board tiles'); box.style.gridTemplateColumns = `repeat(${n},1fr)`;
  const end = y * n + x;
  const cells = [...Array(n * n).keys()].map(i => {
    const b = btn('tile', i === sy * n + sx ? '🤖' : '', () => {
      if (a.over) return;
      cells[end].textContent = '🏁'; cells[end].classList.add('on');
      if (i !== end) b.classList.add('no');
      a.done(i === end, i === end ? '' : '깃발 칸에 도착해요');
    });
    box.appendChild(b); return b;
  });
  a.stage.append(arrows, box);
  a.solution = () => [cells[end]];
});

function blocksSVG(h) {
  const n = h.length, W = 30, H = 16, Z = 30; // 정육면체 크기
  const cubes = [];
  for (let s = 0; s <= 2 * (n - 1); s++) for (let r = 0; r < n; r++) {
    const c = s - r; if (c < 0 || c >= n) continue;
    for (let z = 0; z < h[r][c]; z++) {
      const x = (c - r) * W, y = (c + r) * H - z * Z;
      const p = pts => pts.map(([dx, dy]) => `${x + dx},${y + dy}`).join(' ');
      cubes.push(`<polygon points="${p([[0, -H], [W, 0], [0, H], [-W, 0]])}" fill="#ffd66b"/><polygon points="${p([[-W, 0], [0, H], [0, H + Z], [-W, Z]])}" fill="#f2a33c"/><polygon points="${p([[W, 0], [0, H], [0, H + Z], [W, Z]])}" fill="#d9822b"/>`);
    }
  }
  const tall = Math.max(...h.flat()), vw = n * W * 2 + 10, top = -H - (tall - 1) * Z - 5, vh = (tall - 1) * Z + 2 * n * H + Z + 10;
  return `<svg class="blocks" viewBox="${-vw / 2} ${top} ${vw} ${vh}" stroke="#5a3410" stroke-width="1.5" stroke-linejoin="round">${cubes.join('')}</svg>`;
}
G('blocks', '생각', '🧱', '쌓기나무 세기', a => {
  const [n, max] = byLv(a.lv, [[2, 2], [3, 3], [3, 4], [3, 2]]);
  let h, total;
  do { // 뒤가 앞보다 낮지 않게 쌓아서 모든 기둥의 윗면이 보이게 한다
    h = [];
    for (let r = 0; r < n; r++) { h.push([]); for (let c = 0; c < n; c++) {
      let lim = max; if (r) lim = Math.min(lim, h[r - 1][c]); if (c) lim = Math.min(lim, h[r][c - 1]);
      h[r].push(r + c === 0 ? R.int(Math.max(2, max - 1), max) : R.int(Math.max(0, lim - 2), lim));
    } }
    total = h.flat().reduce((s, v) => s + v, 0);
  } while (total < byLv(a.lv, [4, 9, 14, 7]));
  a.ask('쌓기나무는 모두 몇 개일까요? (뒤에 숨은 것도 세요)');
  const d = el('div'); d.innerHTML = blocksSVG(h); a.stage.appendChild(d);
  textChoices(a, total, numberWrongs(total, 3, 1), { cls: 'four' });
});

const NOPAIR = ['동물|곤충', '곤충|동물', '동물|바다 친구', '바다 친구|동물'];
G('classify', '생각', '🗂️', '어울리지 않는 하나', a => {
  let x, y; do [x, y] = R.some(Object.keys(DATA.groups), 2); while (NOPAIR.includes(x + '|' + y));
  const same = R.some(DATA.groups[x], 3), odd = R.pick(DATA.groups[y]);
  const show = s => a.lv === 2 ? s.slice(s.indexOf(' ') + 1) : s;
  a.ask('종류가 다른 하나를 고르세요');
  textChoices(a, show(odd), same.map(show), { cls: 'four', explain: `나머지는 모두 '${x}'예요` });
});

/* ───────── 순발력 ───────── */
const COLORS = [['빨강', '#e53935'], ['파랑', '#1e63d6'], ['초록', '#1f9d45'], ['노랑', '#e9b300']];
G('stroop', '순발력', '🎨', '글자 색 맞히기', a => {
  const rounds = 3; let k = 0;
  const askMeaning = () => a.lv === 2 && Math.random() < 0.4;
  a.ask('글자가 "무슨 색으로 쓰였는지" 고르세요. 3번 연속!');
  const info = el('div', 'phase'), word = el('div', 'big'), box = el('div', 'choices four');
  let want = 0;
  const next = () => {
    const ink = R.int(0, 3), text = (ink + R.int(1, 3)) % 4, meaning = askMeaning();
    want = meaning ? text : ink;
    info.textContent = `${k + 1} / ${rounds}  ·  ${meaning ? '이번엔 "글자의 뜻"!' : '글자의 "색깔"'}`;
    word.textContent = COLORS[text][0]; word.style.color = COLORS[ink][1];
  };
  const buttons = COLORS.map(([name, hex], i) => {
    const b = btn('choice', '', () => {
      if (a.over) return;
      if (i !== want) return a.done(false, '정답: ' + COLORS[want][0]);
      a.good(); if (++k === rounds) a.done(true); else next();
    });
    b.dataset.key = i + 1;
    const dot = el('span', 'dot'); dot.style.background = hex; b.append(dot, document.createTextNode(name)); box.appendChild(b); return b;
  });
  next();
  a.stage.append(info, word, box);
  a.solution = () => [0, 1, 2].map(() => ({ click: () => buttons[want].click() }));
}, { min: 1 });

G('arrow', '순발력', '↔️', '방향 맞히기', a => {
  const rounds = byLv(a.lv, [3, 5, 7, 4]); let k = 0, want = 0;
  const AR = ['⬆', '⬅', '⬇', '➡'], OPP = [2, 3, 0, 1];
  a.ask(a.lv === 0 ? '화살표가 가리키는 쪽을 눌러요' : '파란 화살표는 같은 쪽, 빨간 화살표는 반대쪽!');
  const info = el('div', 'phase'), big = el('div', 'big arrowbig'), pad = el('div', 'dpad');
  const next = () => {
    const d = R.int(0, 3), red = a.lv > 0 && Math.random() < 0.45;
    want = red ? OPP[d] : d;
    big.textContent = AR[d] + '︎'; big.style.color = red ? '#e53935' : '#1e63d6';
    big.dataset.red = red ? '1' : '';
    info.textContent = `${k + 1} / ${rounds}` + (a.lv ? (red ? '  ·  빨강 = 반대!' : '  ·  파랑 = 그대로') : '');
  };
  const buttons = AR.map((s, i) => {
    const b = btn('key d' + i, s + '︎', () => {
      if (a.over) return;
      if (i !== want) return a.done(false, '이번 정답은 ' + AR[want] + '︎');
      a.good(); if (++k === rounds) a.done(true); else next();
    });
    b.dataset.code = ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'][i];
    pad.appendChild(b); return b;
  });
  next();
  a.stage.append(info, big, pad);
  a.solution = () => Array.from({ length: rounds }, () => ({ click: () => buttons[want].click() }));
});
