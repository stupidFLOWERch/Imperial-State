// ---------- 苏醒之地和旅者营地的画面 ----------
DECO.push(...[['tree', 0, 900, 430, 760], ['arch', 620, 900, 1.05], ['col', 1700, 850, 42, 110], ['arch', 1960, 850, .9], ['tree', 2200, 850, 380, 640], ['col', 4420, 900, 44, 220], ['tree', 4620, 900, 430, 760], ['gem', 1080, 820, 30, 0],
  ['gem', 1190, 1500, 64, 0], ['gem', 1790, 1500, 78, 0], ['gem', 2160, 1500, 44, 0], ['gem', 150, 1500, 40, 0], ['gem', 1420, 1240, 26, 0], ['pier', 900, 1500, 56, 400], ['pier', 1960, 1500, 56, 400], ['col', 1060, 1500, 42, 170], ['col', 2060, 1500, 42, 120], ['col', 620, 1500, 44, 230]].map((a) => [a[0], a[1] + HX, ...a.slice(2)]));
RELIC.push(...[['fern', 60, 900], ['fern', 380, 900], ['rubble', 740, 900], ['fern', 960, 900], ['fern', 1400, 820], ['fern', 1650, 850], ['fern', 1830, 850], ['fern', 2290, 850],
  ['spear', 30, 1500], ['bones', 230, 1500], ['spear', 560, 1500], ['shield', 600, 1500], ['helm', 840, 1500], ['bones', 980, 1500], ['fern', 1130, 1500], ['rubble', 1320, 1500], ['fern', 1500, 1500], ['fern', 1860, 1500], ['rubble', 2020, 1500], ['fern', 2300, 1500], ['fern', 2570, 1500], ['fern', 2560, 900], ['fern', 4330, 900], ['rubble', 4530, 900]].map((a) => [a[0], a[1] + HX, a[2]]));
BACKW.push(...[[-60, 1100, 2680, 400, 0], [1430, 945, 190, 155, 0], [2330, 945, 170, 155, 0], [300, 1500, 220, 700, 0]].map((a) => [a[0] + HX, ...a.slice(1)]));
CSET.push(...[['crate', 2590, 900], ['barrel', 2735, 900], ['crate', 3800, 900], ['barrel', 3850, 900], ['barrel', 4300, 900]].map((a) => [a[0], a[1] + HX, a[2]]));
// 摆设：种类, x, 地面, 大小, 布的颜色
const HSET = [['bed', 190, 900], ['tent', 2830, 900, 1, ['#8d9a86', '#3d4a48'], '#5b6f63'], ['tent', 3490, 900, 1.25, ['#c39a62', '#5b4232'], '#8a5a36'], ['tent', 3980, 900, .95, ['#8b87a0', '#3f3c52'], '#5d587a'], ['log', 3085, 900], ['cart', 4185, 900]].map((a) => [a[0], a[1] + HX, ...a.slice(2)]);
function* havenDeco(q, near) {
  let n = 0;
  for (const [x, w] of [[1430, 190], [2330, 170]]) if (near(x + HX, 900, w, 70)) { yield; n++; const r = rng(x); for (let i = 0; i < w / 50; i++) if (r() > .2) slab(q, x + HX + i * 50 - 4, 936 - r() * 18, 54, 40, r, ['#3a464d', '#2f3a41', '#273038', '#1b232b']); } // 洞口后面那堵墙的顶
  for (const [x, h] of POLE) if (near(x - 20, 900 - h - 20, 40, h + 30)) { n++; ln(q, OUT, 11, x, 902, x + 3, 900 - h); ln(q, '#6a4e37', 6, x, 902, x + 3, 900 - h); ln(q, 'rgba(255,226,180,.25)', 1.6, x - 2, 890, x + 1, 904 - h); ln(q, OUT, 8, x - 12, 912 - h, x + 16, 908 - h); ln(q, '#7d5c3f', 4, x - 12, 912 - h, x + 16, 908 - h); }
  for (const [k, x, y, v, c, c2] of HSET) { if (!near(x - 200, y - 260, 400, 280)) continue; yield; n++; const r = rng(Math.floor(x) + 5), P = (d, f, w = 3) => { const a = new Path2D(d); q.fillStyle = f; q.fill(a); q.strokeStyle = OUT; q.lineWidth = w * EDGE.k; q.stroke(a); }; q.save(); q.translate(x, y + 2); q.lineCap = q.lineJoin = 'round';
    if (k === 'bed') { // 旧石床和蓝毯子
      P('M-130 0V-34L-112 -44H96L118 -34V0Z', ramp(q, -44, 0, '#7f857c', '#3f4a4c'), 4); for (let i = 0; i < 9; i++) ln(q, 'rgba(18,24,28,.5)', 2, -110 + r() * 210, -30 + r() * 8, -100 + r() * 210, -6); ln(q, 'rgba(240,236,210,.35)', 2, -110, -42, 94, -42);
      P('M-118 -40Q-112 -66 -84 -64Q-58 -62 -56 -42Z', '#d8cfb6'); P('M-64 -42Q-40 -70 10 -62Q56 -66 92 -44L104 -10Q86 -2 74 -14Q58 2 40 -12Q20 0 4 -14Q-20 0 -40 -14Q-60 -4 -70 -18Z', ramp(q, -66, 0, '#5f86a0', '#2c445c'), 3.4); for (const a of [-30, 6, 44, 78]) ln(q, 'rgba(14,24,38,.5)', 2.4, a, -56, a + 6, -16); ln(q, '#c9b071', 2.4, -62, -24, -40, -20, 4, -20, 40, -18, 74, -20, 98, -18); mossCap(q, -130, -84, -40, -140, -70, .5, MOSS); }
    else if (k === 'tent') { q.scale(v, v); P('M-4 -146L-7 -172H5L3 -146Z', '#5b4534'); P('M0 -154Q-50 -92 -124 -14L-130 0H130L124 -14Q50 -92 0 -154Z', ramp(q, -154, 0, c[0], c[0], c[1]), 4); P('M4 -150Q-18 -80 -34 0H46Q26 -80 4 -150Z', ramp(q, -150, 0, '#2b2424', '#14121a'), 3); P('M4 -150Q-22 -84 -34 0H-66Q-32 -76 4 -150Z', c2, 3); for (const s of [-1, 1]) { ln(q, '#2a211b', 2.4, s * 120, -14, s * 150, 3); ln(q, 'rgba(255,240,210,.25)', 1.6, s * 6, -140, s * 62, -72, s * 112, -16); }
      for (const [a, b, w] of [[-84, -36, 22], [74, -50, 20], [92, -22, 16]]) { q.save(); q.translate(a, b); q.rotate((r() - .5) * .5); q.fillStyle = c2; q.fillRect(-w / 2, -w / 2, w, w * .9); q.setLineDash([3, 3]); q.strokeStyle = 'rgba(255,236,196,.6)'; q.lineWidth = 1.4; q.strokeRect(-w / 2, -w / 2, w, w * .9); q.setLineDash([]); q.restore(); } ln(q, 'rgba(18,14,16,.3)', 2, -100, -24, -70, -70, -36, -112); }
    else if (k === 'log') { P('M-46 0Q-54 -12 -46 -24H46Q54 -12 46 0Z', ramp(q, -24, 0, '#7d5f43', '#3b2b20'), 3.4); for (let i = 0; i < 6; i++) ln(q, 'rgba(20,13,10,.55)', 1.8, -38 + r() * 20, -20 + i * 3.4, 10 + r() * 30, -20 + i * 3.4); oval(q, 46, -12, 7, 12, '#b08a5c'); q.strokeStyle = OUT; q.lineWidth = 2.4; q.beginPath(); q.ellipse(46, -12, 7, 12, 0, 0, TAU); q.stroke(); q.beginPath(); q.ellipse(46, -12, 3, 6, 0, 0, TAU); q.stroke(); }
    else if (k === 'cart') { P('M-72 -38H74L66 -72H-64Z', ramp(q, -72, -38, '#8a6a49', '#4a3728'), 3.6); for (const a of [-60, -46]) ln(q, 'rgba(20,14,10,.6)', 2, -66, a, 68, a); ln(q, OUT, 9, 74, -42, 122, -8); ln(q, '#6a4e37', 5, 74, -42, 122, -8); P('M-58 -72Q-50 -104 -20 -100Q8 -112 26 -96Q52 -98 58 -72Z', ramp(q, -108, -72, '#a08a66', '#5c4c3c'), 3.4); ln(q, '#c29a55', 2.6, -24, -100, -18, -74); ln(q, '#c29a55', 2.6, 24, -96, 20, -74);
      for (const a of [-36, 38]) { q.fillStyle = '#2b211b'; q.strokeStyle = OUT; q.lineWidth = 9; q.beginPath(); q.arc(a, -24, 21, 0, TAU); q.stroke(); q.strokeStyle = '#7d5c3f'; q.lineWidth = 5; q.stroke(); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 4 + .2; ln(q, '#7d5c3f', 3, a - Math.cos(t) * 19, -24 - Math.sin(t) * 19, a + Math.cos(t) * 19, -24 + Math.sin(t) * 19); } oval(q, a, -24, 5, 5, '#b08f55'); } }
    q.restore(); }
  return n;
}
function lantern(l) { // 挂灯：没亮时是灰的
  const on = l.n < hLit(), a = Math.sin(T * 1.3 + l.x) * .07; g.save(); g.translate(l.x, l.y); g.rotate(a); if (on) glow(0, 24, 66 * pulse(LIGHT.fire, l.x), '#ffbe62', .6);
  g.drawImage(baked('hlamp' + on, 44, 54, 22, 4, () => { hair(OUT, 3, [0, 0, 0, 10]); const d = P2('M-9 12Q-16 24 -9 36H9Q16 24 9 12Z'); pf(d, on ? '#ffd682' : '#596266', OUT, 3); if (on) el(0, 26, 5, 8, '#fff6d2'); hair(OUT, 2, [-5, 13, -2, 22], [5, 13, 2, 22]); pf(P2('M-10 14V9H10V14Z'), '#8d7348', OUT, 2.4); pf(P2('M-8 35H8V40H-8Z'), '#8d7348', OUT, 2.4); }), -22, -4, 44, 54); g.restore();
}
function smithArt() { // 补灯匠：戴护目镜的老獾，腿上放着一盏坏灯
  vol('M-34 0Q-40 -44 -20 -56H20Q40 -44 34 0Z', '#5b6a62', -58, 2, .5, 3.4, BARK); vol('M-24 0Q-26 -34 -12 -46H12Q26 -34 24 0Z', '#8a6a49', -46, 0, .45, 3, BARK); hair('#c9a05e', 2.4, [-14, -26, 28, 0]);
  vol('M-31 -62Q-36 -98 0 -102Q36 -98 31 -62Q18 -44 0 -44Q-18 -44 -31 -62Z', '#d9d4c6', -102, -44, .4, 3.4, BARK); for (const s of [-1, 1]) { pf(P2(`M${s * 6} -99Q${s * 24} -96 ${s * 27} -60Q${s * 15} -56 ${s * 8} -66Q${s * 12} -82 ${s * 6} -99Z`), '#34363c'); el(s * 25, -95, 7, 7, '#34363c', BARK, 3); el(s * 14, -72, 3, 3.6, '#f4efe0'); } el(0, -56, 6, 4.4, '#201c1e'); hair(BARK, 2.2, [-6, -49, 6, 2], [0, -47, 6, -2]);
  hair(BARK, 7, [-31, -86, 62, 0]); hair('#7d5c3f', 4, [-31, -86, 62, 0]); for (const s of [-1, 1]) { el(s * 11, -88, 9, 8, '#c9a05e', BARK, 3); el(s * 11, -88, 5.4, 4.8, '#9fc3c4'); }
  pf(P2('M-10 -12Q-15 -24 -9 -33H9Q15 -24 10 -12Z'), '#6d777a', BARK, 3); hair('#c9a05e', 3, [-9, -33, 18, 0], [-9, -12, 18, 0]); el(-17, -20, 7, 6, '#d9d4c6', BARK, 2.6); el(17, -22, 7, 6, '#d9d4c6', BARK, 2.6);
}
function cubArt(z) { // 小刺猬：裹着毯子；战兽睡着以后它也睡着了
  const spike = 'M-28 -8L-38 -14L-30 -20L-38 -30L-27 -33L-30 -45L-18 -44L-16 -56L-5 -50L2 -60L9 -49L20 -53L20 -42L31 -41L27 -30L36 -24L28 -17L32 -8Z'; vol(spike, '#6b5140', -60, 0, .5, 3.2, BARK);
  vol(z ? 'M-24 0Q-28 -30 0 -32Q28 -30 24 0Z' : 'M-20 0Q-26 -38 0 -42Q26 -38 22 0Z', '#e6caa0', -42, 0, .3, 3, BARK); vol('M-30 2Q-32 -16 -16 -18Q0 -10 18 -18Q32 -14 30 2Z', '#6f8fa6', -18, 2, .5, 3.2, BARK); hair('#c9b071', 2, [-26, -3, 52, 0]);
  const y = z ? -20 : -27; if (z) hair(BARK, 2.4, [-12, y, 8, 1], [5, y, 8, 1]); else for (const s of [-1, 1]) { el(s * 8, y, 3.8, 4.6, '#201818'); el(s * 8 - 1, y - 1.4, 1.2, 1.4, '#fff'); hair('#8a6c58', 1.6, [s * 5, y + 7, s * 6, 0]); } el(0, y + 6, 3, 2.3, '#3a2422');
  if (z) { el(22, -8, 7, 8, '#ffd682', BARK, 2.6); el(22, -8, 2.6, 4, '#fff6d2'); }
}
function rift() { // 裂开的地面：薄石板，缝里透出底下暗红的光；往下劈的时候会震一下
  const [x, y, w, h] = RIFT, k = .6 + .25 * Math.sin(T * 1.3), j = T - riftT < .25 ? rnd(-2.5, 2.5) : 0, sh = ramp(g, y + 20, y + 300, 'rgba(150,48,32,.5)', 'rgba(52,16,20,.72)', 'rgba(10,6,10,.94)', 'rgba(6,6,10,.97)'); g.fillStyle = sh; g.fillRect(x, y + 20, w, 800);
  g.save(); g.globalCompositeOperation = 'lighter'; glow(x + w / 2, y + 50, 130, '#c9402a', .26 * k); glow(x + w / 2, y - 6, 150, '#d8502e', .22 * k); g.restore(); if (!riftShut()) return;
  g.drawImage(sprite('rift', w * 2 + 40, 140, (q) => { q.scale(2, 2); q.translate(10, 8); q.lineCap = q.lineJoin = 'round'; const r = rng(11); let a = 0; while (a < w) { const b = Math.min(w - a, 30 + r() * 26); slab(q, a, r() * 3, b - 2, 30 + r() * 14, r, ['#8d7468', '#6d584f', '#493c39', '#171112']); a += b; } }), x - 10 + j, y - 8, w + 20, 70);
  g.save(); g.translate(x + j, y); const c = path('M52 0L66 13L58 24L74 42M66 13L96 9L112 22L106 42M112 22L140 12L152 0M140 12L164 26L158 42M164 26L190 20'); g.globalAlpha = .45 + .4 * k; pf(c, null, '#1a0d0d', 7); pf(c, null, '#ff7a48', 2.6); g.restore();
  if (Math.random() < .09 && mode !== 'map' && onView(x, 500)) bits.push({ x: x + rnd(40, 190), y: y - 2, vx: rnd(-10, 10), vy: rnd(-70, -30), r: rnd(1.2, 2.4), t: rnd(.8, 1.5), l: 1.5, c: '#ff8a55' });
}
function havenProps() {
  if (p.y > 800 && onView(RIFT[0] + 110, 400)) { rift(); } if (onView(HX + 720, 200)) stele(HX + 720, 1500); for (const x of [90, 1000]) if (onView(HX + x, 200)) warFlag(HX + x, 1500);
  const q = T * .25; for (let i = 0; i < 3; i++) { const u = (q + i / 3) % 1, x = HX + 300 + Math.sin(u * 7 + i) * 9; g.globalAlpha = Math.sin(u * Math.PI) * .4; glow(x, 838 - u * 90, 13, '#a8dcea', 1); } g.globalAlpha = 1; // 石床旁飘着的微光
  if (onView(BENCH.home[0], 1100)) {
    for (let i = 0; i < 3; i++) { const [a, h] = POLE[i], [b, k] = POLE[i + 1], c = path(`M${a + 3} ${902 - h}Q${(a + b) / 2} ${900 - (h + k) / 2 + 104} ${b + 3} ${902 - k}`); pf(c, null, OUT, 4); pf(c, null, '#8a7350', 1.6); }
    for (const l of LANTERN) lantern(l);
  }
  const bob = Math.sin(T * 1.7) * 1.1; if (onView(HX + 4090, 120)) g.drawImage(baked('smith', 110, 130, 55, 115, smithArt), HX + 4035, 785 + bob, 110, 130);
  if (onView(HX + 2960, 120)) { const z = !!save.beast && lampOn('home'); g.drawImage(baked('cub' + z, 100, 90, 50, 74, () => cubArt(z)), HX + 2910, 826 - bob * .7, 100, 90); if (z) { const u = T * .4 % 1; g.globalAlpha = 1 - u; text('z', HX + 2990 + u * 14, 836 - u * 30, 15 + u * 8, '#fff3cf'); g.globalAlpha = 1; } }
}
function havenLights(L) { for (const l of LANTERN) if (l.n < hLit() && onView(l.x, 200)) L.push([LIGHT.torch, l.x, l.y + 24 - LIGHT.torch.y * .4, .32, .36]); }
