// 远景：可以左右循环的长条
function band(k, w, h, sc, par, y, fn, drift = 0) { const c = sprite(k, Math.ceil(w * sc), Math.ceil(h * sc), (q) => { q.scale(sc, sc); q.lineCap = q.lineJoin = 'round'; fn(q, (f) => { for (const o of [-w, 0, w]) { q.save(); q.translate(o, 0); f(); q.restore(); } }); }), yy = y - (cam.y - 345) * par; let x = -((((cam.x - WX) * par + drift) % w) + w) % w; for (; x < W; x += w) g.drawImage(c, x, yy, w + 1, h); return yy + h; }
function peak(q, x, y, w, h, r, c) { // 石柱山：崖面、裂沟、小树、薄雾
  const L = [], Rr = [], N = 13; for (let i = 0; i <= N; i++) { const t = i / N, hw = w / 2 * (1 - t * .5) * (.8 + r() * .36); L.push([x - hw, y - h * t]); Rr.unshift([x + hw, y - h * t + r() * 14]); } q.beginPath(); [...L, ...Rr].forEach((a, i) => i ? q.lineTo(...a) : q.moveTo(...a)); q.closePath(); q.fillStyle = ramp(q, y - h, y, c[0], c[1]); q.fill(); q.save(); q.clip(); q.fillStyle = ramp(q, y - h, y - h * .2, c[2], 'rgba(0,0,0,0)'); q.globalAlpha = .4; q.fillRect(x + w * .08, y - h - 20, w, h);
  for (let i = 0; i < w / 2; i++) { const a = x + (r() - .5) * w, b = y - h + r() * h * .75; q.globalAlpha = .1 + r() * .2; ln(q, a > x + w * .1 ? c[2] : r() > .4 ? c[3] : c[2], 1 + r() * 7, a, b, a + (r() - .5) * 10, b + 30 + r() * h * .26); } for (let i = 0; i < 9; i++) { const b = y - h + r() * h * .6, a = x + (r() - .5) * w * .8; q.globalAlpha = .4; ln(q, c[2], 2.4, a, b, a + 16 + r() * 26, b + 4); q.globalAlpha = .6; for (let k = 0; k < 4; k++) oval(q, a + k * 7, b - 3, 6, 4, c[4]); } q.restore();
  for (let i = 0; i < w / 6; i++) { const a = x + (r() - .5) * w * .46, b = y - h + 4 + r() * 12; q.globalAlpha = .9; if (r() > .72) { ln(q, c[2], 2, a, b, a, b - 20); for (let k = 0; k < 4; k++) oval(q, a + (r() - .5) * 15, b - 22 - r() * 10, 9, 5, c[4]); } else oval(q, a, b, 8 + r() * 4, 4 + r() * 3, c[4]); } q.globalAlpha = 1;
}
const fogTile = (k, col, seed, m = 1) => (q, rep) => { const r = rng(seed), L = []; for (let i = 0; i < 34; i++) L.push([r() * 1800, 130 + r() * 90, 170 + r() * 260, 34 + r() * 50, .1 + r() * .17]); rep(() => { for (const [x, y, a, b, o] of L) { q.save(); q.translate(x, y); q.scale(a / 100, b / 100); const d = q.createRadialGradient(0, 0, 0, 0, 0, 100); d.addColorStop(0, `rgba(${col},${o * 2 * m})`); d.addColorStop(1, `rgba(${col},0)`); q.fillStyle = d; q.fillRect(-100, -100, 200, 200); q.restore(); } }); };
const sprMist = () => { const d = g.createLinearGradient(0, 180, 0, H); d.addColorStop(0, 'rgba(142,156,156,0)'); d.addColorStop(1, 'rgba(138,152,152,.6)'); return d; };
const FARH = 960; // 远景图画多高
function farPic() { // 天空、远山和石环：一张能左右循环的手绘远景
  const m = pic('far'), w = Math.round(FARH * m.width / m.height); return band('farpic', w, FARH, m.height / FARH, .07, -110, (q) => q.drawImage(m, 0, 0, w, FARH));
}
function wildBack(c) {
  let b; if (pic('far')) { b = farPic(); g.fillStyle = '#8f9d9f'; g.fillRect(0, b - 2, W, H); g.globalAlpha = .5; deadCity([0, '#6f8088', ramp(g, 250, 560, '#435561', '#7f8e93')]); g.globalAlpha = 1; band('wfog1', 1800, 320, .3, .1, 330, fogTile(0, '158,170,168', 11), T * 9); } else {
  g.drawImage(sprite('wsky', 64, 360, (q) => { q.fillStyle = ramp(q, 0, 360, '#27343f', '#475862', '#77868a', '#9ba39a'); q.fillRect(0, 0, 64, 360); }), 0, 0, W, H);
  glow(W * .66 - (cam.x - WX) * .012, 250, 380, '#d9d3b4', .34); // 云后面微弱的天光
  band('wcloud', 2400, 460, .5, .02, -30, (q, rep) => { const r = rng(91), L = []; for (let i = 0; i < 26; i++) L.push([r() * 2400, 40 + r() * 330, 150 + r() * 260, 14 + r() * 34, r()]); q.filter = 'blur(9px)'; rep(() => { for (const [x, y, a, b, k] of L) { q.globalAlpha = .5; oval(q, x, y + 14, a, b, '#2e3b46'); q.globalAlpha = .42; oval(q, x - 20, y, a * .86, b * .6, k > .5 ? '#66757c' : '#7d8a8c'); q.globalAlpha = .3; oval(q, x - 34, y - b * .3, a * .5, b * .22, '#aeb3a6'); } }); q.filter = 'none'; q.globalAlpha = 1; }, T * 5);
  const F = ['#52646f', '#87959a', '#3a4c59', '#71828a', '#465a54'], N = ['#33444e', '#7a898c', '#1f2d36', '#566971', '#33473c'];
  b = band('wfar', 2600, 760, .6, .07, -110, (q, rep) => rep(() => { const r = rng(17); for (const [x, w, h] of [[180, 190, 430], [420, 120, 270], [900, 230, 520], [1120, 130, 330], [1690, 170, 390], [1960, 260, 560], [2210, 130, 300], [2440, 150, 220]]) peak(q, x, 740, w, h, r, F); for (const [a, w, o] of [['#52646f', 58, 1], ['#3a4c59', 18, .5], ['#71828a', 5, .5]]) { q.globalAlpha = o; q.strokeStyle = a; q.lineWidth = w; q.beginPath(); q.arc(1420, 330, o < 1 ? w > 10 ? 171 : 214 : 190, 2.6, 6.75); q.stroke(); } q.globalAlpha = 1; for (let i = 0; i < 70; i++) { const a = 2.7 + r() * 3.9; q.globalAlpha = .35; ln(q, '#3a4c59', 2, 1420 + Math.cos(a) * 164, 330 + Math.sin(a) * 164, 1420 + Math.cos(a) * (180 + r() * 36), 330 + Math.sin(a) * (180 + r() * 36)); } q.globalAlpha = 1; peak(q, 1258, 740, 110, 330, r, F); peak(q, 1590, 740, 120, 360, r, F); }));
  g.fillStyle = '#87959a'; g.fillRect(0, b - 22, W, H); deadCity([0, '#6f8088', ramp(g, 250, 560, '#435561', '#7f8e93')]);
  band('wfog1', 1800, 320, .3, .1, 330, fogTile(0, '158,170,168', 11), T * 9);
  b = band('wnear', 3000, 760, .7, .16, -40, (q, rep) => rep(() => { const r = rng(43); for (const [x, w, h] of [[120, 210, 420], [360, 130, 230], [820, 180, 340], [1010, 110, 190], [1500, 240, 480], [1740, 140, 260], [2230, 200, 380], [2480, 260, 300], [2760, 120, 210]]) peak(q, x, 740, w, h, r, N); }));
  g.fillStyle = '#7a898c'; g.fillRect(0, b - 22, W, H); }
  g.fillStyle = sprMist(); g.fillRect(0, 0, W, H); band('wfog2', 1800, 320, .3, .24, 380, fogTile(0, '150,163,161', 23), T * 16);
  b = band(pic('arch') && pic('arch_broken') && pic('column') ? 'wmidP' : 'wmid', 2800, 820, .8, .36, -50, (q, rep) => { q.save(); rep(() => { const r = rng(77); for (const [x, s] of [[300, 1.5], [1500, 1.2], [2350, 1.7]]) archway(q, x, 800, s, r, x === 1500); for (const [x, w, h] of [[650, 60, 420], [830, 52, 210], [1120, 64, 330], [1850, 60, 480], [2020, 50, 260], [2680, 56, 360]]) pillar(q, x, 800, w, h, r); }); q.globalCompositeOperation = 'source-atop'; q.fillStyle = ramp(q, 100, 800, 'rgba(66,84,94,.58)', 'rgba(108,124,127,.88)'); q.fillRect(0, 0, 2800, 820); q.restore(); });
  g.fillStyle = '#6c7b7e'; g.fillRect(0, b - 24, W, H); g.fillStyle = sprMist(); g.globalAlpha = .6; g.fillRect(0, 0, W, H); g.globalAlpha = 1; band('wfog3', 1800, 320, .3, .44, 420, fogTile(0, '146,159,156', 37), T * 26);
}
function wildFog() { // 飘在脚边的薄雾
  if (cam.y > 620) return; band('wfog4', 1800, 320, .3, 1.1, 345, fogTile(0, '142,156,152', 53, .18), T * 34);
}
function frontPlant(old, i, x) { // 最前景的剪影：先画好并模糊一次，之后直接贴图；共 5 种样子
  const v = ((i % 5) + 5) % 5, w = 400, h = 220, z = 1.5; g.globalAlpha = FRONT.alpha; g.drawImage(sprite((old ? 'fold' : 'fwild') + v, w * z, h * z, (q) => { q.scale(z, z); q.filter = `blur(${FRONT.blur * z}px)`; q.translate(w / 2, h - 12);
    if (old) { q.fillStyle = '#05080e'; q.beginPath(); for (let k = 0; k < 6; k++) { const a = -68 + k * 27, l = 50 + hash(v * 7 + k) * 85; q.moveTo(a - 16, 25); q.quadraticCurveTo(a, -l * .5, a + (hash(k + v) - .5) * 70, -l); q.quadraticCurveTo(a + 14, -l * .4, a + 20, 25); } q.fill(); }
    else for (let k = 0; k < 7; k++) { const l = 70 + hash(v * 3 + k) * 80; q.fillStyle = k % 2 ? '#0c1318' : '#131c20'; q.save(); q.translate(0, 18); q.rotate(-1.15 + k * .38 + hash(v + k) * .2); q.beginPath(); q.moveTo(-11, 0); q.quadraticCurveTo(-19, -l * .6, 0, -l); q.quadraticCurveTo(17, -l * .5, 11, 0); q.fill(); q.restore(); }
    q.filter = 'none'; q.globalCompositeOperation = 'source-atop'; const d = q.createLinearGradient(0, -170, 0, 10); d.addColorStop(0, `rgba(${FRONT.haze},${FRONT.hazeA * 1.8})`); d.addColorStop(1, `rgba(${FRONT.haze},${FRONT.hazeA * .35})`); q.fillStyle = d; q.fillRect(-w, -h, w * 2, h * 2); }), x - w / 2, H - h + 12, w, h); g.globalAlpha = 1;
}
function wildLeaves() { // 前景：贴近镜头的深色叶子
  for (let i = Math.floor(cam.x * 1.3 / 620) - 1; i < (cam.x * 1.3 + W) / 620 + 1; i++) frontPlant(false, i, i * 620 + hash(i) * 330 - cam.x * 1.3);
}

