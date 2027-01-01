// ---------- 地图界面 ----------
// 石框和图标在 assets/map/。画面用设计图的坐标（1672 宽），MAPK 是缩到游戏里的倍率。图没载入时用简单的底板和图标代替
const MAPK = .7655, MAPC = { line: '#e6e6a4', now: '#a9c272', on: '#8a9f62', offLine: '#a698b6', off: '#575069', cream: '#fff6e0', gold: '#e9cf9e', dim: '#b9a78a' };
const MAPI = {}; for (const k of ['panel', 'icons']) { const m = new Image(); m.onload = () => { MAPI[k] = m; }; m.src = `assets/map/${k}.webp`; }
const PEEK = .8; // 按住 Tab 时地图的不透明度，调低会更看得清后面的场景
let mapT = 0, peeking = false, peekCv = null; // mapT：地图打开的时间
function peekMap() { // 按住 Tab：游戏不停，地图半透明叠在上面。先画到另一张画布，再整张调淡
  if (!peekCv) peekCv = document.createElement('canvas'); if (peekCv.width !== cv.width || peekCv.height !== cv.height) { peekCv.width = cv.width; peekCv.height = cv.height; }
  const G = g, q = peekCv.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.clearRect(0, 0, peekCv.width, peekCv.height); q.setTransform(S, 0, 0, S, 0, 0);
  g = q; peeking = true; try { if (camp()) campMap(); else if (haven()) havenMap(); else if (wild()) wildMap(); else mapView(); } finally { g = G; peeking = false; }
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = PEEK * clamp((T - mapT) / .12, 0, 1); g.drawImage(peekCv, 0, 0); g.restore();
}
// 荒原的房间：[编号, 矩形...]，矩形是 左, 上, 右, 下，用荒原内部坐标。改关卡布局时这里也要跟着改；hide 是还没发现就不画的地方
const ROOMS = [
  { k: 'start', r: [[0, 640, 1600, 900]] }, { k: 'bridge', r: [[1600, 720, 2100, 1000]] }, { k: 'ruins', r: [[2100, 520, 2800, 800], [2800, 480, 3120, 650]] }, { k: 'ring', r: [[3120, 300, 3760, 560], [3760, 330, 3900, 450]] },
  { k: 'lower', r: [[2800, 690, 3800, 900]] }, { k: 'arrow', r: [[3800, 700, 5000, 900]] }, { k: 'shrine', r: [[5000, 560, 5800, 900]] },
  { k: 'cave', r: [[2860, 1180, 4700, 1400], [3860, 900, 4100, 1180]] }, { k: 'high', r: [[3900, 90, 5400, 300]] }, { k: 'ledge', r: [[5400, 70, 6700, 300], [5610, 300, 5770, 560]] },
  { k: 'sky1', r: [[2380, -700, 2840, -460]] }, { k: 'sky2', r: [[2840, -590, 4120, -390]] }, { k: 'sky3', r: [[4120, -660, 4390, -400]] }, { k: 'stair', r: [[4390, -480, 5000, -90], [5000, -210, 5400, 170]] }, { k: 'sky4', r: [[5400, -400, 5920, -150]] },
  { k: 'beacon', r: [[60, 1690, 800, 1960], [800, 1760, 1250, 2060]] }, { k: 'wind', r: [[540, 900, 740, 1690]], hide: () => !save.fa }, { k: 'west', r: [[1250, 1720, 3300, 1960], [2960, 1400, 3200, 1720]] },
  { k: 'crystal', r: [[3300, 1860, 4700, 2260]] }, { k: 'bulb', r: [[4400, 1610, 4700, 1860]], hide: () => !save.bulb && !(save.rooms || []).includes('bulb') }, { k: 'east', r: [[4700, 1720, 6500, 1960]] }, { k: 'depth', r: [[6500, 1600, 8100, 1960]] }, { k: 'nook', r: [[8100, 1800, 8360, 1960]], hide: () => !(save.rooms || []).includes('nook') },
  { k: 'road', r: [[8360, 1780, 8700, 1960], [8700, 1380, 9520, 2040], [9520, 1380, 10020, 1720], [10020, 1380, 10560, 2040], [10560, 1380, 11460, 1760]], hide: () => !(save.rooms || []).includes('road') },
  { k: 'canyon', r: [[6700, 0, 8100, 400], [6880, 400, 7200, 1600]] }, { k: 'camp', r: [[8100, 40, 8700, 300], [8700, -80, 9600, 180]] }, { k: 'gate', r: [[9600, 60, 10320, 300]] }, { k: 'arena', r: [[10320, 170, 10600, 300], [10600, -160, 11700, 300]] }, { k: 'exit', r: [[11700, 140, 12300, 300]] },
];
const inRoom = (r, x, y) => r.r.some((a) => x >= a[0] && x < a[2] && y >= a[1] - 60 && y <= a[3]);
function roomStep() { // 走进哪个房间就记下来；旧存档没有这一项，用以前记的格子推算
  if (!save.rooms) save.rooms = ROOMS.filter((r) => { const a = r.r[0]; for (let x = a[0] + 60; x < a[2]; x += 120) if (save.cells.includes(Math.floor(x / 400) + ',' + Math.floor((a[3] - 30) / 400))) return true; return false; }).map((r) => r.k);
  const x = p.x + 17 - WX, y = p.y + 30; for (const r of ROOMS) if (!save.rooms.includes(r.k) && inRoom(r, x, y)) save.rooms.push(r.k);
}
function mapIcon(k, x, y, s = 1) { // 图标：0 Boss、1 休息点、2 能力、3 隐藏通道来自设计图，其余用代码画
  const i = { boss: 0, rest: 1, power: 2, door: 3 }[k]; if (i !== undefined && MAPI.icons) { const d = 62 * s; g.drawImage(MAPI.icons, i * 100, 0, 100, 100, x - d / 2, y - d / 2, d, d); return; }
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = g.lineCap = 'round'; const f = (d, c = MAPC.cream) => { const a = P2(d); g.strokeStyle = '#2c201a'; g.lineWidth = 6; g.stroke(a); g.fillStyle = c; g.fill(a); };
  if (k === 'exit') f('M-20 -3H6V-12L22 0L6 12V3H-20Z'); else if (k === 'fire') { f('M-15 4H15L10 12H5V20H-5V12H-10Z'); f('M0 -22Q13 -9 9 1H-9Q-12 -6 -6 -11Q-5 -7 -2 -7Q-4 -15 0 -22Z', '#ffbe5c'); } else if (k === 'fire0') f('M-15 -2H15L10 7H5V18H-5V7H-10Z', '#9d93a8');
  else if (k === 'item') { f('M-6 -20H6V-13Q15 -6 12 6Q8 17 0 17Q-8 17 -12 6Q-15 -6 -6 -13Z'); g.fillStyle = '#d99a3c'; g.fill(P2('M0 -6Q8 2 0 12Q-8 2 0 -6Z')); } else if (k === 'boss') f('M-16 -20Q-20 -8 -11 -6Q0 -12 11 -6Q20 -8 16 -20Q26 -4 13 4Q13 13 6 14V20H-6V14Q-13 13 -13 4Q-26 -4 -16 -20Z'); else if (k === 'rest') f('M-20 0H20V6H14V16H9V6H-9V16H-14V6H-20ZM-15 -12H15V-6H-15Z'); else if (k === 'power') f('M0 14Q-22 8 -22 -16Q-8 -12 0 0Q8 -12 22 -16Q22 8 0 14Z'); else f('M-18 14V-2Q0 -30 18 -2V14H8V2Q0 -8 -8 2V14Z', '#b07ae0');
  g.restore();
}
function mapHero(x, y, s = 1, r = 44) { // 当前位置：小精灵的头
  glow(x, y, r * s, '#ffb038', .75 + Math.sin(T * 4) * .15); g.save(); g.translate(x, y); g.scale(s, s);
  if (heroOn()) { const [u, v, w, , ax] = HF.id0, h = 122; g.drawImage(heroImg, u, v, w, h, -ax * .42, -h * .23, w * .42, h * .42); } else { g.translate(0, 22); g.scale(.85, .85); heroHead(); } g.restore();
}
function mapRooms(rooms, X, Y, solids) { // rooms：{ r, seen, now }。未探索的先画，已探索的盖在上面
  for (const seen of [false, true]) { const L = rooms.filter((r) => r.seen === seen); if (!L.length) continue; const rect = (a) => [X(a[0]), Y(a[1]), X(a[2]) - X(a[0]), Y(a[3]) - Y(a[1])];
    g.fillStyle = 'rgba(8,10,18,.55)'; for (const r of L) for (const a of r.r) { const [x, y, w, h] = rect(a); g.fillRect(x - 5, y - 5, w + 10, h + 10); }
    g.fillStyle = seen ? MAPC.line : MAPC.offLine; for (const r of L) for (const a of r.r) { const [x, y, w, h] = rect(a); g.fillRect(x - 2.4, y - 2.4, w + 4.8, h + 4.8); }
    for (const r of L) { g.fillStyle = seen ? r.now ? MAPC.now : MAPC.on : MAPC.off; for (const a of r.r) g.fillRect(...rect(a)); }
    if (seen) for (const r of L) { g.save(); g.beginPath(); for (const a of r.r) g.rect(...rect(a)); g.clip(); g.fillStyle = 'rgba(52,66,40,.75)'; for (const s of solids) if (s[3] < 70) g.fillRect(X(s[0]), Y(s[1]), Math.max(4, X(s[0] + s[2]) - X(s[0])), 3.4); g.fillStyle = 'rgba(255,255,230,.07)'; for (const a of r.r) { const [x, y, w, h] = rect(a); g.fillRect(x, y, w, h * .4); } g.restore(); } }
}
function mapFrame(name, desc, legend, body) { // 石框、标题、右边的说明和图例；body 画左边的路线
  const a = peeking ? 1 : clamp((T - mapT) / .12, 0, 1); if (!peeking) { g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(6,9,16,.74)'; g.fillRect(0, 0, W, H); g.restore(); if (a < .3) return; }
  const k = Math.min(MAPK, (W - 12) / 1410), t = (s, x, y, sz, c = MAPC.cream, al = 'left') => text(s, x, y, sz, c, al); g.save(); g.translate(W / 2, H / 2); g.scale(k, k); g.translate(-836, -470);
  if (MAPI.panel) g.drawImage(MAPI.panel, 130, 28); else { g.fillStyle = 'rgba(30,37,50,.97)'; g.strokeStyle = '#8d8f98'; g.lineWidth = 12; g.beginPath(); g.roundRect(205, 90, 1262, 730, 14); g.fill(); g.stroke(); }
  g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 6; const fit = (s, x, y, sz, w, c, al) => { g.font = '600 ' + sz + 'px ' + KAI; t(s, x, y, Math.min(sz, sz * w / g.measureText(tr(s)).width), c, al); };
  fit(name, 836, 145, 46, 262, '#f6e3bd', 'center'); fit('区域地图', 836, 190, 24, 130, '#f6e3bd', 'center'); fit(name, 1114, 255, 34, 300, '#f6e3bd'); wrap(tr(desc), 1112, 298, 304, opt.lang === 'en' ? 16 : 18, MAPC.cream, opt.lang === 'en' ? 22 : 25);
  g.shadowBlur = 0; g.fillStyle = MAPC.dim; g.globalAlpha = .55; g.fillRect(1076, 228, 1.6, 552); g.fillRect(1112, 268, 302, 1.4); g.fillRect(1112, 396, 122, 1.4); g.fillRect(1292, 396, 122, 1.4); g.globalAlpha = 1; g.strokeStyle = MAPC.gold; g.lineWidth = 2; g.stroke(P2('M1263 387L1273 396L1263 405L1253 396ZM1250 392Q1240 388 1244 397Q1248 401 1253 396M1276 392Q1286 388 1282 397Q1278 401 1273 396')); g.fillStyle = MAPC.gold; g.fillRect(1261, 394, 4, 4);
  t('图例', 1120, 436, 25, '#f6e3bd'); const dy = Math.min(35, 330 / legend.length); legend.forEach(([i, s], n) => { const y = 466 + n * dy; if (i === 'hero') mapHero(1160, y + 1, .5, 32); else if (i[0] === '#') { const [f, l] = i.split(' '); g.fillStyle = f; g.strokeStyle = l; g.lineWidth = 2.4; g.beginPath(); g.roundRect(1140, y - 10, 40, 21, 4); g.fill(); g.stroke(); } else if (i === 'shard') shard(1160, y, .9); else mapIcon(i, 1160, y, .62); fit(s, 1212, y + 7, 19, 170, MAPC.cream); });
  body(); // 左下角的按键提示
  if (!TOUCH) { const key = (s, x) => { g.font = '700 20px ' + KAI; const w = Math.max(38, g.measureText(s).width + 24); keyCap(x, 743, w, 31); g.font = '700 20px ' + KAI; g.textAlign = 'center'; g.fillStyle = TIP.keyText; g.fillText(s, x + w / 2, 765.5); return x + w + 10; }, say2 = (s, x) => { t(s, x, 765, 20, '#f3e6c8'); g.font = '600 20px ' + KAI; return x + g.measureText(tr(s)).width + 26; }; let x = 322; if (BIND.Tab === 'peek') x = say2('（按住）查看地图', key('Tab', x)); say2('打开 / 关闭', key(keyName(keyOf('map')), x)); }
  g.restore();
}
const LEG = [[MAPC.now + ' #f6f3b8', '所在区域'], [MAPC.on + ' ' + MAPC.line, '已探索区域'], [MAPC.off + ' ' + MAPC.offLine, '未探索区域'], ['hero', '当前位置'], ['boss', '区域 Boss'], ['rest', '休息点']];
const landOf = (x) => x > 39000 ? 3 : x > 25000 ? 2 : x > 9000 ? 1 : 0; // 在哪一张大地图
const mapShard = (X, Y) => { const l = save.lost; if (l && landOf(l.x) === landOf(p.x)) { glow(X(l.x), Y(l.y - 40), 30, '#ff9d3c', .8); shard(X(l.x), Y(l.y - 40) + Math.sin(T * 4) * 2, 1.2); } };
function wildMap() {
  roomStep(); const X = (x) => 268 + (x - WX) * .0621, Y = (y) => 248 + (y + 700) * .152, has = (k) => save.rooms.includes(k), px = p.x + 17 - WX, py = p.y + 30, far = (r) => Math.min(...r.r.map((a) => Math.hypot(Math.max(a[0] - px, 0, px - a[2]), Math.max(a[1] - py, 0, py - a[3])))), vis = ROOMS.filter((r) => !r.hide || !r.hide()), cur = vis.reduce((a, b) => far(b) < far(a) ? b : a);
  const legend = [...LEG, ['power', '能力获取点'], ['fire', '烽火台'], ['item', '重要物品'], ['door', '隐藏通道'], ['exit', '区域出口']]; if (save.lost && save.lost.x > 9000 && save.lost.x < 25000) legend.push(['shard', '散落的光屑']);
  mapFrame('九天荒原', '曾是连接万古帝域与四方兽族的广袤荒原，如今残垣遍野，古战迹与风化巨碑散落，草木复生，仍能感受到昔日大战的余威。', legend, () => {
    mapRooms(vis.map((r) => ({ r: r.r.map((a) => [a[0] + WX, a[1], a[2] + WX, a[3]]), seen: has(r.k), now: r === cur })), X, Y, WSOLID.concat(FLOORS.filter((f) => f.sky).map((f) => f.r))); const at = (k, id, x, y, s = .72) => has(k) && mapIcon(id, X(x + WX), Y(y), s);
    at('ring', 'rest', 3440, 430); at('east', 'rest', 5080, 1840); at('gate', 'rest', 9900, 180); at('beacon', save.fa ? 'fire' : 'fire0', 330, 1830, .8); at('sky1', save.fb ? 'fire' : 'fire0', 2590, -580, .8);
    if (!cracked(ROADWALL)) at('nook', 'door', 8330, 1870, .5); at('road', 'rest', 10780, 1640); at('road', 'door', 11240, 1640, .6);
    at('cave', 'door', 4560, 1290, .56); if (!save.bulb) at('bulb', 'item', 4550, 1730, .72); at('exit', 'exit', 12000, 220, .8); if (has('gate') || has('arena')) mapIcon('boss', X(11150 + WX), Y(70), .95); mapShard(X, Y); mapHero(X(p.x + 17), Y(py) - 2, .55);
  });
}
function mapView() { // 永夜裂口到光明皇城：四个区域横着排开
  const X = (x) => 268 + (x + 1500) * .1, Y = (y) => 470 + (y - 700) * .3, z = Math.min(3, zoneAt(p.x)), rooms = [0, 1, 2, 3].map((i) => ({ r: [[Math.max(-1500, ZONES[i].x), 480, i < 3 ? ZONES[i + 1].x : 6200, 900]], seen: !!save.seen[i], now: i === z }));
  const legend = [...LEG, ['exit', '区域出口']]; if (save.lost && save.lost.x < 9000) legend.push(['shard', '散落的光屑']);
  mapFrame(ZONES[z].n, ZONES[z].s, legend, () => { mapRooms(rooms, X, Y, SOLID.filter((s) => s[0] < 9000 && s[1] > 480)); for (let i = 0; i < 4; i++) { const a = rooms[i].r[0]; text(save.seen[i] ? ZONES[i].n : '？', (X(a[0]) + X(a[2])) / 2, Y(900) + 40, 22, save.seen[i] ? MAPC.cream : '#8d83a0'); }
    if (save.seen[1]) { mapIcon('rest', X(270), Y(690), .72); mapIcon('exit', X(-455), Y(560), .6); } if (save.seen[3]) { mapIcon('rest', X(4680), Y(690), .72); mapIcon('exit', X(4545), Y(560), .6); } mapShard(X, Y); mapHero(X(p.x + 17), Y(p.y + 10), .55); });
}
