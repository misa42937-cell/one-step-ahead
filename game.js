/* ONE STEP AHEAD — игра. Часть 1: симуляция (без DOM, детерминированная, 60 тиков/с) */
'use strict';
const T = 40, COLS = 16, ROWS = 10, DT = 1 / 60, R = 11, SPEED = 160;

/* ---------- Уровни ----------
 # стена, . пол, ~ пропасть, x хрупкий пол, ^ шипы, % ложная стена, * осколок (секрет)
 S старт, P портал, 1/2 телепорты (пара одинаковых цифр), a-r плиты, A-H двери  */
const L = [];
function level(o) { L.push(o); }
const R0 = '################';

// 1
level({ name: 'Первый шаг', echo: 1, par: 12, tip: 'Встань на плиту. Подожди. Нажми ЭХО — оно повторит твой путь с опозданием на 3 с.', map: [
R0,
'#..........#...#',
'#..........#...#',
'#..........#...#',
'#.S........A.P.#',
'#..........#...#',
'#..........#...#',
'#....a.....#...#',
'#..........#...#',
R0] });
// 2
level({ name: 'Вдвоём', echo: 1, par: 12, tip: 'Две плиты одновременно. Ты — одна. Эхо — вторая.', doors: { A: { need: 'ab', latch: true } }, map: [
R0,
'#..a.......#...#',
'#..........#...#',
'#..........#...#',
'#.S........A.P.#',
'#..........#...#',
'#..........#...#',
'#..........#...#',
'#..b.......#..*#',
R0] });
// 3
level({ name: 'Держи дверь', echo: 1, par: 18, tip: 'Дверь открыта, только пока кто-то стоит на плите.', map: [
R0,
'#.....#.b..#...#',
'#.....#....#...#',
'#.....#....#...#',
'#.....A....B.P.#',
'#.S...#....#...#',
'#.....#....#...#',
'#..a..#....#...#',
'#.....#....#...#',
R0] });
// 4
level({ name: 'Щит из прошлого', echo: 1, freeze: true, par: 14, tip: 'Побывай в луче, пока он спит. Когда туда придёт эхо — ЗАМРИ (F).', lasers: [{ x: 13, y: 4, dir: 'l', cycle: { period: 8, on: [2, 8] } }], map: [
R0,
'################',
'################',
'################',
'#P...........###',
'############.###',
'#########*%..###',
'##########..S###',
'################',
R0] });
// 5
level({ name: 'Раз, два, три', echo: 2, freeze: true, par: 22, tip: 'Плиты нажимаются по порядку 1→2→3 и должны гореть все вместе.', doors: { A: { need: 'abc', seq: true, latch: true } }, pads: { a: { n: 1 }, b: { n: 2 }, c: { n: 3 } }, map: [
R0,
'#..........#...#',
'#..a.......#...#',
'#..........#...#',
'#.S....b...A.P.#',
'#..........#...#',
'#..........#...#',
'#..c.......#...#',
'#..........#...#',
R0] });
// 6
level({ name: 'Паром', echo: 1, freeze: true, par: 16, tip: 'Паром плывёт, только пока плита нажата.', platforms: [{ from: [7, 4], to: [9, 4], speed: 1.2, when: 'a' }], map: [
R0,
'#......~~~.....#',
'#......~~~.....#',
'#......~~~.....#',
'#.S....~~~...P.#',
'#......~~~.....#',
'#......~~~.....#',
'#..a...~~~.....#',
'#......~~~.....#',
R0] });
// 7
level({ name: 'Перезвон', echo: 1, par: 12, tip: 'Плита открывает дверь лишь на миг. А эхо нажмёт её снова.', doors: { A: { need: 'a', timer: 1.6 } }, map: [
R0,
'#............#.#',
'#............#.#',
'#............#.#',
'#.a...S......A.P',
'#............#.#',
'#............#.#',
'#............#.#',
'#............#.#',
R0] });
// 8
level({ name: 'Тяжесть', echo: 2, freeze: true, par: 16, tip: 'Тяжёлой плите нужны двое.', pads: { h: { type: 'heavy', weight: 2 } }, doors: { A: { need: 'h' } }, map: [
R0,
'#..........#...#',
'#..h.......#...#',
'#..........#...#',
'#.S........A.P.#',
'#..........#...#',
'#..........#...#',
'#..........#...#',
'#*%........#...#',
R0] });
// 9
level({ name: 'Рычаг', echo: 1, freeze: true, par: 16, tip: 'Рычаг переключается при каждом касании. Эхо тоже касается.', pads: { s: { type: 'switch' } }, doors: { A: { need: 'sb' } }, map: [
R0,
'#..........#...#',
'#.......s..#...#',
'#..........#...#',
'#.S........A.P.#',
'#..........#...#',
'#..........#...#',
'#..b.......#...#',
'#..........#...#',
R0] });
// 10
level({ name: 'Два цвета', echo: 1, freeze: true, par: 14, tip: 'Фиолетовая плита слушается только эхо. Голубая — только тебя.', pads: { e: { type: 'echo' }, c: { type: 'player' } }, doors: { A: { need: 'ec', latch: true } }, map: [
R0,
'#..........#...#',
'#..c.......#...#',
'#..........#...#',
'#.S........A.P.#',
'#..........#...#',
'#..........#...#',
'#..e.......#...#',
'#..........#...#',
R0] });
// 11
level({ name: 'Хрупкий мост', echo: 1, freeze: true, par: 18, tip: 'Пол рассыпается за тобой. Эхо не весит ничего.', map: [
R0,
'#..#..~~~......#',
'#P.#..xxx......#',
'#..#..~~~a.....#',
'#..A.S~~~......#',
'#..#..~~~......#',
'#..#..xxx......#',
'#..#..~~~......#',
'#..#..~~~......#',
R0] });
// 12
level({ name: 'Зазеркалье', echo: 1, freeze: true, mirror: 'x', par: 12, tip: 'Это эхо — твоё отражение.', map: [
R0,
'#..#...#.......#',
'#P.#...#.......#',
'#..#...#.......#',
'#..A...#.......#',
'#..#...#.......#',
'#..#.S.#.......#',
'#..#...#..a....#',
'#..#...#.......#',
R0] });
// 13
level({ name: 'Нить портала', echo: 2, freeze: true, par: 24, tip: 'Кольца переносят между комнатами.', doors: { A: { need: 'ab' } }, map: [
R0,
'#......#.......#',
'#..a...#....b..#',
'#......#.......#',
'#.S....#.......#',
'#....1.#.1.....#',
'########.......#',
'#.P..A.........#',
'#....#.......*.#',
R0] });
// 14
level({ name: 'Маятник', echo: 1, freeze: true, par: 18, tip: 'Луч ходит и моргает. Выбирай момент.', lasers: [{ x: 4, y: 0, dir: 'd', move: { dx: 4, period: 6 }, cycle: { period: 3, on: [1.3, 3] } }], map: [
R0,
'#..........#...#',
'#..........#...#',
'#..........#...#',
'#.S........A.P.#',
'#..........#...#',
'#..........#...#',
'#..........#...#',
'#........a.#...#',
R0] });
// 15
level({ name: 'Шипы', echo: 1, freeze: true, par: 18, tip: 'Шипы дышат. Дыши вместе с ними.', spike: { period: 3, on: [1.4, 3] }, map: [
R0,
'#....^....^#...#',
'#....^....^#...#',
'#....^....^#...#',
'#.S..^....^A.P.#',
'#....^....^#...#',
'#....^....^#...#',
'#....^..a.^#...#',
'#....^....^#...#',
R0] });
// 16
level({ name: 'Двойной щит', echo: 2, freeze: true, par: 30, tip: 'Два луча — две тени.', lasers: [{ x: 13, y: 2, dir: 'l', cycle: { period: 8, on: [2, 8] } }, { x: 0, y: 6, dir: 'r', cycle: { period: 8, on: [2, 8] } }], map: [
R0,
'############S###',
'#............###',
'#.##############',
'#.##############',
'#.##############',
'#............###',
'############.###',
'############P###',
R0] });
// 17
level({ name: 'Два парома', echo: 2, freeze: true, par: 28, tip: 'Каждому парому — своё эхо.', platforms: [{ from: [4, 2], to: [6, 2], speed: 1.2, when: 'a' }, { from: [10, 7], to: [12, 7], speed: 1.2, when: 'b' }], map: [
R0,
'#...~~~...~~~..#',
'#.S.~~~...~~~..#',
'#...~~~...~~~..#',
'#...~~~...~~~..#',
'#.a.~~~...~~~..#',
'#...~~~.b.~~~..#',
'#...~~~...~~~P.#',
'#...~~~...~~~..#',
R0] });
// 18
level({ name: 'Тревога', echo: 1, freeze: true, par: 20, tip: 'Красный датчик ловит только эхо. Эхо помнит лишь последние 3 секунды…', pads: { r: { type: 'alarm' } }, map: [
R0,
'#......#.......#',
'#......#.......#',
'#......#....a..#',
'#.S....r.......#',
'#......#.......#',
'####A###.......#',
'#......#.......#',
'#..P...#.......#',
R0] });
// 19
level({ name: 'Темнота', echo: 2, freeze: true, dark: true, par: 26, tip: 'Эхо светится. Расставь фонари.', doors: { A: { need: 'ab' } }, map: [
R0,
'#...#......#...#',
'#.a.#..##..#...#',
'#...#..##..#...#',
'#.#.....S..A.P.#',
'#.####..#..#...#',
'#......##..#...#',
'#..##.....b#...#',
'#*%.#......#...#',
R0] });
// 20
level({ name: 'Долгая память', echo: 1, delay: 8, par: 24, tip: 'Это эхо отстаёт на 8 секунд. Планируй заранее.', doors: { A: { need: 'a' } }, map: [
R0,
'#..........#...#',
'#..........#...#',
'#..a.......#...#',
'#.S........A.P.#',
'#..........#...#',
'#..........#...#',
'#..........#...#',
'#..........#...#',
R0] });
// 21
level({ name: 'Спиной к лучу', echo: 1, delay: 1, par: 12, tip: 'Эхо в одной секунде позади. Не убегай от него — это твой щит.', lasers: [{ x: 0, y: 4, dir: 'r', cycle: { period: 100, on: [2, 100] } }], map: [
R0,
'################',
'################',
'################',
'#.............P#',
'#S##############',
'################',
'################',
'################',
R0] });
// 22
level({ name: 'Квартет', echo: 3, freeze: true, par: 40, tip: 'Три эха и ты. Порядок: 1, 2, 3, 4.', doors: { A: { need: 'abcd', seq: true, latch: true } }, pads: { a: { n: 1 }, b: { n: 2 }, c: { n: 3 }, d: { n: 4 } }, map: [
R0,
'#..........#...#',
'#.a......b.#...#',
'#..........#...#',
'#....S.....A.P.#',
'#..........#...#',
'#..........#...#',
'#.d......c.#...#',
'#..........#...#',
R0] });
// 23
level({ name: 'Трое на весах', echo: 2, freeze: true, par: 26, tip: 'Троим легче.', pads: { h: { type: 'heavy', weight: 3 } }, doors: { A: { need: 'h', latch: true } }, map: [
R0,
'#..........#...#',
'#..~~~~~...#...#',
'#..~...~...#...#',
'#.S~.h.....A.P.#',
'#..~...~...#...#',
'#..~~~~~...#...#',
'#..........#...#',
'#..........#..*#',
R0] });
// 24
level({ name: 'Отражение в воде', echo: 1, freeze: true, mirror: 'y', par: 14, tip: 'Теперь зеркало лежит горизонтально.', map: [
R0,
'#..............#',
'#........a.....#',
'#..............#',
'################',
'################',
'#..........#...#',
'#..........#...#',
'#.S........A.P.#',
R0] });
// 25
level({ name: 'Чётное и нечётное', echo: 1, freeze: true, par: 14, tip: 'Дверь ждёт выключенный рычаг. А мимо него не пройти.', pads: { s: { type: 'switch' } }, doors: { A: { need: '', not: 's' } }, map: [
R0,
'################',
'################',
'################',
'#.S..s...A...P.#',
'################',
'################',
'################',
'################',
R0] });
// 26
level({ name: 'Осколки', echo: 2, freeze: true, par: 28, tip: 'Один мост туда, другой — обратно.', doors: { A: { need: 'ab' } }, map: [
R0,
'#....xxxx......#',
'#.S..~~~~...a..#',
'#....~~~~......#',
'#....~~~~......#',
'#....~~~~...b..#',
'#....xxxx......#',
'##A##~~~~......#',
'#.P.#~~~~.....*#',
R0] });
// 27
level({ name: 'Переправа под огнём', echo: 2, freeze: true, par: 30, tip: 'Луч моргает, паром ждёт плиту. Всё по очереди.', lasers: [{ x: 6, y: 0, dir: 'd', cycle: { period: 8, on: [2.5, 8] } }], platforms: [{ from: [9, 4], to: [11, 4], speed: 1.2, when: 'a' }], map: [
R0,
'#........~~~...#',
'#........~~~...#',
'#........~~~...#',
'#.S......~~~.P.#',
'#........~~~...#',
'#........~~~...#',
'#..a.....~~~...#',
'#........~~~...#',
R0] });
// 28
level({ name: 'Зеркальный груз', echo: 2, freeze: true, mirror: 'x', par: 24, tip: 'Отражения тоже тяжёлые.', pads: { h: { type: 'heavy', weight: 2 } }, doors: { A: { need: 'h' } }, map: [
R0,
'#..#...#.......#',
'#P.#...#.......#',
'#..#...#.......#',
'#..A...#.......#',
'#..#...#.......#',
'#..#.S.#.......#',
'#..#...#..h....#',
'#..#...#.......#',
R0] });
// 29
level({ name: 'Слепой счёт', echo: 2, freeze: true, dark: true, par: 30, tip: 'Порядок в темноте.', doors: { A: { need: 'abc', seq: true, latch: true } }, pads: { a: { n: 1 }, b: { n: 2 }, c: { n: 3 } }, map: [
R0,
'#.....#....#...#',
'#.a...#..b.#...#',
'#.....#....#...#',
'#..##......A.P.#',
'#..##..S...#...#',
'#.....#....#...#',
'#.....#..c.#...#',
'#.....#....#.*%#',
R0] });
// 30
level({ name: 'На шаг впереди', echo: 3, freeze: true, par: 45, tip: 'Всё, чему ты научился.', pads: { h: { type: 'heavy', weight: 3 }, s: { type: 'switch' } }, doors: { A: { need: 'h', latch: true }, B: { need: 's', latch: true } }, lasers: [{ x: 5, y: 0, dir: 'd', cycle: { period: 8, on: [2.5, 8] } }], platforms: [{ from: [12, 7], to: [13, 7], speed: 1, when: 's' }], map: [
R0,
'#.........#....#',
'#.........#..s.#',
'#.......h.#....#',
'#.S.......A....#',
'#.........###B##',
'#.........#~~.~#',
'#.........#~~~~#',
'#.........#..P.#',
R0] });

/* ---------- Состояние ---------- */
function createState(index) {
  const def = L[index];
  const s = { index, def, tick: 0, time: 0, dead: null, won: false, events: [], hist: [], echoes: [],
    grid: [], pads: {}, padPos: [], doors: {}, doorPos: [], crumble: {}, teles: {}, shards: [], got: 0, beams: [],
    delayT: Math.round((def.delay || 3) / DT), tpLock: false, alarm: false, plats: [] };
  def.map.forEach((row, y) => {
    s.grid[y] = row.split('');
    s.grid[y].forEach((ch, x) => {
      const c = { x: x * T + T / 2, y: y * T + T / 2 };
      if (ch === 'S') { s.px = c.x; s.py = c.y; s.grid[y][x] = '.'; }
      else if (ch === 'P') { s.portal = c; s.grid[y][x] = '.'; }
      else if (ch === '*') { s.shards.push({ x: c.x, y: c.y, got: false }); s.grid[y][x] = '.'; }
      else if (/[1-9]/.test(ch)) { (s.teles[ch] = s.teles[ch] || []).push(c); s.grid[y][x] = '.'; }
      else if (/[a-z]/.test(ch) && ch !== 'x') {
        const pd = (def.pads && def.pads[ch]) || {};
        s.pads[ch] = s.pads[ch] || { type: pd.type || 'press', weight: pd.weight || 1, n: pd.n, on: false, count: 0, since: -1, edge: -1e9 };
        s.padPos.push({ id: ch, x: c.x, y: c.y, cx: x, cy: y, occ: 0 }); s.grid[y][x] = '.';
      } else if (/[A-H]/.test(ch)) {
        const dd = (def.doors && def.doors[ch]) || { need: ch.toLowerCase() };
        s.doors[ch] = s.doors[ch] || Object.assign({ open: false, latched: false }, dd);
        s.doorPos.push({ id: ch, cx: x, cy: y }); s.grid[y][x] = ch;
      }
    });
  });
  for (const id in s.doors) if (s.doors[id].not && !s.doors[id].need) s.doors[id].open = true;
  for (const p of def.platforms || []) s.plats.push({ def: p, phase: 0, x: p.from[0] * T + T / 2, y: p.from[1] * T + T / 2 });
  s.hist.push([s.px, s.py]);
  s.startX = s.px; s.startY = s.py;
  return s;
}
function cell(s, x, y) { const r = s.grid[Math.floor(y / T)]; const c = r && r[Math.floor(x / T)]; return c === undefined ? '#' : c; }
function solid(s, ch) { return ch === '#' || (s.doors[ch] && !s.doors[ch].open); }
function blocked(s, x, y) {
  const x0 = Math.floor((x - R) / T), x1 = Math.floor((x + R) / T), y0 = Math.floor((y - R) / T), y1 = Math.floor((y + R) / T);
  for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) {
    const r = s.grid[cy]; const ch = r && r[cx] !== undefined ? r[cx] : '#';
    if (!solid(s, ch)) continue;
    const nx = Math.max(cx * T, Math.min(x, cx * T + T)), ny = Math.max(cy * T, Math.min(y, cy * T + T));
    if ((x - nx) ** 2 + (y - ny) ** 2 < R * R - 0.01) return true;
  }
  return false;
}
const onPlat = (s, x, y) => s.plats.some(p => Math.abs(x - p.x) <= T / 2 + 3 && Math.abs(y - p.y) <= T / 2 + 3);

function mirrorPos(s, x, y) {
  const m = s.def.mirror;
  return [m === 'x' ? COLS * T - x : x, m === 'y' ? ROWS * T - y : y];
}
function updateEcho(s, e) {
  const i = Math.max(0, s.tick - e.lag);
  const h = s.hist[Math.min(i, s.hist.length - 1)];
  const [x, y] = mirrorPos(s, h[0], h[1]);
  e.moving = Math.abs(x - e.x) + Math.abs(y - e.y) > 0.1;
  e.x = x; e.y = y;
}
function spawnEcho(s) {
  if (s.dead || s.won) return false;
  if (s.echoes.length >= s.def.echo) return false;
  const e = { n: s.echoes.length + 1, lag: (s.echoes.length + 1) * s.delayT, frozen: false, x: 0, y: 0, born: s.time };
  updateEcho(s, e); s.echoes.push(e); s.events.push(['echo', e.x, e.y]);
  return true;
}
/* замораживает следующее свободное эхо; если все замерли — отпускает всех */
function toggleFreeze(s) {
  if (!s.def.freeze || !s.echoes.length || s.dead || s.won) return false;
  const e = s.echoes.find(q => !q.frozen);
  if (e) { e.frozen = true; s.events.push(['freeze', e.x, e.y]); }
  else { s.echoes.forEach(q => q.frozen = false); s.events.push(['unfreeze', s.px, s.py]); }
  return true;
}
function die(s, why) { if (!s.dead && !s.won) { s.dead = why; s.events.push(['death', s.px, s.py]); } }

function laserBeams(s) {
  const out = [];
  for (const l of s.def.lasers || []) {
    let on = true;
    if (l.cycle) { const t = (s.time + 1e-6) % l.cycle.period; on = t >= l.cycle.on[0] && t < l.cycle.on[1]; }
    let ox = l.x * T + T / 2, oy = l.y * T + T / 2;
    if (l.move) { const u = (s.time / l.move.period) % 1; const k = u < .5 ? u * 2 : 2 - u * 2; ox += (l.move.dx || 0) * T * k; oy += (l.move.dy || 0) * T * k; }
    const d = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[l.dir];
    const sx = ox + d[0] * T / 2, sy = oy + d[1] * T / 2;
    let len = 0;
    while (len < COLS * T && !solid(s, cell(s, sx + d[0] * (len + 1), sy + d[1] * (len + 1)))) len += 2;
    let shield = false;
    for (const e of s.echoes) {
      const along = (e.x - sx) * d[0] + (e.y - sy) * d[1], perp = Math.abs((e.x - sx) * d[1] - (e.y - sy) * d[0]);
      if (perp < 14 && along > -R && along - R < len) { len = Math.max(0, along - R); shield = true; }
    }
    out.push({ sx, sy, dx: d[0], dy: d[1], len, on, shield, cycle: l.cycle, ox, oy });
  }
  return out;
}
function spikesOn(s, ahead) {
  const sp = s.def.spike || { period: 3, on: [1.5, 3] };
  const t = (s.time + (ahead || 0) + 1e-6) % sp.period;
  return t >= sp.on[0] && t < sp.on[1];
}

function step(s, ix, iy) {
  if (s.dead || s.won) return;
  s.tick++; s.time = s.tick * DT;
  // паромы
  for (const p of s.plats) {
    const d = p.def, powered = !d.when || (s.pads[d.when] && s.pads[d.when].on);
    if (!powered) continue;
    const dist = Math.hypot(d.to[0] - d.from[0], d.to[1] - d.from[1]), travel = dist / d.speed, pause = 1.2;
    p.phase = (p.phase + DT) % (2 * (travel + pause));
    const q = p.phase;
    const k = q < pause ? 0 : q < pause + travel ? (q - pause) / travel : q < 2 * pause + travel ? 1 : 1 - (q - 2 * pause - travel) / travel;
    const nx = (d.from[0] + (d.to[0] - d.from[0]) * k) * T + T / 2, ny = (d.from[1] + (d.to[1] - d.from[1]) * k) * T + T / 2;
    if (Math.abs(s.px - p.x) <= T / 2 && Math.abs(s.py - p.y) <= T / 2) {
      const mx = s.px + nx - p.x, my = s.py + ny - p.y;
      if (!blocked(s, mx, my)) { s.px = mx; s.py = my; }
    }
    p.x = nx; p.y = ny;
  }
  // движение игрока
  const m = Math.hypot(ix, iy); if (m > 1) { ix /= m; iy /= m; }
  const ox = s.px, oy = s.py;
  const vx = ix * SPEED * DT, vy = iy * SPEED * DT;
  if (vx) { if (!blocked(s, s.px + vx, s.py)) s.px += vx; }
  if (vy) { if (!blocked(s, s.px, s.py + vy)) s.py += vy; }
  s.moving = Math.abs(s.px - ox) + Math.abs(s.py - oy) > 0.1;
  // телепорт
  let inTele = null;
  for (const k in s.teles) s.teles[k].forEach((c, i) => { if (Math.hypot(s.px - c.x, s.py - c.y) < 13) inTele = { k, i }; });
  if (inTele && !s.tpLock) {
    const to = s.teles[inTele.k][1 - inTele.i];
    s.events.push(['tp', s.px, s.py]); s.px = to.x; s.py = to.y; s.tpLock = true; s.events.push(['tp', to.x, to.y]);
  } else if (!inTele) s.tpLock = false;
  s.hist.push([s.px, s.py]);
  for (const e of s.echoes) { if (e.frozen) { e.lag++; e.moving = false; } else updateEcho(s, e); }
  // плиты
  for (const k in s.pads) s.pads[k].count = 0;
  for (const p of s.padPos) {
    const pad = s.pads[p.id];
    const near = (x, y) => Math.abs(x - p.x) < 19 && Math.abs(y - p.y) < 19;
    let n = 0;
    if (pad.type !== 'echo' && pad.type !== 'alarm' && near(s.px, s.py)) n++;
    if (pad.type !== 'player') for (const e of s.echoes) if (near(e.x, e.y)) n++;
    if (pad.type === 'switch') {
      // каждое новое касание (любым телом) переключает рычаг
      const who = [near(s.px, s.py)].concat([0, 1, 2].map(i => !!s.echoes[i] && near(s.echoes[i].x, s.echoes[i].y)));
      p.who = p.who || [];
      who.forEach((v, i) => { if (v && !p.who[i]) { pad.flip = !pad.flip; s.events.push(['button', p.x, p.y]); } });
      p.who = who;
    }
    pad.count += n;
  }
  for (const k in s.pads) {
    const p = s.pads[k], was = p.on;
    if (p.type === 'switch') p.on = !!p.flip;
    else if (p.type === 'alarm') { p.on = p.on || p.count > 0; if (p.on && !was) { s.alarm = true; die(s, 'Эхо подняло тревогу'); } }
    else p.on = p.count >= p.weight;
    if (p.on && !was) { p.since = s.tick; p.edge = s.time; if (p.type !== 'switch') s.events.push(['button', s.px, s.py]); }
  }
  // двери
  const bodies = [{ x: s.px, y: s.py }];
  for (const id in s.doors) {
    const d = s.doors[id];
    let open = [...d.need].every(k => s.pads[k] && s.pads[k].on) && ![...(d.not || '')].some(k => s.pads[k] && s.pads[k].on);
    if (d.timer) open = [...d.need].every(k => s.time - s.pads[k].edge < d.timer);
    if (d.seq && open) { let prev = -1; for (const k of d.need) { if (s.pads[k].since <= prev) open = false; prev = s.pads[k].since; } }
    if (d.latch) { d.latched = d.latched || open; open = d.latched; }
    if (!open && d.open && s.doorPos.some(q => q.id === id && bodies.some(b => Math.abs(b.x - (q.cx * T + T / 2)) < T / 2 + R && Math.abs(b.y - (q.cy * T + T / 2)) < T / 2 + R))) open = true;
    if (open !== d.open) { d.open = open; s.events.push([open ? 'door' : 'doorclose', s.px, s.py]); }
  }
  // хрупкий пол
  const pcx = Math.floor(s.px / T), pcy = Math.floor(s.py / T), key = pcx + ',' + pcy;
  for (const k in s.crumble) {
    const c = s.crumble[k];
    if (k !== key || (c.t += DT) > 1.2) { const [x, y] = k.split(',').map(Number); s.grid[y][x] = '~'; delete s.crumble[k]; s.events.push(['crumble', x * T + 20, y * T + 20]); }
  }
  if (s.grid[pcy][pcx] === 'x' && !s.crumble[key]) s.crumble[key] = { t: 0 };
  // опасности
  s.beams = laserBeams(s);
  for (const b of s.beams) {
    if (!b.on) continue;
    const along = (s.px - b.sx) * b.dx + (s.py - b.sy) * b.dy, perp = Math.abs((s.px - b.sx) * b.dy - (s.py - b.sy) * b.dx);
    if (perp < R - 1 && along > -R + 2 && along < b.len) die(s, 'Лазер');
  }
  const under = s.grid[pcy][pcx];
  if (under === '~' && !onPlat(s, s.px, s.py)) die(s, 'Пропасть');
  if (under === '^' && spikesOn(s)) die(s, 'Шипы');
  for (const q of s.shards) if (!q.got && Math.hypot(s.px - q.x, s.py - q.y) < 18) { q.got = true; s.got++; s.events.push(['shard', q.x, q.y]); }
  if (!s.dead && Math.hypot(s.px - s.portal.x, s.py - s.portal.y) < 14) { s.won = true; s.events.push(['win', s.px, s.py]); }
}

if (typeof module !== 'undefined') module.exports = { L, T, COLS, ROWS, DT, createState, step, spawnEcho, toggleFreeze, blocked, solid, onPlat };

/* ---------- Часть 2: интерфейс, графика, звук ---------- */
if (typeof window !== 'undefined') (() => {
const $ = id => document.getElementById(id);
const W = COLS * T, H = ROWS * T, KEY = 'one-step-ahead-v1';
const fresh = () => ({ unlocked: 1, best: {}, shards: {}, secrets: {}, deaths: 0, sfx: 70, amb: 25 });
let save = fresh();
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };

/* ---- звук (Web Audio) ---- */
let ac, sfxGain, ambGain;
function audio() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); sfxGain = ac.createGain(); ambGain = ac.createGain(); sfxGain.connect(ac.destination); ambGain.connect(ac.destination);
    [55, 82.6, 110.4].forEach((f, i) => { const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
      o.frequency.value = f; g.gain.value = .12; l.frequency.value = .07 + i * .05; lg.gain.value = .08; l.connect(lg); lg.connect(g.gain); o.connect(g); g.connect(ambGain); o.start(); l.start(); });
    volumes();
  }
  if (ac.state === 'suspended') ac.resume();
}
function volumes() { if (ac) { sfxGain.gain.value = save.sfx / 100; ambGain.gain.value = save.amb / 100 * .5; } }
function tone(f, f2, dur, type, vol, delay) {
  if (!ac) return; const t = ac.currentTime + (delay || 0), o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .2, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(sfxGain); o.start(t); o.stop(t + dur + .02);
}
const SND = {
  step: () => tone(170 + Math.random() * 40, 90, .06, 'triangle', .07),
  echo: () => { tone(300, 900, .35, 'sine', .22); tone(302, 906, .35, 'sine', .15, .09); },
  freeze: () => { tone(1400, 500, .25, 'square', .06); tone(700, 690, .4, 'sine', .15); },
  unfreeze: () => tone(400, 1100, .2, 'sine', .15),
  button: () => tone(520, 780, .09, 'square', .09),
  door: () => { tone(110, 330, .4, 'sawtooth', .09); tone(440, 660, .25, 'sine', .1, .15); },
  doorclose: () => tone(260, 70, .25, 'sawtooth', .08),
  death: () => { tone(420, 40, .6, 'sawtooth', .22); tone(150, 30, .5, 'square', .12); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .35, 'triangle', .2, i * .1)),
  shard: () => [1200, 1600, 2100].forEach((f, i) => tone(f, f, .15, 'sine', .15, i * .06)),
  tp: () => tone(900, 200, .18, 'sine', .14),
  crumble: () => tone(90, 40, .18, 'square', .1),
  ui: () => tone(660, 880, .05, 'sine', .08)
};

/* ---- состояние интерфейса ---- */
const cv = $('game'), cx = cv.getContext('2d');
let S = createState(0), mode = 'menu', scale = 1, parts = [], shake = 0, acc = 0, last = 0, endTimer = 0, cur = 0, attempts = 0, backTo = 'menu', stepT = 0, clock = 0;
const keys = {}, joy = { x: 0, y: 0, id: null };
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

function resize() {
  const r = $('stage').getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
  const k = Math.max(.2, Math.min((r.width - 8) / W, (r.height - 8) / H));
  cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px';
  cv.width = Math.round(W * k * d); cv.height = Math.round(H * k * d); scale = k * d;
}
function show(name) {
  ['menu', 'levels', 'settings', 'pause', 'win', 'lose'].forEach(n => $(n).hidden = n !== name);
  const inGame = ['play', 'pause', 'win', 'lose'].includes(mode);
  $('hud').hidden = !inGame; $('touch').hidden = !(isTouch && inGame); $('tip').style.visibility = inGame ? 'visible' : 'hidden';
  requestAnimationFrame(resize);
}
function setMode(m) { mode = m; clearInput(); show(m === 'play' ? null : m); }
function fade(fn) { const f = $('fade'); f.classList.add('on'); setTimeout(() => { fn(); f.classList.remove('on'); }, 260); }
function load(i) {
  if (i !== cur) attempts = 0;
  cur = i; S = createState(i); parts = []; acc = 0; endTimer = 0; shake = 0;
  const d = S.def;
  $('lvlNum').textContent = i + 1; $('lvlName').textContent = d.name;
  $('tip').textContent = d.tip + (isTouch ? ' (ЭХО / ЗАМРИ — кнопки внизу)' : '');
  $('bFreeze').disabled = !d.freeze;
  setMode('play'); hud();
}
function hud() {
  $('echoes').textContent = S.echoes.map(e => e.frozen ? '◆' : '●').join('') + '○'.repeat(S.def.echo - S.echoes.length);
  $('timer').textContent = S.time.toFixed(1);
  $('deaths').textContent = save.deaths;
  $('bEcho').disabled = S.echoes.length >= S.def.echo;
}
function starsFor(i, time, clean) { return 1 + (time <= L[i].par ? 1 : 0) + (clean ? 1 : 0); }
function finishWin() {
  const i = cur, clean = attempts === 0, st = starsFor(i, S.time, clean), b = save.best[i];
  const record = !b || S.time < b.time;
  save.best[i] = { time: record ? +S.time.toFixed(2) : b.time, stars: Math.max(st, b ? b.stars : 0) };
  save.unlocked = Math.max(save.unlocked, Math.min(L.length, i + 2));
  if (S.got) save.shards[i] = 1;
  const secret = !S.echoes.length && S.def.echo > 0; if (secret) save.secrets[i] = 1;
  persist();
  $('winTitle').textContent = i === L.length - 1 ? 'Ты на шаг впереди!' : secret ? 'Тайное решение!' : 'Уровень пройден';
  $('stars').textContent = '★'.repeat(st) + '☆'.repeat(3 - st);
  $('winInfo').innerHTML = `Время ${S.time.toFixed(1)} с ${record ? '· рекорд' : ''}<br>★ финиш · ★ быстрее ${L[i].par} с ${S.time <= L[i].par ? '✓' : '✗'} · ★ без смертей и перезапусков ${clean ? '✓' : '✗'}` +
    (S.got ? '<br>◆ Осколок найден' : '') + (secret ? '<br>Ты справился вообще без эхо.' : '');
  document.querySelector('#win [data-act=next]').textContent = i === L.length - 1 ? 'В меню' : 'Дальше';
  setMode('win');
}
function buildGrid() {
  const g = $('grid'); g.textContent = '';
  L.forEach((d, i) => {
    const b = document.createElement('button'), open = i < save.unlocked, best = save.best[i];
    b.disabled = !open; b.title = open ? d.name + (best ? ` · ${best.time} с` : '') : 'Закрыто';
    b.innerHTML = `<span>${open ? i + 1 : '🔒'}${save.shards[i] ? ' ◆' : ''}</span><small>${best ? '★'.repeat(best.stars) : ''}</small>`;
    b.onclick = () => { audio(); SND.ui(); fade(() => load(i)); };
    g.appendChild(b);
  });
  const total = Object.values(save.best).reduce((a, b) => a + b.stars, 0), time = Object.values(save.best).reduce((a, b) => a + b.time, 0);
  const shardsAll = L.filter(d => d.map.some(r => r.includes('*'))).length;
  $('summary').textContent = `★ ${total}/90 · ◆ ${Object.keys(save.shards).length}/${shardsAll} · смертей ${save.deaths} · сумма рекордов ${time.toFixed(1)} с`;
}
let resetArmed = false;
function act(a) {
  audio(); SND.ui();
  if (a === 'play') fade(() => load(Math.min(save.unlocked, L.length) - 1));
  else if (a === 'levels') { buildGrid(); setMode('levels'); }
  else if (a === 'menu') setMode('menu');
  else if (a === 'settings') { backTo = mode; resetArmed = false; $('reset').textContent = 'Сбросить прогресс'; $('reset').hidden = backTo === 'pause'; setMode('settings'); }
  else if (a === 'back') setMode(backTo);
  else if (a === 'resume') setMode('play');
  else if (a === 'pause') { if (mode === 'play') setMode('pause'); }
  else if (a === 'restart') { if (mode !== 'lose') { if (S.won) attempts = 0; else if (S.tick > 0) attempts++; } load(cur); }
  else if (a === 'next') { if (cur === L.length - 1) setMode('menu'); else fade(() => load(cur + 1)); }
  else if (a === 'test') SND.win();
  else if (a === 'reset') {
    if (!resetArmed) { resetArmed = true; $('reset').textContent = 'Точно стереть всё?'; }
    else { const v = { sfx: save.sfx, amb: save.amb }; save = Object.assign(fresh(), v); persist(); resetArmed = false; $('reset').textContent = 'Прогресс сброшен'; }
  }
}
document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => { b.blur(); act(b.dataset.act); }));
for (const id of ['sfx', 'amb']) { $(id).value = save[id]; $(id).addEventListener('input', e => { audio(); save[id] = +e.target.value; volumes(); persist(); }); }

/* ---- управление ---- */
function clearInput() { for (const k in keys) delete keys[k]; joy.x = joy.y = 0; joy.id = null; $('knob').style.transform = ''; }
const doEcho = () => { audio(); if (mode === 'play') spawnEcho(S); };
const doFreeze = () => { audio(); if (mode === 'play') toggleFreeze(S); };
addEventListener('keydown', e => {
  const c = e.code;
  if (c.startsWith('Arrow') || c === 'Space') { if (mode === 'play') e.preventDefault(); }
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (c === 'Escape' || c === 'KeyP') { if (mode === 'play') setMode('pause'); else if (mode === 'pause') setMode('play'); else if (mode === 'settings') setMode(backTo); else if (mode === 'levels') setMode('menu'); return; }
  if (c === 'KeyR' && ['play', 'lose', 'win', 'pause'].includes(mode)) { act('restart'); return; }
  if (mode !== 'play') return;
  keys[c] = true;
  if (c === 'KeyE' || c === 'Space') doEcho();
  if (c === 'KeyF' || c === 'KeyQ') doFreeze();
});
addEventListener('keyup', e => delete keys[e.code]);
addEventListener('blur', () => { clearInput(); if (mode === 'play') setMode('pause'); });
addEventListener('pointerdown', audio);
const joyEl = $('joy');
function joyMove(e) {
  const r = joyEl.getBoundingClientRect(), m = r.width / 2;
  let x = (e.clientX - r.left - m) / (m * .7), y = (e.clientY - r.top - m) / (m * .7);
  const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; }
  $('knob').style.transform = `translate(${x * m * .5}px,${y * m * .5}px)`;
  if (d < .2) x = y = 0; else { const k = Math.min(1, d * 1.2) / Math.hypot(x, y); x *= k; y *= k; }
  joy.x = x; joy.y = y;
}
joyEl.addEventListener('pointerdown', e => { e.preventDefault(); joy.id = e.pointerId; joyEl.setPointerCapture(e.pointerId); joyMove(e); });
joyEl.addEventListener('pointermove', e => { if (e.pointerId === joy.id) joyMove(e); });
for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) joyEl.addEventListener(ev, e => { if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; $('knob').style.transform = ''; } });
$('bEcho').addEventListener('pointerdown', e => { e.preventDefault(); doEcho(); });
$('bFreeze').addEventListener('pointerdown', e => { e.preventDefault(); doFreeze(); });
addEventListener('contextmenu', e => e.preventDefault());
addEventListener('resize', resize);

/* ---- частицы и графика ---- */
const sprites = {};
function glow(x, y, r, color, a) {
  let s = sprites[color];
  if (!s) { s = sprites[color] = document.createElement('canvas'); s.width = s.height = 64; const g = s.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, color + 'ff'); gr.addColorStop(.35, color + '66'); gr.addColorStop(1, color + '00'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  cx.globalAlpha = a === undefined ? 1 : a; cx.globalCompositeOperation = 'lighter'; cx.drawImage(s, x - r, y - r, r * 2, r * 2); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
}
function burst(x, y, color, n, sp) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (.3 + Math.random()) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .4 + Math.random() * .5, max: .9, color }); } if (parts.length > 400) parts.splice(0, parts.length - 400); }
const CYAN = '#6ff3ff', VIOLET = '#a86bff', PINK = '#ff4d86', GOLD = '#ffd76a', GREEN = '#6dffb0';
const CH = { a: CYAN, b: VIOLET, c: GREEN, d: GOLD, e: '#d27bff', h: '#ff9d5c', s: GOLD, r: PINK };
function handleEvents() {
  for (const [type, x, y] of S.events) {
    if (SND[type]) SND[type]();
    if (type === 'echo') burst(x, y, VIOLET, 30, 120);
    else if (type === 'death') { burst(S.px, S.py, PINK, 60, 200); shake = .35; save.deaths++; persist(); }
    else if (type === 'win') burst(x, y, GREEN, 70, 180);
    else if (type === 'button') burst(x, y, CYAN, 6, 50);
    else if (type === 'freeze') burst(x, y, '#ffffff', 16, 70);
    else if (type === 'tp') burst(x, y, VIOLET, 18, 100);
    else if (type === 'shard') burst(x, y, GOLD, 36, 110);
    else if (type === 'crumble') burst(x, y, '#5663b8', 10, 40);
  }
  S.events.length = 0;
}
function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
function text(t, x, y, color, size) { cx.fillStyle = color; cx.font = `bold ${size || 13}px system-ui,sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(t, x, y); }
function orb(x, y, color, alpha, frozen) {
  glow(x, y, 30, color, alpha * .8);
  cx.globalAlpha = alpha; cx.fillStyle = color; cx.beginPath(); cx.arc(x, y, R, 0, 7); cx.fill();
  cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x - 2, y - 3, 4.5, 0, 7); cx.fill();
  if (frozen) { cx.strokeStyle = '#fff'; cx.lineWidth = 2; cx.strokeRect(x - 13, y - 13, 26, 26); }
  cx.globalAlpha = 1;
}
function draw() {
  cx.setTransform(scale, 0, 0, scale, 0, 0);
  cx.fillStyle = '#0a0b1f'; cx.fillRect(0, 0, W, H);
  if (shake > 0) cx.translate((Math.random() - .5) * shake * 20, (Math.random() - .5) * shake * 20);
  const pulse = .5 + .5 * Math.sin(clock * 3);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const ch = S.grid[y][x], X = x * T, Y = y * T;
    if (ch === '~') { cx.fillStyle = '#02020a'; cx.fillRect(X, Y, T, T); cx.fillStyle = VIOLET; cx.globalAlpha = .35; cx.fillRect(X + (x * 17 + y * 7) % 34 + 3, Y + (clock * 8 + x * 13 + y * 29) % 36, 2, 2); cx.globalAlpha = 1; continue; }
    if (ch === '#' || ch === '%') {
      cx.fillStyle = '#1b1e4a'; cx.fillRect(X, Y, T, T); cx.strokeStyle = 'rgba(130,120,255,.28)'; cx.lineWidth = 1; cx.strokeRect(X + 3.5, Y + 3.5, T - 7, T - 7);
      if (ch === '%') { cx.fillStyle = `rgba(255,215,106,${.08 + pulse * .12})`; cx.fillRect(X + T - 9, Y + 6, 2, 2); }
      continue;
    }
    cx.strokeStyle = 'rgba(100,120,220,.09)'; cx.lineWidth = 1; cx.strokeRect(X + .5, Y + .5, T, T);
    if (ch === 'x') { const c = S.crumble[x + ',' + y]; cx.strokeStyle = c ? PINK : '#6b74c9'; cx.strokeRect(X + 4, Y + 4, T - 8, T - 8); cx.beginPath(); cx.moveTo(X + 8, Y + 12); cx.lineTo(X + 20, Y + 21); cx.lineTo(X + 16, Y + 32); cx.moveTo(X + 20, Y + 21); cx.lineTo(X + 33, Y + 17); cx.stroke(); }
    if (ch === '^') {
      const on = spikesOn(S), warn = !on && spikesOn(S, .5);
      cx.fillStyle = on ? PINK : warn ? '#8a3560' : '#2c2350';
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const px = X + 8 + i * 12, py = Y + 8 + j * 12, k = on ? 6 : 3; cx.beginPath(); cx.moveTo(px - k / 1.5, py + k / 2); cx.lineTo(px, py - k); cx.lineTo(px + k / 1.5, py + k / 2); cx.fill(); }
      if (on) glow(X + 20, Y + 20, 26, PINK, .35);
    }
  }
  // паромы
  for (const p of S.plats) {
    const d = p.def; cx.strokeStyle = 'rgba(111,243,255,.25)'; cx.setLineDash([4, 6]); cx.beginPath(); cx.moveTo(d.from[0] * T + 20, d.from[1] * T + 20); cx.lineTo(d.to[0] * T + 20, d.to[1] * T + 20); cx.stroke(); cx.setLineDash([]);
    const on = !d.when || S.pads[d.when].on, col = d.when ? CH[d.when] : CYAN;
    cx.fillStyle = '#1e2a63'; rr(p.x - 19, p.y - 19, 38, 38, 8); cx.fill(); cx.strokeStyle = col; cx.lineWidth = on ? 2.5 : 1; cx.stroke(); text(on ? '⇆' : '‖', p.x, p.y, col, 18);
  }
  // телепорты
  for (const k in S.teles) for (const c of S.teles[k]) { glow(c.x, c.y, 28, VIOLET, .5); cx.strokeStyle = VIOLET; cx.lineWidth = 2; for (let i = 0; i < 2; i++) { cx.beginPath(); cx.arc(c.x, c.y, 8 + i * 6, clock * (i ? -2 : 3), clock * (i ? -2 : 3) + 4.2); cx.stroke(); } }
  // плиты
  for (const p of S.padPos) {
    const pad = S.pads[p.id], col = pad.type === 'echo' ? VIOLET : pad.type === 'player' ? CYAN : CH[p.id] || CYAN;
    if (pad.on) glow(p.x, p.y, 34, col, .55);
    cx.strokeStyle = col; cx.lineWidth = 2; cx.fillStyle = pad.on ? col + '55' : 'rgba(255,255,255,.04)';
    if (pad.type === 'switch') { rr(p.x - 14, p.y - 9, 28, 18, 9); cx.fill(); cx.stroke(); cx.fillStyle = col; cx.beginPath(); cx.arc(p.x + (pad.on ? 6 : -6), p.y, 6, 0, 7); cx.fill(); continue; }
    if (pad.type === 'echo' || pad.type === 'alarm') cx.setLineDash([5, 4]);
    cx.beginPath(); cx.arc(p.x, p.y, pad.on ? 13 : 15, 0, 7); cx.fill(); cx.stroke(); cx.setLineDash([]);
    const label = pad.type === 'heavy' ? `${Math.min(pad.count, pad.weight)}/${pad.weight}` : pad.type === 'alarm' ? '!' : pad.n ? pad.n : pad.type === 'echo' ? '◌' : pad.type === 'player' ? '●' : '';
    text(label, p.x, p.y, '#fff');
  }
  // двери
  for (const q of S.doorPos) {
    const d = S.doors[q.id], X = q.cx * T, Y = q.cy * T, ids = d.need || d.not || 'a', col = d.not ? PINK : CH[ids[0]] || CYAN;
    cx.strokeStyle = col; cx.lineWidth = 2;
    if (d.open) { cx.globalAlpha = .4; cx.strokeRect(X + 2, Y + 2, T - 4, T - 4); cx.globalAlpha = 1; continue; }
    glow(X + 20, Y + 20, 30, col, .3); cx.fillStyle = col + '33'; cx.fillRect(X + 1, Y + 1, T - 2, T - 2); cx.strokeRect(X + 2, Y + 2, T - 4, T - 4);
    for (let i = 10; i < T; i += 10) { cx.beginPath(); cx.moveTo(X + i, Y + 4); cx.lineTo(X + i, Y + T - 4); cx.stroke(); }
    [...ids].forEach((k, i) => { cx.fillStyle = S.pads[k] && S.pads[k].on ? '#fff' : CH[k] || CYAN; cx.beginPath(); cx.arc(X + 20 - (ids.length - 1) * 4 + i * 8, Y + 20, 3, 0, 7); cx.fill(); });
    if (d.timer) text('⏱', X + 20, Y + 9, '#fff', 11);
  }
  for (const id in S.doors) { const d = S.doors[id]; if (d.timer) { const left = d.timer - (S.time - S.pads[d.need].edge); if (left > 0) for (const q of S.doorPos) if (q.id === id) { cx.fillStyle = '#fff'; cx.fillRect(q.cx * T + 4, q.cy * T + 34, 32 * left / d.timer, 3); } } }
  // портал
  const P = S.portal; glow(P.x, P.y, 46 + pulse * 8, GREEN, .7);
  cx.strokeStyle = GREEN; cx.lineWidth = 2.5; for (let i = 0; i < 3; i++) { cx.beginPath(); cx.arc(P.x, P.y, 6 + i * 5, clock * (2 + i) * (i % 2 ? -1 : 1), clock * (2 + i) * (i % 2 ? -1 : 1) + 3.8); cx.stroke(); }
  for (const q of S.shards) if (!q.got) { const y = q.y + Math.sin(clock * 3) * 3; glow(q.x, y, 22, GOLD, .8); cx.fillStyle = GOLD; cx.beginPath(); cx.moveTo(q.x, y - 9); cx.lineTo(q.x + 6, y); cx.lineTo(q.x, y + 9); cx.lineTo(q.x - 6, y); cx.fill(); }
  // призрак будущего эхо: где появится следующее
  if (mode === 'play' && S.echoes.length < S.def.echo) {
    const i = S.tick - (S.echoes.length + 1) * S.delayT, h = S.hist[Math.max(0, i)], [gx, gy] = mirrorPos(S, h[0], h[1]);
    cx.strokeStyle = 'rgba(168,107,255,.45)'; cx.lineWidth = 1.5; cx.setLineDash([3, 4]); cx.beginPath(); cx.arc(gx, gy, R, 0, 7); cx.stroke(); cx.setLineDash([]);
  }
  // следы эхо (куда пойдёт в ближайшую секунду)
  for (const e of S.echoes) {
    const from = S.tick - e.lag;
    cx.fillStyle = VIOLET;
    for (let k = 8; k <= 72; k += 8) { const h = S.hist[Math.max(0, Math.min(S.hist.length - 1, from + k))], [x, y] = mirrorPos(S, h[0], h[1]); cx.globalAlpha = .45 * (1 - k / 80); cx.fillRect(x - 2, y - 2, 4, 4); }
    cx.globalAlpha = 1;
  }
  // лазеры
  for (const b of S.beams.length ? S.beams : laserBeams(S)) {
    const ex = b.sx + b.dx * b.len, ey = b.sy + b.dy * b.len;
    const soon = !b.on && b.cycle && (S.time % b.cycle.period) > (b.cycle.on[0] - .6 + b.cycle.period) % b.cycle.period && (S.time % b.cycle.period) < b.cycle.on[0];
    cx.lineCap = 'round';
    if (b.on) { for (const [w, c] of [[11, 'rgba(255,77,134,.22)'], [5, PINK], [1.5, '#fff']]) { cx.strokeStyle = c; cx.lineWidth = w; cx.beginPath(); cx.moveTo(b.sx, b.sy); cx.lineTo(ex, ey); cx.stroke(); } glow(ex, ey, 14 + pulse * 5, PINK); }
    else { cx.strokeStyle = soon && (clock * 12 | 0) % 2 ? PINK : 'rgba(255,77,134,.28)'; cx.lineWidth = 1; cx.setLineDash([3, 7]); cx.beginPath(); cx.moveTo(b.sx, b.sy); cx.lineTo(ex, ey); cx.stroke(); cx.setLineDash([]); }
    cx.fillStyle = PINK; cx.fillRect(b.sx - 6 - b.dx * 4, b.sy - 6 - b.dy * 4, 12, 12);
  }
  for (const e of S.echoes) {
    orb(e.x, e.y, VIOLET, .62, e.frozen); text(e.n, e.x, e.y + 1, '#1a0840', 12);
    if (e.moving && Math.random() < .2) burst(e.x, e.y, VIOLET, 1, 15);
  }
  if (!S.dead) { orb(S.px, S.py, CYAN, 1); if (S.moving && Math.random() < .5) burst(S.px, S.py, CYAN, 1, 18); }
  for (const p of parts) { cx.globalAlpha = Math.max(0, p.life / p.max); cx.fillStyle = p.color; cx.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); }
  cx.globalAlpha = 1;
  if (S.def.dark) drawDark();
}
const dark = document.createElement('canvas'); dark.width = W; dark.height = H;
function drawDark() {
  const g = dark.getContext('2d');
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(2,2,9,.97)'; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'destination-out';
  const light = (x, y, r) => { const gr = g.createRadialGradient(x, y, r * .35, x, y, r); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  light(S.px, S.py, 110); light(S.portal.x, S.portal.y, 55);
  for (const e of S.echoes) light(e.x, e.y, 120);
  for (const p of S.padPos) light(p.x, p.y, 30);
  cx.drawImage(dark, 0, 0);
}

/* ---- главный цикл ---- */
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
  if (mode === 'play' || mode === 'lose' || mode === 'win' || mode === 'menu') {
    clock += dt; shake = Math.max(0, shake - dt);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .96; p.vy *= .96; p.life -= dt; }
    parts = parts.filter(p => p.life > 0);
  }
  if (mode === 'play') {
    let ix = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + joy.x;
    let iy = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + joy.y;
    acc += dt;
    while (acc >= DT) { acc -= DT; step(S, ix, iy); handleEvents(); }
    if (S.moving && !S.dead) { stepT -= dt; if (stepT <= 0) { SND.step(); stepT = .2; } }
    handleEvents();
    if (S.dead || S.won) { endTimer += dt; if (endTimer > .7) { if (S.won) finishWin(); else { attempts++; $('why').textContent = S.dead + '. Прошлое повторится — придумай его лучше.'; setMode('lose'); } } }
    hud();
  }
  draw();
}
load(0); setMode('menu'); resize();
requestAnimationFrame(frame);
window.__osa = { get S() { return S; }, load, get mode() { return mode; } };
})();
