// ---------- 大地图：所有区域，选一个可以放大 ----------
// M 先打开大地图，再放大成区域地图（map-view.js）；按住 Tab 还是直接看所在的区域
// 位置照 docs/new-map-reference.png。没去过的只画灰色的轮廓，名字写成“？”。做了新地图，给那一格加上 land、z、s、lamps 就能选
// r 是几个矩形拼成的形状 [x, y, 宽, 高]，用 1280×720 的画面坐标；at 是名字的位置；land 是哪一张区域地图，z 是 ZONES 的编号；art 是去过以后里面的线画
const AREAS = [
  { k: 'wake', n: '苏醒之地', c: '#9fb58a', r: [[46, 372, 128, 62], [70, 348, 60, 32]], at: [110, 408], land: 3, z: [6], s: '一个没有名字的角落', art: 'M84 434V418H122V434M84 424H122M150 434Q148 424 156 418M150 434Q154 428 146 420' },
  { k: 'home', n: '旅者营地', c: '#f0b65c', r: [[204, 352, 170, 62], [240, 324, 84, 36]], at: [289, 384], land: 3, z: [7], s: '走累的人，都在这里歇脚', lamps: ['home'], art: 'M214 414L232 394L250 414M328 414L346 394L364 414M232 394V414M346 394V414M282 350Q272 340 282 330Q292 340 282 350' },
  { k: 'wild', n: '九天荒原', c: '#9ccb78', r: [[286, 236, 190, 58], [330, 204, 96, 42], [400, 276, 90, 30]], at: [381, 262], land: 1, z: [4], s: '旧战场的草，又长出来了', lamps: ['ring', 'deep', 'gate', 'old'], art: 'M344 246V222Q356 208 368 222V246M392 246V216H404V246M296 294Q298 284 292 278M296 294Q300 286 306 282M452 306Q454 296 448 290M452 306Q456 298 462 294M474 306Q476 298 470 292M474 306Q479 298 484 296' },
  { k: 'camp', n: '圣卫军营', c: '#e0a868', r: [[352, 128, 164, 60], [392, 100, 64, 36], [482, 108, 62, 54]], at: [434, 160], land: 2, z: [5], s: '灯灭以后，还有人在站岗', lamps: ['camp1', 'camp2', 'camp3'], art: 'M362 188L376 170L390 188M404 188L418 170L432 188M500 108V124H510V108M520 108V124H530V108M424 128V108L440 114L424 120' },
  { k: 'palace', n: '光明皇城', c: '#f2d27a', r: [[580, 116, 272, 64], [638, 86, 154, 40], [692, 62, 48, 34]], at: [716, 152], land: 0, z: [0, 1, 2, 3], s: '空了很久', lamps: ['lamp'], art: 'M600 180V150L608 132L616 150V180M816 180V150L824 132L832 150V180M652 126V104L660 90L668 104V126M764 126V104L772 90L780 104V126M704 96V82L716 66L728 82V96' },
  { k: 'moon', r: [[934, 138, 204, 56], [984, 106, 98, 42], [1112, 114, 52, 52]] }, { k: 'hall', r: [[528, 232, 96, 104], [500, 300, 110, 46]] }, { k: 'altar', r: [[652, 232, 142, 86], [690, 204, 66, 36]] }, { k: 'woods', r: [[852, 232, 110, 62], [900, 276, 142, 56], [960, 248, 62, 42]] },
  { k: 'tower', r: [[1138, 212, 72, 152], [1100, 300, 134, 50]] }, { k: 'field', r: [[196, 468, 212, 60], [240, 440, 110, 40]] }, { k: 'night', r: [[472, 400, 332, 70], [530, 372, 122, 36], [690, 378, 72, 32], [760, 440, 88, 46]] }, { k: 'seal', r: [[918, 400, 232, 58], [980, 374, 92, 36], [1120, 420, 92, 38]] },
  { k: 'ants', r: [[296, 590, 404, 52], [370, 554, 202, 46], [262, 560, 72, 50]] }, { k: 'abyss', r: [[826, 540, 214, 60], [870, 590, 112, 46], [1000, 520, 62, 50]] }
];
const ROADS = [['wake', 'home', 'M174 392H204'], ['home', 'wild', 'M374 372H420V306'], ['wild', 'camp', 'M378 204V188'], ['camp', 'palace', 'M544 140H580'], ['wild', 'hall', 'M476 262H528'], ['home', 'field', 'M270 414V440'], ['palace', 'altar', 'M716 180V204'], ['palace', 'moon', 'M852 158H934'], ['hall', 'night', 'M566 346V372'], ['altar', 'night', 'M724 318V378'], ['altar', 'woods', 'M794 276H852'], ['moon', 'tower', 'M1164 150H1180V212'], ['woods', 'seal', 'M1010 332V374'], ['woods', 'tower', 'M1042 312H1100'], ['field', 'ants', 'M390 528V554'], ['night', 'ants', 'M600 470V590'], ['seal', 'abyss', 'M1030 458V520'], ['ants', 'abyss', 'M700 616H790V570H826'], ['night', 'seal', 'M848 440H918']];
const areaOf = (k) => AREAS.find((a) => a.k === k), areaSeen = (a) => !!a.z && a.z.some((z) => save.seen[z]), areaHere = () => { const l = landOf(p.x); return l === 3 ? p.x + 17 - HX >= HCAMP && p.y < 1000 ? 'home' : 'wake' : ['palace', 'wild', 'camp'][l]; };
let mapSel = 'wake', mapZoom = false, mapZ = 0; // 选中的区域；是不是已经放大；放大的进度 0–1
function openMap() { mode = 'map'; mapT = T; mapZoom = false; mapZ = 0; mapSel = areaHere(); clear(); }
function zoomMap(on) { if (on === mapZoom) return; mapZoom = on; if (on) mapLand = areaOf(mapSel).land; sfx(on ? 420 : 560, on ? 620 : 400, .1, 'sine', .05); }
function pickArea(k) { if (k && k !== mapSel) { mapSel = k; sfx(700, 760, .05, 'sine', .035); } }
function nextArea(dx, dy) { // 往按的方向找最近、去过的区域
  const mid = (a) => a.at, [x, y] = mid(areaOf(mapSel)); let best = null, bd = 1e9;
  for (const a of AREAS) if (a.k !== mapSel && areaSeen(a)) { const [u, v] = mid(a), f = (u - x) * dx + (v - y) * dy, s = Math.abs((u - x) * dy) + Math.abs((v - y) * dx); if (f > 12 && f + s * 1.6 < bd) { bd = f + s * 1.6; best = a.k; } } pickArea(best);
}
function mapStep(dt) {
  mapZ = clamp(mapZ + (mapZoom ? dt : -dt) / (calm.matches ? .01 : .24), 0, 1); if (P.map || P.pause && !mapZoom) { mode = 'play'; return; }
  const ok = P.use || P.atk || P.jump; if (mapZoom) { if (ok || P.pause) zoomMap(false); return; }
  if (P.left) nextArea(-1, 0); if (P.right) nextArea(1, 0); if (P.up) nextArea(0, -1); if (P.down) nextArea(0, 1); if (ok) zoomMap(true);
}
// 鼠标和触屏：指着就选中，点一下放大，再点一下回来；滚轮也可以
const mapK = () => Math.min(1, W / 1280), mapAt = (e) => { const r = cv.getBoundingClientRect(), k = mapK(), x = ((e.clientX - r.left) / r.width * W - W / 2) / k + 640, y = ((e.clientY - r.top) / r.height * H - H / 2) / k + 360, a = AREAS.find((q) => areaSeen(q) && q.r.some((b) => x > b[0] - 6 && x < b[0] + b[2] + 6 && y > b[1] - 6 && y < b[1] + b[3] + 6)); return a && a.k; };
cv.addEventListener('pointermove', (e) => { if (mode === 'map' && !mapZoom) pickArea(mapAt(e)); });
cv.addEventListener('pointerdown', (e) => { if (mode !== 'map' || e.button) return; if (mapZoom) return zoomMap(false); const k = mapAt(e); if (k) { pickArea(k); zoomMap(true); } });
cv.addEventListener('wheel', (e) => { if (mode === 'map' && Math.abs(e.deltaY) > 4) zoomMap(e.deltaY < 0); }, { passive: true });
function keyHints(L, x, y) { // 一排按键提示：[按键, 说明]
  for (const [s, d] of L) { g.font = '700 20px ' + KAI; const w = Math.max(38, g.measureText(s).width + 24); keyCap(x, y - 22, w, 31); g.font = '700 20px ' + KAI; g.textAlign = 'center'; g.fillStyle = TIP.keyText; g.fillText(s, x + w / 2, y + .5); x += w + 10; text(d, x, y, 20, '#f3e6c8', 'left'); g.font = '600 20px ' + KAI; x += g.measureText(tr(d)).width + 26; }
}
function areaShape(a, seen, on) {
  const f = (d, c) => { g.fillStyle = c; g.beginPath(); for (const [x, y, w, h] of a.r) g.roundRect(x - d, y - d, w + d * 2, h + d * 2, 7 + d); g.fill(); }; // 一次填满，重叠的地方颜色才一样
  if (on) { g.save(); g.shadowColor = a.c; g.shadowBlur = 26 + Math.sin(T * 3.4) * 6; f(4.5, a.c); g.restore(); } f(seen ? on ? 4.5 : 3 : 2, seen ? on ? '#fff3cf' : a.c : '#3b4150'); f(0, seen ? '#10151b' : '#0c1016');
  if (!seen) return; g.save(); g.globalAlpha = on ? .3 : .17; f(0, a.c); g.globalAlpha = on ? .9 : .6; g.strokeStyle = a.c; g.lineWidth = 1.8; g.lineCap = g.lineJoin = 'round'; g.stroke(P2(a.art)); g.restore();
}
function worldMap() {
  const k = mapK(), seen = (q) => areaSeen(areaOf(q)), here = areaHere(), sel = areaOf(mapSel); g.fillStyle = 'rgba(5,8,13,.93)'; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H / 2); g.scale(k, k); g.translate(-640, -360);
  glow(716, 260, 420, '#5d5230', .16); text('万古帝域', 48, 88, 38, '#f6e3bd', 'left'); text('大地图', 50, 118, 20, MAPC.dim, 'left'); g.fillStyle = MAPC.dim; g.globalAlpha = .6; g.fillRect(48, 132, 190, 1.4); g.globalAlpha = 1;
  g.lineCap = g.lineJoin = 'round'; for (const [a, b, d] of ROADS) { const on = seen(a) && seen(b); g.setLineDash(on ? [] : [3, 9]); g.strokeStyle = on ? '#c9ad74' : '#363c4a'; g.lineWidth = on ? 5 : 3; g.stroke(P2(d)); } g.setLineDash([]);
  for (const a of AREAS) if (a.k !== mapSel) areaShape(a, areaSeen(a), false); areaShape(sel, true, true);
  for (const a of AREAS) { const on = areaSeen(a), [x, y] = a.at || [a.r[0][0] + a.r[0][2] / 2, a.r[0][1] + a.r[0][3] / 2 + 7]; if (on) { g.save(); g.shadowColor = '#05080c'; g.shadowBlur = 8; const s = base(a.n); g.font = '600 20px ' + KAI; const z = Math.min(20, 20 * (a.r[0][2] - 14) / g.measureText(s).width); text(a.n, x, y, z, a.k === mapSel ? '#fff8e2' : '#efe2c2'); text(a.n, x, y, z, a.k === mapSel ? '#fff8e2' : '#efe2c2'); g.restore(); } else text('？', x, y, 20, '#586072'); }
  const h = areaOf(here); mapHero(h.at[0], h.r[0][1] - 12, .62); // 小精灵在哪一区
  const l = save.lost; if (l) { const q = areaOf(['palace', 'wild', 'camp', l.x - HX >= HCAMP && l.y < 1000 ? 'home' : 'wake'][landOf(l.x)]), b = q.r[0]; glow(b[0] + b[2] - 16, b[1] + 12, 24, '#ff9d3c', .8); shard(b[0] + b[2] - 16, b[1] + 12 + Math.sin(T * 4) * 2, .9); }
  text(sel.n, 1232, 612, 28, '#f6e3bd', 'right'); text(sel.s, 1232, 640, 18, MAPC.cream, 'right'); if (sel.lamps) { const n = sel.lamps.filter(lampOn).length; text(base('点亮的灯盏') + ' ' + n + ' / ' + sel.lamps.length, 1232, 666, 17, n === sel.lamps.length ? '#ffcf72' : MAPC.dim, 'right'); }
  if (!TOUCH) keyHints([[keyName(keyOf('use')), '放大这一区'], [keyName(keyOf('map')), '关闭']], 48, 690); else text('点一下区域可以放大', 48, 690, 20, '#f3e6c8', 'left'); g.restore();
}
const LANDMAP = () => [mapView, wildMap, campMap, havenMap][mapLand]();
function ghostMap(draw, al, s, x, y) { // 先画到另一张画布，再调淡、缩放贴上来
  if (!peekCv) peekCv = document.createElement('canvas'); if (peekCv.width !== cv.width || peekCv.height !== cv.height) { peekCv.width = cv.width; peekCv.height = cv.height; }
  const G = g, q = peekCv.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.clearRect(0, 0, peekCv.width, peekCv.height); q.setTransform(S, 0, 0, S, 0, 0); g = q; try { draw(); } finally { g = G; }
  g.save(); g.globalAlpha = al; g.translate(x, y); g.scale(s, s); g.translate(-x, -y); g.drawImage(peekCv, 0, 0, W, H); g.restore();
}
function drawMap() { // 放大时：大地图往选中的那一区推进，区域地图同时淡入
  if (mapZ >= 1) { g.fillStyle = 'rgba(5,8,13,.55)'; g.fillRect(0, 0, W, H); LANDMAP(); return; } if (mapZ <= 0) { const a = clamp((T - mapT) / .14, 0, 1); if (a < 1) ghostMap(worldMap, a, 1, 0, 0); else worldMap(); return; }
  const e = mapZ * mapZ * (3 - 2 * mapZ), k = mapK(), [x, y] = areaOf(mapSel).at, X = (x - 640) * k + W / 2, Y = (y - 360) * k + H / 2; g.fillStyle = `rgba(5,8,13,${.93 - e * .38})`; g.fillRect(0, 0, W, H); ghostMap(worldMap, 1 - e, 1 + e * 1.6, X, Y); ghostMap(LANDMAP, e, .6 + e * .4, X + (W / 2 - X) * e, Y + (H / 2 - Y) * e);
}
function mapWay(x, y, a, name, tx, ty, al = 'center') { // 出口的箭头：a 是方向（0 右，π 左，-π/2 上），旁边写着通往哪里
  const s = Math.sin(T * 3.4) * 2.5; g.save(); g.translate(x + Math.cos(a) * s, y + Math.sin(a) * s); g.rotate(a); glow(0, 0, 24, '#ffdf9a', .5); const d = P2('M-9 -5H2V-12L15 0L2 12V5H-9Z'); g.lineJoin = 'round'; g.strokeStyle = '#2c201a'; g.lineWidth = 6; g.stroke(d); g.fillStyle = '#fff0c4'; g.fill(d); g.restore();
  g.save(); g.shadowColor = '#05080c'; g.shadowBlur = 6; text(name, tx, ty, opt.lang === 'en' ? 17 : 21, '#fff0c4', al); text(name, tx, ty, opt.lang === 'en' ? 17 : 21, '#fff0c4', al); g.restore();
}
