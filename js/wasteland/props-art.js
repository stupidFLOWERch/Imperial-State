const beaconArt = (q) => { q.scale(2, 2); q.translate(80, 200); const r = rng(12); q.lineCap = q.lineJoin = 'round'; slab(q, -44, -20, 88, 24, r); slab(q, -30, -62, 60, 42, r); slab(q, -24, -106, 48, 44, r); slab(q, -34, -122, 68, 16, r); const a = new Path2D('M-46 -150L46 -150Q40 -124 18 -121L-18 -121Q-40 -124 -46 -150Z'); q.fillStyle = '#4b3f3a'; q.fill(a); q.strokeStyle = OUT; q.lineWidth = 3.04; q.stroke(a); ln(q, '#b98a4c', 3, -42, -146, 42, -146); mossCap(q, -44, 44, -20, -60, 60, .5, DULL); };
function beacon(x, y, on) { // 烽火台：高石柱上的火盆
  if (!onView(x, 420)) return; const L = LIGHT.torch, k = pulse(L, x), fy = y + L.y;
  if (on) { // 背景墙：用 overlay 提亮，砖缝和纹理会跟着浮出来，不是盖一层黄
    g.save(); g.globalCompositeOperation = 'overlay'; glow(x, fy, TORCH.wallR * k, '#ffb95e', TORCH.wall); g.restore();
    for (const d of DECO) if ((d[0] === 'col' || d[0] === 'pier') && d[2] === y && Math.abs(d[1] - x) < 330 && Math.abs(d[1] - x) > 40) { const n = d[1] > x ? 1 : -1, w = d[3], h = Math.min(d[4], 300); g.save(); g.translate(d[1] - n * w * .56, y - h); g.scale(n, 1); g.globalCompositeOperation = 'lighter'; g.globalAlpha = TORCH.side * (1 - Math.abs(d[1] - x) / 330) * 1.6 * k; g.drawImage(sprite('warmside', 64, 128, (q) => { const u = q.createLinearGradient(0, 0, 64, 0); u.addColorStop(0, 'rgba(255,184,96,.95)'); u.addColorStop(.16, 'rgba(236,146,62,.5)'); u.addColorStop(1, 'rgba(200,110,40,0)'); q.fillStyle = u; q.fillRect(0, 0, 64, 128); q.globalCompositeOperation = 'destination-in'; q.fillStyle = ramp(q, 0, 128, 'rgba(0,0,0,.5)', '#000', 'rgba(0,0,0,.35)'); q.fillRect(0, 0, 64, 128); }), 0, 0, w * 1.05, h); g.restore(); }
  }
  g.drawImage(sprite('beacon', 320, 420, beaconArt), x - 80, y - 200, 160, 210);
  if (!on) { glow(x, y - 150, 34, '#8a66c8', .25 + Math.sin(T * 2) * .1); return; }
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = TORCH.stone * k; // 石柱自己：越靠近火越亮
  g.drawImage(sprite('beaconlit', 320, 420, (q) => { beaconArt(q); q.globalCompositeOperation = 'source-in'; const d = q.createRadialGradient(0, -168, 12, 0, -160, 150); d.addColorStop(0, 'rgba(236,150,66,.42)'); d.addColorStop(.35, 'rgba(226,138,58,.4)'); d.addColorStop(1, 'rgba(170,90,34,0)'); q.fillStyle = d; q.fillRect(-80, -200, 160, 210); q.globalCompositeOperation = 'source-atop'; for (const [w, h] of [[34, 122], [44, 20]]) { ln(q, 'rgba(255,206,132,.5)', 2, -w, -h, w, -h); } }), x - 80, y - 200, 160, 210); g.restore();
  fireGrass(x, y); // 火焰在灯光层之后才画（见 draw），颜色才不会被洗白
}
function torchFlame(x, y, k) { // 火焰：五条火舌叠起来，颜色从暖白渐变到透明的橙红；(x, y) 是火盆口
  const S0 = TORCH.size, fy = y - 30; g.save(); g.globalCompositeOperation = 'lighter'; glow(x, fy, 122 * k, '#e8893a', .34); glow(x, y - 14, 60 * k, '#ffb050', .3); g.restore();
  for (const [i, dx, z, a] of [[0, -17, .62, .8], [1, 18, .56, .8], [2, -8, .84, .85], [3, 9, .8, .85], [4, 0, 1, 1]]) {
    const w = Math.sin(T * 5.1 + i * 1.9) * .1 + Math.sin(T * 8.7 + i * 4) * .05, st = 1 + Math.sin(T * 7.3 + i * 2.6) * .08 + Math.sin(T * 12.1 + i) * .04; g.save(); g.translate(x + dx, y + 5); g.scale(S0 * z * (i % 2 ? -1 : 1), S0 * z * st); g.transform(1, 0, w, 1, 0, 0); g.translate(0, -9);
    for (const [n, c0, c1, c2] of [[0, '#ff9f3c', '#e8701f', 'rgba(206,62,22,0)'], [1, '#ffe08a', '#ffbe52', 'rgba(255,150,54,.1)'], [2, '#fffdf0', '#fff0b8', 'rgba(255,214,120,.3)']]) { if (n === 2 && i < 2) continue; g.globalCompositeOperation = n ? 'source-over' : 'lighter'; const d = g.createLinearGradient(0, 9, 0, [-17, -10, -3][n]); d.addColorStop(0, c0); d.addColorStop(.42, c1); d.addColorStop(1, c2); g.globalAlpha = a * [.5, .8, .9][n]; g.fillStyle = d; g.fill(P2(FLAME[n])); } g.restore(); }
  g.save(); g.globalCompositeOperation = 'lighter'; glow(x, y - 10, 24, '#fff0c4', .4); g.globalAlpha = 1; hair('rgba(255,214,140,.75)', 2, [x - 41, y + 3, 82, 0]);
  if (!calm.matches) for (let i = 0; i < TORCH.sparks; i++) { const v = .22 + hash(i * 7.7) * .16, u = (T * v + hash(i * 3.1 + x)) % 1, n = Math.floor(T * v + hash(i * 3.1 + x)), a = Math.min(1, u * 6) * (1 - u) ** .8, sx = x + (hash(n * 1.7 + i) - .5) * 44 + Math.sin(T * 1.7 + i * 2.2) * 13 * u, sy = y - 34 - u * TORCH.rise; glow(sx, sy, 8, '#ff9d3c', .75 * a); g.globalAlpha = a; el(sx, sy, 1.7 - u * .8, 2 - u * .9, '#ffe9b0'); } g.restore(); // 火星
}
function stele(x, y) { if (Math.abs(x - cam.x - W / 2) > W) return; g.drawImage(sprite('stele', 220, 260, (q) => { q.scale(2, 2); q.translate(55, 122); const r = rng(21); q.lineCap = q.lineJoin = 'round'; slab(q, -34, -14, 68, 18, r); slab(q, -24, -104, 48, 90, r); for (let i = 0; i < 6; i++) ln(q, '#1b232b', 2.4, -13 + r() * 5, -90 + i * 12, 6 + r() * 9, -90 + i * 12); mossCap(q, -24, 24, -104, -40, 40, .45, DULL); }), x - 55, y - 122, 110, 130); }
function flagArt(x, y, f) { // 兽爪战旗：褐色细边、布纹、薄雾，靠近火的一边泛暖光
  g.lineCap = g.lineJoin = 'round'; hair(BARK, 10.5, [0, 0, 0, -262], [-12, -250, 104, 0]); hair('#6d5644', 5, [0, 0, 0, -262], [-12, -250, 104, 0]); hair('rgba(226,204,160,.28)', 1.4, [-1.4, 0, 0, -262], [-12, -251.4, 104, 0]);
  const a = new Path2D(`M8 -246L80 -246Q${84 + f} -160 ${80 + f} -92L${70 + f} -108L${61 + f} -76L${52 + f} -112L${43 + f} -58L${31 + f} -104L${22 + f} -84L${8 + f} -112Q4 -160 8 -246Z`), d = g.createLinearGradient(0, -246, 60, -70); d.addColorStop(0, '#74333a'); d.addColorStop(1, '#3f1f24'); g.fillStyle = d; g.fill(a);
  g.save(); g.clip(a); for (let i = 0; i < 12; i++) hair(i % 2 ? 'rgba(20,10,12,.16)' : 'rgba(255,214,180,.07)', 2 + hash(i + 4) * 3, [10 + i * 6.2, -246, f * .6 + (hash(i) - .5) * 5, 190]); for (let i = 0; i < 26; i++) hair('rgba(20,10,12,.12)', 1, [6, -240 + i * 7.4, 78, (hash(i) - .5) * 3]); g.fillStyle = EDGE.haze; g.fillRect(0, -250, 100, 200); g.restore();
  g.strokeStyle = '#94713f'; g.lineWidth = 2; g.beginPath(); g.moveTo(15, -240); g.quadraticCurveTo(11, -160, 15 + f, -108); g.moveTo(73, -240); g.quadraticCurveTo(77 + f, -160, 73 + f, -108); g.stroke(); el(44 + f * .5, -164, 14, 12, '#c9a05e'); for (const [u, v] of [[-17, -181], [-6, -190], [6, -190], [17, -181]]) el(44 + u + f * .5, v, 4.6, 7, '#c9a05e');
  rimLight(a, x, y); g.strokeStyle = BARK; g.lineWidth = 2.4; g.stroke(a); rimLight(P2('M-3 0V-262H3V0Z'), x, y); }
const nearFire = (x, y) => FIRESPOT.findIndex((f) => fireOn(f) && Math.hypot(f[0] - x, f[1] - y) < LIGHT.rim.range + 60);
function baked(k, w, h, ox, oy, fn) { // 把每帧都一样的角色或道具画成贴图。ox, oy：原点在贴图里的位置
  return sprite(k, w * 2, h * 2, (q) => { const main = g; g = q; g.scale(2, 2); g.translate(ox, oy); try { fn(); } finally { g = main; } });
}
function warFlag(x, y) { if (!onView(x, 130)) return; const n = Math.round(Math.sin(T * 1.6 + x) * 6), r = nearFire(x, y); g.drawImage(baked('flag' + n + (r < 0 ? '' : ',' + x), 130, 290, 20, 280, () => flagArt(x, y, n / 2)), x - 20, y - 280, 130, 290); } // 飘动分 13 格

