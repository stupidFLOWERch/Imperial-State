// ---------- 存档点：余烬灯盏 · 灯泡花祭坛 ----------
// 照 docs/checkpoint-reference.webp 画。形状用设定图的坐标：祭坛底部中点是 (727, 1000)，ALTAR.k 是缩到游戏里的倍率
const ALTARS = {
  moss: { top: ['#a09c84', '#77796a'], left: ['#74786c', '#4f5650'], right: ['#555c56', '#343b3a'], line: '#1c2322', carve: '#a3a48e', dent: '#3b423e', moss: MOSS },               // 九天荒原 · 青苔石座
  gold: { top: ['#f6ecd2', '#d2c2a0'], left: ['#d8caa8', '#a8987a'], right: ['#a99a7e', '#776a55'], line: '#33291d', carve: '#e0b45e', dent: '#8d7b5c', moss: null },               // 光明皇城 · 鎏金白石
  dark: { top: ['#58536a', '#3c384c'], left: ['#3b374a', '#262330'], right: ['#2a2736', '#191722'], line: '#0d0b13', carve: '#8f76c4', dent: '#1b1826', moss: null, violet: true }    // 永夜暗影 · 幽影黑石（还没有地方用到）
};
const LITAT = {}, lampOn = (id) => id === 'lamp1' ? !!save.lit : save.lamps.includes(id), lampK = (id) => lampOn(id) ? clamp((T - (LITAT[id] ?? -9)) / .35, 0, 1) : 0; // 点亮以后，火苗用 0.35 秒长大
const poly = (...a) => { let d = 'M' + a[0] + ' ' + a[1]; for (let i = 2; i < a.length; i += 2) d += 'L' + a[i] + ' ' + a[i + 1]; return new Path2D(d + 'Z'); };
function altarBake(k, x0, y0, x1, y1, fn) { // 一层祭坛贴图；x0..y1 是设定图坐标里的范围
  const z = ALTAR.k * 3; return sprite('altar' + k, Math.ceil((x1 - x0) * z), Math.ceil((y1 - y0) * z), (q) => { q.scale(z, z); q.translate(-x0, -y0); q.lineCap = q.lineJoin = 'round'; fn(q); });
}
function altarStone(q, t, seed) { // 石座、台阶和两边的长椅
  const r = rng(seed), face = (d, c, y0, y1, w = 9) => { q.fillStyle = ramp(q, y0, y1, ...c); q.fill(d); q.save(); q.clip(d); for (let i = 0; i < 46; i++) { q.globalAlpha = .05 + r() * .1; oval(q, 240 + r() * 1010, y0 + r() * (y1 - y0), 5 + r() * 26, 2 + r() * 8, r() > .5 ? '#fff6dc' : '#0b1012'); } q.restore(); q.strokeStyle = t.line; q.lineWidth = w; q.stroke(d); };
  const hi = (...a) => { q.globalAlpha = .5; ln(q, '#fff4d6', 4, ...a); q.globalAlpha = 1; }, crk = (...a) => { for (let i = 0; i + 3 < a.length; i += 2) ln(q, t.line, 4.5, a[i], a[i + 1], a[i + 2], a[i + 3]); };
  const bench = (T1, a, b, legs) => { q.fillStyle = 'rgba(8,12,14,.55)'; q.fill(poly(...a.slice(4, 6), ...b.slice(4, 6), b[4], 960, a[6], 930)); for (const l of legs) face(new Path2D(l), t.right, 820, 1010); face(poly(...a), t.left, 750, 930); face(poly(...b), t.right, 750, 930); face(poly(...T1), t.top, 700, 890); };
  // 左边的长椅只露出一头
  bench([262, 768, 424, 712, 560, 742, 392, 796], [262, 768, 392, 796, 392, 836, 262, 806], [392, 796, 560, 742, 560, 790, 392, 836], ['M274 808L388 834Q352 868 372 926L262 900Q290 860 274 808Z']); hi(274, 772, 388, 795);
  // 石座：左右两个面、浮雕、转角柱
  face(poly(462, 612, 756, 668, 756, 1000, 446, 940), t.left, 610, 990); face(poly(756, 668, 1002, 606, 1012, 930, 756, 1000), t.right, 600, 990);
  const lotus = (sx, kx, x, y) => { q.save(); q.transform(sx, kx, 0, 1, x, y); for (const [o, c, w] of [[4, t.line, 9], [0, t.carve, 5.5]]) { q.save(); q.translate(0, o); const l = new Path2D('M0 40Q-24 4 0 -42Q24 4 0 40ZM-6 40Q-52 16 -40 -24Q-10 -4 -6 40ZM6 40Q52 16 40 -24Q10 -4 6 40ZM-10 42Q-74 40 -72 2Q-34 8 -10 42ZM10 42Q74 40 72 2Q34 8 10 42ZM0 40V66M-6 60Q-44 34 -76 58Q-92 78 -72 82Q-58 80 -64 68M6 60Q44 34 76 58Q92 78 72 82Q58 80 64 68M-70 -14Q-98 -26 -84 -50Q-66 -60 -62 -42M70 -14Q98 -26 84 -50Q66 -60 62 -42'); q.strokeStyle = c; q.lineWidth = w; q.stroke(l); q.restore(); } q.restore(); };
  for (const [d, c] of [[[512, 640, 716, 680, 704, 832, 504, 792], t.left], [[790, 680, 970, 636, 968, 792, 790, 838], t.right]]) { const a = poly(...d); q.fillStyle = t.dent; q.globalAlpha = .55; q.fill(a); q.globalAlpha = 1; q.strokeStyle = t.line; q.lineWidth = 6; q.stroke(a); q.save(); q.translate(4, 5); q.globalAlpha = .5; q.strokeStyle = t.carve; q.lineWidth = 4; q.stroke(a); q.restore(); }
  lotus(.98, .19, 610, 736); lotus(.86, -.21, 880, 738);
  face(poly(716, 662, 756, 670, 756, 1000, 712, 992), t.left, 660, 990, 7); face(poly(756, 670, 790, 662, 800, 988, 756, 1000), t.right, 660, 990, 7); face(poly(704, 886, 756, 898, 812, 884, 818, 990, 756, 1006, 700, 994), t.left, 880, 1006, 8); crk(724, 700, 742, 740, 730, 772); crk(470, 660, 486, 700, 474, 740);
  // 顶盖
  face(poly(446, 610, 756, 672, 1008, 606, 1004, 632, 756, 700, 454, 634), t.right, 600, 700, 7); face(poly(428, 562, 756, 622, 756, 672, 430, 610), t.left, 560, 672); face(poly(756, 622, 1024, 548, 1024, 596, 756, 672), t.right, 550, 672); face(poly(428, 562, 712, 502, 1024, 548, 756, 622), t.top, 500, 622); hi(440, 566, 752, 624); hi(760, 622, 1010, 554); crk(640, 600, 664, 632, 650, 654); crk(840, 598, 818, 560, 850, 536); crk(870, 590, 884, 622);
  // 台阶
  const at = (i, a, b) => [a[0] + (b[0] - a[0]) * i / 4, a[1] + (b[1] - a[1]) * i / 4], TL = [474, 790], BL = [366, 936], TR = [700, 846], BR = [590, 996];
  for (let i = 0; i < 4; i++) { const a = at(i, TL, BL), b = at(i, TR, BR), c = at(i + 1, TL, BL), d = at(i + 1, TR, BR); face(poly(a[0], a[1], b[0], b[1], d[0], d[1] - 14, c[0], c[1] - 14), t.top, a[1], d[1], 6); face(poly(c[0], c[1] - 14, d[0], d[1] - 14, d[0], d[1] + 12, c[0], c[1] + 12), t.right, c[1] - 14, d[1] + 12, 6); const u = .3 + r() * .4; crk(lerp(c[0], d[0], u), lerp(c[1], d[1], u) - 14, lerp(c[0], d[0], u) - 3, lerp(c[1], d[1], u) + 10); }
  for (const [x, y] of [[424, 782], [694, 842]]) { face(poly(x + 46, y + 14, x + 46, y + 56, x - 56, y + 172, x - 56, y + 112), t.right, y, y + 170, 7); face(poly(x - 112, y + 98, x - 56, y + 112, x - 56, y + 172, x - 112, y + 158), t.left, y + 90, y + 172, 7); face(poly(x, y, x + 46, y + 14, x - 56, y + 112, x - 112, y + 98), t.top, y, y + 112, 7); }
  // 右边的长椅：休息时坐在这里
  bench([790, 842, 1084, 742, 1232, 770, 938, 884], [790, 842, 938, 884, 938, 922, 790, 878], [938, 884, 1232, 770, 1232, 808, 938, 922], ['M1130 846L1218 814Q1192 858 1214 922L1140 944Q1156 894 1130 846Z', 'M812 886L972 912Q942 950 974 1004L930 1018L816 988Q850 940 812 886Z']); hi(800, 844, 936, 882); hi(946, 880, 1220, 774); crk(1010, 768, 1040, 800, 1026, 850); crk(860, 820, 880, 846); crk(1140, 754, 1150, 780);
  if (t.violet) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(96,66,160,.12)'; q.fillRect(0, 400, 1500, 700); q.globalCompositeOperation = 'source-over'; }
  if (t.moss) { // 青苔和草
    const tuft = (x, y, n, w, l, down) => { for (let i = 0; i < n; i++) { const a = (r() - .5) * w; ln(q, t.moss[1 + Math.floor(r() * 3)], 5 + r() * 4, x + a, y + (r() - .5) * 10, x + a * 1.2, y - l * .5, x + a * 1.5 + (r() - .5) * 20, y + (down ? 1 : -1) * l * (.4 + r() * .7)); } };
    for (const [x, y, a, b, c] of [[520, 556, 74, 13, 0], [930, 548, 90, 13, -.2], [440, 604, 22, 8, 0], [1000, 768, 70, 10, -.3], [330, 762, 66, 9, 0], [560, 822, 34, 8, .3], [1120, 760, 46, 7, -.2], [640, 902, 30, 7, .3]]) for (let i = 0; i < 16; i++) oval(q, x + (r() - .5) * 2 * a, y + (r() - .5) * 2 * b + (r() - .5) * c * a, 6 + r() * 15, 3 + r() * 6, t.moss[1 + Math.floor(r() * 3)]);
    tuft(516, 560, 22, 80, 46); tuft(950, 552, 22, 80, 44); tuft(524, 582, 12, 46, 50, true); tuft(960, 584, 16, 50, 76, true); tuft(1150, 790, 8, 40, 40, true); for (const [x, l] of [[190, 90], [246, 130], [300, 70], [430, 60], [676, 54], [820, 60], [1000, 56], [1090, 60], [1236, 120], [1290, 90], [1340, 56]]) tuft(x, 1008, 13, 58, l);
    for (const [x, y, d] of [[410, 760, -1], [1026, 750, 1]]) { ln(q, t.moss[1], 6, x, y, x + 4 * d, y - 60, x + 16 * d, y - 112); for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; q.save(); q.translate(x + 3 * d + i * 2 * d, y - 26 - i * 16); q.rotate(s * .7); oval(q, 0, -14, 8, 18, t.moss[2 + (i % 2)]); q.restore(); } }
  } else for (const y of [604, 662]) { q.globalAlpha = .8; ln(q, t.carve, 5, 446, y - 34 + (y > 640 ? 30 : 0), 752, y + 26 + (y > 640 ? 30 : 0)); ln(q, t.carve, 5, 760, y + 26 + (y > 640 ? 30 : 0), 1010, y - 44 + (y > 640 ? 30 : 0)); q.globalAlpha = 1; }
}
const BLOOM = { // 灯泡花的玻璃花瓣和暗铜花萼
  body: 'M650 140Q700 172 696 206Q727 150 758 206Q756 172 806 140Q800 192 832 236Q866 288 865 334Q862 402 800 450H654Q592 402 589 334Q590 288 622 236Q656 192 650 140Z',
  crown: 'M664 178Q658 142 674 128Q692 132 702 152Q712 128 727 116Q742 128 752 152Q764 132 782 128Q796 142 790 178Z', mid: 'M727 152Q684 176 670 232Q640 300 652 366Q672 420 727 446Q782 420 802 366Q814 300 784 232Q770 176 727 152Z',
  back: 'M660 484Q566 446 560 380Q556 332 526 312Q600 304 618 362Q640 420 708 474ZM794 484Q888 446 894 380Q898 332 928 312Q854 304 836 362Q814 420 746 474Z', front: 'M722 484Q614 478 608 414Q606 366 634 334Q702 356 726 430ZM732 484Q840 478 846 414Q848 366 820 334Q752 356 728 430Z',
  foot: 'M612 548Q616 524 650 512Q672 500 664 486H790Q782 500 804 512Q838 524 842 548Q838 578 727 580Q616 578 612 548Z', ring: 'M648 480Q727 496 806 480Q814 494 802 502Q727 516 652 502Q640 494 648 480Z'
};
function altarRoot(x, y, theme, lit) { // 接触阴影 + 压在石座前面的草叶。盖在石座上、主角后面，只画一次存成贴图
  const W0 = 230, H0 = 80, z = 3, gy = 50, put = (k, fn) => g.drawImage(sprite(k, W0 * z, H0 * z, (q) => { q.scale(z, z); q.translate(W0 / 2, gy); q.lineCap = 'round'; fn(q); }), x - W0 / 2, y - gy, W0, H0), shade = (q) => {
    const C = (a) => `rgba(${ROOT.aoColor},${a})`;
    q.save(); q.filter = `blur(${ROOT.aoBlur * z}px)`; const d = q.createLinearGradient(0, -ROOT.aoH, 0, 5); d.addColorStop(0, C(0)); d.addColorStop(.72, C(ROOT.ao)); d.addColorStop(1, C(ROOT.ao * .8)); q.fillStyle = d; q.beginPath(); q.moveTo(-88, 3); q.quadraticCurveTo(-90, -ROOT.aoH, -70, -ROOT.aoH); q.lineTo(74, -ROOT.aoH); q.quadraticCurveTo(94, -ROOT.aoH, 93, 3); q.quadraticCurveTo(0, 9, -88, 3); q.fill();
    q.filter = `blur(${z}px)`; for (const [a, b] of [[-84, -68], [-78, -17], [16, 46], [76, 90]]) { q.fillStyle = C(ROOT.ao); q.beginPath(); q.ellipse((a + b) / 2, .5, (b - a) / 2 + 3, 2.6, 0, 0, TAU); q.fill(); } q.restore(); }; // 台阶和凳脚正下方再压一层
  put('ao', shade); if (lit) { g.globalAlpha = ROOT.aoLit * lit; put('ao', shade); g.globalAlpha = 1; }
  put('root' + theme, (q) => { const r = rng(77);
    const moss = theme === 'moss', pal = moss ? ['#22301c', '#3f5429', '#64793a', '#98a259'] : theme === 'dark' ? ['#1a1722', '#2c2838', '#3e384e', '#575069'] : ['#4c4433', '#6d6248', '#8d7f5c', '#aa9b72'];
    const blade = (bx, l, lean, c, w) => { const m = bx + lean * .3, a = new Path2D(`M${bx - w} 4Q${m - w * .8} ${-l * .55} ${bx + lean} ${-l}Q${m + w * .9} ${-l * .5} ${bx + w} 4Z`); q.fillStyle = c; q.fill(a); };
    for (const [cx, sp, n, l] of [[-84, 9, 11, 21], [-62, 11, 12, 11], [-38, 15, 15, 12], [-16, 8, 9, 17], [18, 7, 8, 15], [42, 8, 9, 13], [62, 9, 6, 9], [84, 8, 10, 17], [97, 6, 8, 24]]) for (let i = 0, m = Math.round(n * ROOT.grass * (moss ? 1 : .35)); i < m; i++) {
      const u = (r() + r() - 1), bx = cx + u * sp, h = l * (.45 + r() * .7) * (1 - Math.abs(u) * .35) * ROOT.grassL, c = Math.min(3, Math.floor(i / m * 3.4)); blade(bx, h, u * 9 + (r() - .5) * 7, pal[c], .9 + r() * .6); }
    if (moss) for (const [bx, l, s] of [[-73, 19, -1], [-9, 15, 1], [51, 14, 1], [90, 20, 1]]) { ln(q, pal[1], 1.2, bx, 3, bx + s, -l * .5, bx + s * 3, -l); for (let i = 0; i < 4; i++) { q.save(); q.translate(bx + s * (.6 + i * .7), -l * (.4 + i * .19)); q.rotate((i % 2 ? 1 : -1) * .85); oval(q, 0, -2.6, 1.4, 3.1, pal[2 + i % 2]); q.restore(); } } // 嫩芽
  });
}
const dim = (q, a) => { q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 1; q.fillStyle = `rgba(22,20,24,${a})`; q.fillRect(0, 0, 1500, 1100); q.globalCompositeOperation = 'source-over'; }; // 点亮后灯光会叠在上面，先压暗才不会发白
const glassArt = (lit, v) => (q) => { const P = (k) => P2(BLOOM[k]), rimc = lit ? v ? '#e9d8ff' : '#f3d493' : '#c3cac6', d = q.createRadialGradient(727, 372, 10, 727, 330, 230);
  if (lit) { d.addColorStop(0, v ? '#d8a878' : '#e2a848'); d.addColorStop(.35, v ? 'rgba(160,104,206,.9)' : 'rgba(186,120,44,.92)'); d.addColorStop(1, v ? 'rgba(78,54,132,.6)' : 'rgba(132,96,58,.62)'); } else { d.addColorStop(0, 'rgba(92,102,102,.8)'); d.addColorStop(1, 'rgba(158,168,166,.72)'); }
  q.fillStyle = d; q.fill(P('crown')); q.strokeStyle = rimc; q.lineWidth = 5; q.globalAlpha = .7; q.stroke(P('crown')); q.globalAlpha = 1; q.fill(P('body')); q.strokeStyle = OUT; q.lineWidth = 11; q.stroke(P('body')); q.strokeStyle = rimc; q.lineWidth = 6; q.stroke(P('body')); q.globalAlpha = lit ? .4 : .3; q.fill(P('mid')); q.globalAlpha = .85; q.lineWidth = 4.5; q.stroke(P('mid')); q.globalAlpha = lit ? .85 : .5; q.save(); q.translate(646, 268); q.rotate(.42); oval(q, 0, 0, 11, 34, '#ffffff'); q.restore(); ln(q, '#ffffff', 5, 838, 290, 850, 330, 838, 372); q.globalAlpha = 1; };
const calyxArt = (lit) => (q) => { const br = ['#b57c3c', '#74481f', '#3a2414'], cold = ['#70716a', '#4c4e4a', '#2f3332'], c = lit ? br : cold, m = (k, y0, y1) => { const a = P2(BLOOM[k]); q.fillStyle = ramp(q, y0, y1, ...c); q.fill(a); q.strokeStyle = lit ? '#24170f' : OUT; q.lineWidth = 9; q.stroke(a); };
  m('back', 310, 490); q.fillStyle = 'rgba(12,8,6,.3)'; q.fill(P2(BLOOM.back)); m('foot', 480, 585); for (let i = 0; i < 6; i++) { const x = 650 + i * 31; ln(q, lit ? '#efc079' : '#8f918a', 4, x - 13, 536, x, 558, x + 13, 536); } m('ring', 478, 512); m('front', 330, 490); ln(q, lit ? '#ffd996' : '#9a9c95', 5, 660, 488, 727, 498, 794, 488);
  for (const s of [1, -1]) { q.save(); if (s < 0) { q.translate(1454, 0); q.scale(-1, 1); } q.fillStyle = lit ? '#ffc766' : '#23292a'; for (const h of ['M634 356Q660 366 676 392Q656 404 640 394Q628 376 634 356Z', 'M624 392Q632 408 652 412Q660 440 646 448Q622 436 624 392Z', 'M686 402Q708 424 712 452Q694 446 682 428Q676 412 686 402Z', 'M664 422Q684 440 700 464Q676 466 660 454Q656 438 664 422Z']) q.fill(P2(h)); q.strokeStyle = lit ? '#e8b066' : '#8b8d86'; q.lineWidth = 4; q.stroke(P2('M632 344Q696 368 718 436M620 372Q612 446 690 472M644 366Q664 410 704 466')); q.restore(); } };
function altar(id, x, y, theme = 'moss') { // 熄灭时灰冷，点亮后花萼变暖铜、花里有火苗
  if (!onView(x, 160)) return; const k = lampK(id), t = ALTARS[theme], K = ALTAR.k, on = k > 0, put = (c, a, b, d, e) => g.drawImage(c, (a - 727) * K, (b - 1000) * K, (d - a) * K, (e - b) * K), ly = -628 * K, P = theme === 'moss' && pic('altar') && pic('lamp_off') && pic('lamp_on');
  const stone = (q) => { if (P) setPic(q, 'altar', 309, 318, 727, 1000, 1.51); else altarStone(q, t, 34); }, sk = P ? 'P' : '';
  g.save(); g.translate(x, y); if (on) glow(0, ly, 150, t.violet ? '#a478ff' : '#ffb457', (ALTAR.glow + Math.sin(T * 2.3 + x) * .02) * k);
  put(altarBake(theme + sk, 130, 480, 1370, 1030, stone), 130, 480, 1370, 1030); if (on) { g.globalAlpha = k; put(altarBake(theme + '1' + sk, 130, 480, 1370, 1030, (q) => { stone(q); dim(q, ALTAR.shade); }), 130, 480, 1370, 1030); g.globalAlpha = 1; }
  altarRoot(0, 0, theme, k);
  if (on) { g.save(); g.translate(0, -444 * K); g.scale(1, .3); glow(0, 0, 58, t.violet ? '#b48cff' : '#ffd07a', .75 * k); g.restore(); }
  if (P) put(altarBake('lamp0', 500, 100, 950, 640, (q) => setPic(q, 'lamp_off', 149, 338, 727, 612, 1.35)), 500, 100, 950, 640); else put(altarBake('glass0', 500, 100, 950, 600, glassArt(false)), 500, 100, 950, 600); if (on) { g.globalAlpha = k; if (P) put(altarBake('lamp1', 500, 100, 950, 640, (q) => setPic(q, 'lamp_on', 152, 338, 727, 612, 1.35)), 500, 100, 950, 640); else put(altarBake('glass1' + !!t.violet, 500, 100, 950, 600, glassArt(true, t.violet)), 500, 100, 950, 600); g.globalAlpha = 1; const b = p.sit && Math.abs(p.sit.x - x) < 1 ? p.rl || 0 : 0; glow(0, ly, 30 + 26 * b, '#ffe6a6', (.3 + .2 * b) * k); flame(0, ly - 1, ALTAR.flame * k * (1 + .3 * b)); }
  if (!P) put(altarBake('calyx0', 500, 280, 950, 600, calyxArt(false)), 500, 280, 950, 600); if (on && !P) { g.globalAlpha = k; put(altarBake('calyx1', 500, 280, 950, 600, calyxArt(true)), 500, 280, 950, 600); g.globalAlpha = 1; }
  if (on && !calm.matches) for (let i = 0; i < 7; i++) { const u = (T * .16 + hash(i * 3.3 + x)) % 1, s = Math.sin(u * Math.PI) * k; glow((hash(i + 9) - .5) * 96 + Math.sin(T * .8 + i * 2) * 8, ly + 26 - u * 86, 6, '#ffd875', .9 * s); }
  const a = T - (LITAT[id] ?? -9); if (a > 0 && a < 1) { // 点亮的瞬间：两圈光环和一圈光芒
    const e = 1 - (1 - a) ** 3, f = (1 - a) ** 1.5; g.save(); g.globalCompositeOperation = 'lighter'; glow(0, ly, 190 * e + 30, '#ffd98a', .8 * f); g.lineCap = 'round';
    for (const [n, w] of [[1, 84], [.62, 66]]) for (const [c, l] of [['#ffb84e', 5], ['#fff3cf', 1.8]]) { g.globalAlpha = f; g.strokeStyle = c; g.lineWidth = l * f + .3; g.beginPath(); g.ellipse(0, ly + 6, w * e * n + 8, (w * e * n + 8) * .2, 0, 0, TAU); g.stroke(); }
    g.strokeStyle = '#ffe9b0'; for (let i = 0; i < 14; i++) { const q = i / 14 * TAU + .1, d = 34 + 40 * e + hash(i) * 10, l = (6 + hash(i + 5) * 14) * f; g.globalAlpha = f; g.lineWidth = 1.8; g.beginPath(); g.moveTo(Math.cos(q) * d, ly + Math.sin(q) * d); g.lineTo(Math.cos(q) * (d + l), ly + Math.sin(q) * (d + l)); g.stroke(); } g.restore(); } g.restore();
}
function ignite(id, x, y, fire) { // 按 E 点亮：走到灯旁，举起针，把一点光送过去。fire 有值是烽火台，h 是火离地多高
  p.ign = { x, y, t: 0, side: p.x + 17 > x + 6 ? 1 : -1, done: false, id, fire, h: fire ? 150 : 116 }; p.lock = ALTAR.touch + .45; p.vx = 0; sfx(262, 392, .4, 'sine', .08);
}
function altarStep(dt) { // 点灯的动作，和坐在长椅上
  const i = p.ign, s = p.sit; p.hid = s || i ? SEAT.calm : p.atk > 0 ? 0 : Math.max(0, (p.hid || 0) - dt); // 大于 0 时怪物看不到你，也伤不到你；起身后再留一小会儿，出手就取消
  if (i) { i.t += dt; const tx = i.x + i.side * 54 - 17; if (Math.abs(p.x - tx) > 120 || Math.abs(p.y + 60 - i.y) > 90 || p.inv > 1.2) { p.ign = null; p.lock = Math.min(p.lock, .1); } else { p.vx = 0; p.x = lerp(p.x, tx, 1 - Math.exp(-12 * dt)); p.dir = -i.side;
    if (!i.done && i.t >= ALTAR.touch && i.fire) { i.done = true; lightBeacon(i.fire); }
    if (!i.done && i.t >= ALTAR.touch) { i.done = true; LITAT[i.id] = T; if (!save.lamps.includes(i.id)) save.lamps.push(i.id); save.bench = i.id; store(); say('灯盏亮了，进度已保存'); puff(i.x, i.y - 116, 26, '#ffe08a', 210, 1.1); jolt(4); sfx(330, 660, 1.1, 'sine', .13); sfx(495, 990, 1.4, 'sine', .07); }
    if (i.t > ALTAR.touch + .45) p.ign = null; } }
  p.zt = s && s.on && !p.rest && !p.ign && mode === 'play' ? (p.zt || 0) + dt : 0; p.rk = lerp(p.rk || 0, s && p.sy > .6 && p.rest && (p.hp < HPM() || p.en < 2) ? 1 : 0, 1 - Math.exp(-5 * dt)); p.rg = (p.rg || 0) * Math.exp(-4.5 * dt); p.rl = (p.rl || 0) * Math.exp(-6 * dt);
  seatStep(dt); if (!s) return; s.t += dt;
  if (P.left || P.right || P.jump || P.atk || P.dash || P.heal || P.down || s.t > .4 && (K.left || K.right) || Math.abs(p.x + 17 - s.x) > 170 || Math.abs(p.y + 60 - s.y) > 60) { p.sit = null; p.rest = null; return; }
  const d = s.x + seatX() - 17 - p.x; p.lock = Math.max(p.lock, .02);
  if (!s.on && Math.abs(d) > 5 && s.t < 1.3) { p.dir = Math.sign(d); p.vx = p.dir * clamp(Math.abs(d) * 8, 110, SEAT.walk); return; } // 先走到椅子前
  if (!s.on && p.dir < 0) p.tt = T; s.on = true; p.vx = 0; p.dir = 1; p.x = lerp(p.x, p.x + d, 1 - Math.exp(-14 * dt));
}
function seatStep(dt) { // 坐下：微蹲 → 跳上去 → 落稳；起身：滑下来。p.sp 是进度，p.sy 是坐上去了几成，p.sh 是跳起的弧度，p.sz 是压扁或拉长
  const ez = (q) => q * q * (3 - 2 * q), on = p.sit && p.sit.on, A = SEAT.crouch, B = SEAT.land, was = p.sp || 0;
  if (on) {
    p.down = -1; p.sp = Math.min(2, was + dt / SEAT.up); const q = clamp((p.sp - A) / (B - A), 0, 1), r = clamp((p.sp - B) / .7, 0, 1);
    p.sy = ez(q); p.sh = Math.sin(q * Math.PI) * SEAT.arc; p.sz = p.sp < A ? .17 * Math.sin(p.sp / A * Math.PI / 2) : q < 1 ? lerp(.17, -.09, Math.min(1, q * 4)) * (1 - q * q) : .13 * Math.sin(r * Math.PI * 2) * (1 - r);
    if (was < B && p.sp >= B) { sfx(210, 130, .14, 'sine', .06); puff(p.x + 17, p.y + 60 - seatH(), 4, '#ffd98c', 60, .4); }
  } else if (was > 0 && !p.ground && p.sy > 0) { const h = seatUp() + (p.sh || 0); move(p, 0, -h); if (p.vy < 0) p.vy = -Math.sqrt(Math.max(0, p.vy ** 2 - 4800 * h)); p.ground = false; p.down = -1; p.sp = p.sy = p.sh = p.sz = 0; // 坐着时起跳：直接从椅子的高度跳，最高点和平地起跳一样
  } else if (was > 0) {
    if (p.down < 0) { p.down = p.sy || 0; p.sp = p.down ? 1 : 0; } const fast = p.inv > 0 || p.atk > 0 || p.dash > 0 || !p.ground; p.sp = Math.max(0, Math.min(1, p.sp) - dt / SEAT.down * (fast ? 3 : 1));
    p.sy = p.down * ez(p.sp); p.sh = fast ? 0 : Math.sin(p.sp * Math.PI) * SEAT.arc * .5 * p.down; p.sz = -.07 * Math.sin(p.sp * Math.PI); if (!p.sp) { if (p.ground && p.down > .5) p.sq = .13; p.down = -1; p.sy = p.sh = p.sz = 0; }
  }
  p.dz = clamp((p.dz || 0) + (on && p.zt > HERO.doze ? dt / SEAT.doze : -dt / .22), 0, 1); // 打盹：慢慢歪下去，再蜷起来
}
