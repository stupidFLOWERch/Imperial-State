// ---------- 军营里会动的东西 ----------
const SCONCE = [[3030, 700], [3560, 690], [4200, 690], [5020, 700], [6200, 680], [6760, 690], [7560, 680], [8330, 680], [8960, 660], [9290, 660], [4980, 1560], [5960, 1560], [6880, 1560], [7700, 1560], [8800, 300], [10010, 300], [10840, 300], [11300, 300], [7180, 300]].map(cxy), CFIRE = [CX + 1400 + 80, 840]; // 墙上的火把；营火
function campLights(L) { // 火把的光
  for (const s of SCONCE) if (onView(s[0], 200) && s[1] > cam.y - 200 && s[1] < cam.y + H + 200) L.push([LIGHT.torch, s[0], s[1] - 12 - LIGHT.torch.y * .5, .8, .5]);
  if (onView(CFIRE[0])) L.push([LIGHT.fire, CFIRE[0], CFIRE[1] + 90, .8, .8]); if (orb) L.push([LIGHT.fire, orb.x, orb.y + 60, .8, .6]);
}
function smallFlame(x, y, s, o = 0) { // 小火苗
  g.save(); g.globalCompositeOperation = 'lighter'; glow(x, y - 8 * s, 34 * s * pulse(LIGHT.torch, x), '#ff9d3c', .5); g.restore(); for (const [k, c] of [[1, '#ff8a2a'], [.68, '#ffc65a'], [.38, '#fff3c4']]) { const w = Math.sin(T * 7 + x + o) * 3 * k * s, h = (25 + Math.sin(T * 11 + x * 2) * 4) * k * s, a = 8.5 * k * s; pf(path(`M${x - a} ${y - 3}Q${x - a * 1.2} ${y - h * .45} ${x + w} ${y - h}Q${x + a * 1.2} ${y - h * .45} ${x + a} ${y - 3}Q${x} ${y + 5 * s} ${x - a} ${y - 3}Z`), c); }
}
function hammer(s, x, y) { // 重锤
  const a = Math.atan2(x - s[0], y - s[1]); hair(OUT, 11, [s[0], s[1], x - s[0], y - s[1]]); hair('#6d6f74', 5, [s[0], s[1], x - s[0], y - s[1]]); el(s[0], s[1], 12, 12, '#5a5a60', OUT, 4); g.save(); g.translate(x, y); g.rotate(-a);
  g.drawImage(baked('hammer', 110, 90, 55, 45, () => { vol('M-46 -24H46Q50 0 46 26H-46Q-50 0 -46 -24Z', '#6b6660', -26, 28, .6, 4); for (const d of [-1, 1]) { g.save(); g.scale(d, 1); vol('M30 -29H50V31H30Z', '#8d8374', -30, 32, .5, 3.4); g.restore(); } hair('rgba(255,226,176,.4)', 2, [-28, -18, 56, 0]); crown(g, 0, 2, .9, '#c9a05e'); }), -55, -45, 110, 90); g.restore();
}
function plank(f) { // 塌陷吊桥的一段
  const [x, y, w] = f.r, j = f.s ? rnd(-2, 2) : 0; g.save(); g.translate(x + j, y); g.rotate(f.s === 1 ? Math.sin(T * 40) * .01 : 0); g.drawImage(baked('plank' + w, w + 12, 54, 6, 12, () => { for (let i = 0; i < w / 24; i++) vol(`M${i * 24} ${hash(i) * 3}H${i * 24 + 22}V${20 + hash(i * 3) * 6}H${i * 24}Z`, i % 2 ? '#7d5c3f' : '#6a4e37', 0, 24, .5, 2.8); hair(OUT, 6, [0, 11, w, 0]); hair('#a88c5c', 2.6, [0, 11, w, 0]); }), -6, -12, w + 12, 54); g.restore();
}
function campProps() {
  for (const [x, y] of [[60, 900], [700, 900], [960, 840], [2210, 840], [2760, 840]]) holyFlag(CX + x, y);
  if (onView(CX + 760, 100)) stele(CX + 760, 900);
  // 营火
  if (onView(CFIRE[0], 100)) { const [x, y] = CFIRE; hair(OUT, 11, [x - 26, y - 2, 50, -9], [x + 26, y - 2, -50, -9]); hair('#6a4e37', 6, [x - 26, y - 2, 50, -9], [x + 26, y - 2, -50, -9]); smallFlame(x - 9, y - 8, 1.2, 2); smallFlame(x + 10, y - 8, 1.1, 5); smallFlame(x, y - 8, 1.8); }
  for (const [x, y] of SCONCE) if (onView(x, 60)) { hair(OUT, 9, [x, y + 26, 0, -26]); hair('#7a6242', 4.6, [x, y + 26, 0, -26]); pf(path(`M${x - 11} ${y - 6}H${x + 11}L${x + 6} ${y + 8}H${x - 6}Z`), '#8d7348', OUT, 3); smallFlame(x, y - 6, .95); }
  // 大吊桥和主堡铁闸
  if (onView(CX + 5550, 760)) { const k = save.gate ? clamp((T - gateT) / 1.1, 0, 1) : 0, e = k * k, a = -Math.PI / 2 * (1 - e) * .97, [bx, by, bw] = BRIDGE; g.save(); g.translate(bx + bw, by + 12); // 桥从主堡那一头放下来
    for (const u of [.42, .86]) hair(OUT, 4, [-8, -330, -Math.cos(a) * bw * u + 8, 330 + Math.sin(a) * bw * u]); g.rotate(-a); g.drawImage(baked('bridge', bw + 20, 60, 10, 20, () => { for (let i = 0; i < bw / 35; i++) vol(`M${i * 35} -12H${i * 35 + 33}V12H${i * 35}Z`, i % 2 ? '#775639' : '#654a33', -12, 14, .5, 3); hair(OUT, 9, [0, 14, bw, 0]); hair('#59402c', 5, [0, 14, bw, 0]); for (let i = 0; i < 7; i++) el(50 + i * 100, 0, 4, 4, '#a9a48f', OUT, 2); }), -bw - 10, -20, bw + 20, 60); g.restore();
    portcullis(GATE[0], GATE[1], GATE[2], GATE[3], save.gate ? clamp((T - gateT - .3) / .9, 0, 1) : 0); }
  if (onView(CX + 6120, 60)) { const x = CX + 6120, k = save.gate ? clamp((T - gateT) / .25, 0, 1) : 0; vol(P2(`M${x - 26} 842L${x - 20} 816H${x + 20}L${x + 26} 842Z`), '#6b6357', 814, 842, .5, 3); g.save(); g.translate(x, 822); g.rotate(-.6 + k * 1.2); hair(OUT, 9, [0, 0, 0, -48]); hair('#a9a48f', 5, [0, 0, 0, -48]); el(0, -50, 8, 8, save.gate ? '#8d7348' : '#ffcf72', OUT, 3); g.restore(); if (!save.gate) glow(x - 28, 782, 40, '#ffcf72', .4 + Math.sin(T * 3) * .12); }
  // 升降梯
  if (onView(ELEV.x + 120, 260)) { const e = ELEV, m = e.x + e.w / 2; for (const x of [e.x + 30, e.x + e.w - 30]) { hair(OUT, 6, [x, -330, 0, e.y + 330]); g.setLineDash([7, 6]); hair('#8a8578', 2.6, [x, -330 + e.y % 13, 0, e.y + 330 - e.y % 13]); g.setLineDash([]); } g.drawImage(baked('elev', e.w + 8, 60, 4, 10, () => { vol(`M0 0H${e.w}V34H0Z`, '#6b5038', 0, 36, .55, 4); for (let i = 1; i < 8; i++) hair('rgba(16,10,8,.55)', 2, [i * 30, 2, 0, 30]); for (const y of [4, 28]) { hair(OUT, 7, [0, y, e.w, 0]); hair('#b08f55', 3.6, [0, y, e.w, 0]); } crown(g, e.w / 2, 18, .7, '#e0bb6c'); }), e.x - 4, e.y - 10, e.w + 8, 60); glow(m, e.y + 16, 60, '#ffce7a', .22);
    if (Math.abs(p.x + 17 - m) < 120 && Math.abs(p.y + 60 - e.y) < 4 && e.y === e.stops[e.to] && mode === 'play') tipBox(m, e.y - 118, '{up} {down} 升降梯', clamp(e.t * 2, 0, 1)); }
  for (const e of GRATE) if (onView(e[0], 80)) { const [x, y] = e, u = grateUp(e), h = 92 * u; g.save(); g.beginPath(); g.rect(x - 60, y - 130, 120, 132); g.clip(); if (h > 1) for (let i = 0; i < 5; i++) { const a = x - 30 + i * 15; hair(OUT, 8, [a, y + 6, 0, -h + 12]); hair('#8b9095', 4, [a, y + 6, 0, -h + 12]); pf(path(`M${a - 6} ${y - h + 14}L${a} ${y - h - 8}L${a + 6} ${y - h + 14}Z`), '#c3c8ca', OUT, 2.6); } g.restore(); pf(path(`M${x - 40} ${y - 3}H${x + 40}V${y + 9}H${x - 40}Z`), '#4b4640', OUT, 3); for (let i = 0; i < 5; i++) el(x - 30 + i * 15, y + 2, 4.4, 2.4, '#0c0d12'); if (!u && (T + e[2]) % 2.4 > .75) for (let i = 0; i < 5; i++) glow(x - 30 + i * 15, y, 12, '#ff9d5a', .8); }
  for (const e of TURRET) if (onView(e[0], 80)) { const near = 1 - (T / 3 % 1), w = near < .18; g.save(); g.translate(e[0], e[1]); g.scale(-e[2], 1); hair(OUT, 10, [10, 8, -10, 28], [10, 8, 14, 28]); hair('#6a4e37', 5.4, [10, 8, -10, 28], [10, 8, 14, 28]); vol('M-26 -5H34V9H-26Z', '#7d5c3f', -6, 10, .5, 3); g.strokeStyle = OUT; g.lineWidth = 8; const b = path('M-14 -30Q-34 0 -14 30'); g.stroke(b); g.strokeStyle = '#c9a05e'; g.lineWidth = 4; g.stroke(b); hair('#efe2c4', 1.8, [-14, -30, w ? 34 : 6, 30], [-14, 30, w ? 34 : 6, -30]); vol('M4 -16H26V-4H4Z', '#8d7348', -16, -3, .4, 2.6); if (w) glow(-28, 0, 26, '#ffe08a', .9); g.restore(); }
  // 遗古回廊的门、信、圣辉台座
  if (onView(CX + 4610, 120)) galleryDoor(CX + 4610, 1700);
  if (onView(CX + 6090, 120)) { const x = CX + 6170; for (let i = 0; i < 6; i++) { g.save(); g.translate(x - 26 + i * 3, 333 - i * 4); g.rotate((hash(i) - .5) * .3); pf(P2('M-15 0H15V-7H-15Z'), '#e6d8b8', OUT, 2); g.restore(); } g.save(); g.translate(CX + 6090, 374); g.rotate(-.12); pf(P2('M-17 5H17V-14H-17Z'), '#f0e4c6', OUT, 2.6); hair('#a08a62', 1.6, [-15, -12, 15, 11], [15, -12, -15, 11]); el(0, -2, 3.6, 3.4, '#a33a3f'); g.restore(); if (!save.letter) glow(CX + 6090, 368, 46, '#ffe2a0', .45 + Math.sin(T * 2.6) * .15); smallFlame(x + 38, 326, .45); }
  if (onView(ORB[0], 200)) { g.save(); g.translate(ORB[0], 840); if (pic('pedestal')) g.drawImage(sprite('pedestalP', 330, 165, (q) => { q.scale(3, 3); setPic(q, 'pedestal', 256, 238, 55, 51, .207); }), -66, -61, 132, 66); else vol('M-60 0L-50 -16H-38V-34H38V-16H50L60 0Z', '#8d8374', -36, 2); g.restore(); }
  drawWing();
  if (doors === 1) for (const x of [AL - 40, AR]) portcullis(x, -200, 40, 580, 0);
}
function portcullis(x, y, w, h, up) { // 铁闸；up 0 放下，1 收起
  const yy = y - up * (h - 26); g.save(); g.beginPath(); g.rect(x - 8, y, w + 16, h + 4); g.clip(); for (let i = 0; i < 3; i++) { const a = x + w * (i + .5) / 3; hair(OUT, 10, [a, yy, 0, h - 12]); hair('#777d82', 5, [a, yy, 0, h - 12]); pf(path(`M${a - 6} ${yy + h - 14}L${a} ${yy + h + 3}L${a + 6} ${yy + h - 14}Z`), '#b4b9bb', OUT, 2.6); } for (let j = 30; j < h - 20; j += 58) { hair(OUT, 10, [x - 4, yy + j, w + 8, 0]); hair('#8d7348', 5, [x - 4, yy + j, w + 8, 0]); } g.restore();
}
function holyFlag(x, y) { // 军营的红旗：皇冠和爪印
  if (!onView(x, 130)) return; const n = Math.round(Math.sin(T * 1.5 + x) * 6); g.drawImage(baked('hflag' + n, 130, 290, 20, 280, () => { const f = n / 2; g.lineCap = g.lineJoin = 'round'; hair(BARK, 10, [0, 0, 0, -262]); hair('#8a7048', 5, [0, 0, 0, -262]); pf(P2('M-7 -258L0 -278L7 -258L0 -250Z'), '#d9b062', OUT, 2.6); const a = P2(`M4 -248Q${46 + f} -256 ${92 + f} -240L${74 + f} -196L${94 + f} -150Q${46 + f} -164 4 -152Z`), d = g.createLinearGradient(0, -250, 60, -150); d.addColorStop(0, '#97343c'); d.addColorStop(1, '#4b1c24'); pf(a, d, OUT, 3); g.save(); g.clip(a); hair('#c29a55', 3, [4, -240, 90, 4], [4, -160, 90, 4]); g.restore(); crown(g, 38 + f * .5, -212, .8, '#d9b062'); oval(g, 38 + f * .5, -184, 8, 6.6, '#d9b062'); for (const [u, v] of [[-10, -194], [-4, -198], [4, -198], [10, -194]]) oval(g, 38 + u + f * .5, v, 2.6, 3.8, '#d9b062'); }), x - 20, y - 280, 130, 290);
}
function campMap() { // 军营的区域地图
  save.rooms = save.rooms || []; const X = (x) => 268 + (x - CX) * .0665, Y = (y) => 330 + y * .185, has = (k) => save.rooms.includes(k), px = p.x + 17 - CX, py = p.y + 30, far = (r) => Math.min(...r.r.map((a) => Math.hypot(Math.max(a[0] - px, 0, px - a[2]), Math.max(a[1] - py, 0, py - a[3])))), vis = CROOMS.filter((r) => !r.hide || !r.hide()), cur = vis.reduce((a, b) => far(b) < far(a) ? b : a);
  const legend = [...LEG, ['power', '能力获取点'], ['door', '隐藏通道'], ['item', '重要物品'], ['exit', '区域出口']]; if (save.lost && landOf(save.lost.x) === 2) legend.push(['shard', '散落的光屑']);
  mapFrame('圣卫军营', '曾是镇守光明皇城的第一道铁壁雄关。如今灯灭了，宫门也关了，守到最后的圣卫军还在站岗，把小精灵当成了入侵者。', legend, () => {
    mapRooms(vis.map((r) => ({ r: r.r.map((a) => [a[0] + CX, a[1], a[2] + CX, a[3]]), seen: has(r.k), now: r === cur })), X, Y, CSOLID); const at = (k, id, x, y, s = .72) => has(k) && mapIcon(id, X(x + CX), Y(y), s);
    at('c-lamp', 'rest', 2880, 720); at('c-hall', 'rest', 7700, 650); at('c-top', 'rest', 9660, 270); if (!save.dash) at('c-altar', 'power', 9120, 650, .78); at('c-gallery', 'door', 4610, 1550, .6); at('c-letter', 'item', 6100, 270, .7); at('c-in', 'exit', 100, 760, .7); at('c-out', 'exit', 11350, 290, .7); if (has('c-top') || has('c-boss')) mapIcon('boss', X(10425 + CX), Y(170), .95); mapShard(X, Y); mapHero(X(p.x + 17), Y(py) - 2, .55);
  });
}
