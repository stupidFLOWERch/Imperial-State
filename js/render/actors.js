// 月牙刀光：白色弧光，两头尖、靠近刀尖处最厚，全用代码画
function crescent(a, b, rx, ry, w, c) {
  if (b - a < .05) return; const N = 20; g.fillStyle = c; g.beginPath();
  for (let i = 0; i <= N; i++) { const q = lerp(a, b, i / N); g.lineTo(8 + Math.cos(q) * rx, Math.sin(q) * ry); }
  for (let i = N; i >= 0; i--) { const s = i / N, q = lerp(a, b, s), d = w * Math.sin(Math.PI * s ** 1.7); g.lineTo(8 + Math.cos(q) * (rx - d), Math.sin(q) * (ry - d * .55)); }
  g.closePath(); if (c === '#fff') { g.strokeStyle = 'rgba(20,34,54,.6)'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); } g.fill();
}
function drawEmber(b) { // 火光粒子：拖一小段尾巴，越烧越小、越暗红
  const q = clamp(b.t / b.l, 0, 1); if (b.flash) { glow(b.x, b.y, b.r * (1.25 - q * .35), '#ff9a2e', q * .85); glow(b.x, b.y, b.r * .45, '#fff2c0', q * q); g.globalAlpha = 1; return; }
  const c = EMBER[Math.min(3, Math.floor((1 - q) * 4))], r = b.r * (.35 + q * .65); glow(b.x, b.y, r * 5, '#ff8a26', q * .55); g.globalAlpha = Math.min(1, q * 2.2); g.strokeStyle = c; g.lineWidth = r * 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x - b.vx * .028, b.y - b.vy * .028); g.stroke(); g.globalAlpha = 1;
}
function drawHero() { if (mode === 'menu' && title) return; // 主页面只有背景
 
  drawPrints();
  const fresh = T - p.hl < 1; if (p.bloom > 0 && !fresh) glow(p.x + 17, p.y + 26 - seatUp(), 160 - 180 * p.bloom, '#ffd98c', p.bloom * 1.8);
  const H = heroOn(); if (mode === 'dead' && !H || (p.inv > 0 && (!H || p.inv < .95) && mode === 'play' && Math.floor(T * 14) % 2)) return;
  const np = p.np = napPose(); if (np && np.blade && !np.hang) { g.save(); g.translate(p.x + 88, p.y + 56); g.rotate(.06); needle(.4); g.restore(); }
  const run = p.ground && Math.abs(p.vx) > 40, s = Math.sin(p.walk), sq = p.sq * (H ? .4 : 1) + (np ? Math.sin(T * 1.7) * .018 : 0); g.save(); const hop = p.sy > .01 ? seatH() * p.sy + Math.sin(p.sy * Math.PI) * 9 : 0; g.translate(p.x + 17 + (p.heal ? rnd(-1.6, 1.6) * p.heal / .85 : 0), p.y + 60 - hop); g.scale(p.dir * (1 + sq), 1 - sq); if (p.dash > 0) { if (H) g.scale(1.12, .92); else { g.scale(1.25, .8); g.rotate(.15); } } else if (H && (p.ground || p.atk > 0)) {} else if (p.atk > .07 && p.aim === 'side') { g.rotate(.13); g.scale(1.07, .95); } else if (run) g.rotate(.1); else if (!p.ground && !np) g.rotate(clamp(-p.vy / 930, -.4, 1) * .17 * (1 - (p.fw || 0)) + Math.sin(T * 2.4) * .13 * (p.fw || 0)); g.lineJoin = 'round';
  if (np && np.lie <= .5 && !H) g.rotate(np.rot * .55);
  if (H) heroPic(run); else heroBody(run, s); g.restore();
  if (p.atk > 0 && mode !== 'dead') {
    const u = .2 - p.atk, head = lerp(-1.75, 1.3, 1 - (1 - clamp(u / .04, 0, 1)) ** 3), tail = lerp(-1.75, 1.22, clamp((u - .035) / .1, 0, 1) ** 1.5), thin = 1 - clamp((u - .05) / .095, 0, 1) ** 2;
    g.save(); g.translate(p.x + 17, p.y + 28); if (p.aim === 'up') g.rotate(-Math.PI / 2); else if (p.aim === 'down') g.rotate(Math.PI / 2); else g.scale(p.dir, 1); if (p.sw) g.scale(1, -1); g.rotate(-.1);
    const nx = Math.cos(head), ny = Math.sin(head); if (!H) { g.save(); g.translate(8 + nx * 24, ny * 18); g.rotate(Math.atan2(ny * 24, nx * 42)); g.scale(1.06, 1.06); needle(); g.restore(); } // 图没载入时，挥出去的残针在这里画
    if (thin > .02) { crescent(tail - .22, head, 104, 50, 38 * thin, 'rgba(255,190,84,.62)'); crescent(tail, head, 104, 50, 25 * thin, '#fff'); crescent(tail + .1, head - .06, 101, 48, 11 * thin, 'rgba(255,214,120,.8)'); }
    g.restore();
  }
  const hx = p.x + 17, hy = p.y + 26 - seatUp();
  if (p.bloom > 0 && !fresh) { const k = clamp(1 - p.bloom / .5, 0, 1); g.globalAlpha = (1 - k) ** 2; g.strokeStyle = '#ffe2a0'; g.lineWidth = 3 * (1 - k) + .5; g.beginPath(); g.arc(hx, hy, 24 + 62 * (1 - (1 - k) ** 3), 0, TAU); g.stroke(); g.globalAlpha = 1; }
}
const RF = [];
function rimFoe(e) { // 敌人先画到一张小图上，取它的剪影染成冷白色，垫在身后往四周偏一点，就成了轮廓光
  const w = 250, h = 200, z = Math.min(S * zoom, 2), W1 = Math.ceil(w * z), H1 = Math.ceil(h * z); for (const i of [0, 1]) { const c = RF[i] || (RF[i] = document.createElement('canvas')); if (c.width !== W1 || c.height !== H1) { c.width = W1; c.height = H1; } }
  const main = g, [A, B] = RF; g = A.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W1, H1); g.setTransform(z, 0, 0, z, W1 / 2, H1 / 2); g.globalAlpha = 1; try { wildDrawFoe(e); } finally { g = main; }
  if (!(e.fl > 0)) { const q = B.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(A, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = FOERIM.color; q.fillRect(0, 0, W1, H1);
    const warn = e.s === 'aim' || e.s === 'wind' || e.s === 'throw', k = (e.y > 1000 ? 1 : FOERIM.sky) * (warn ? FOERIM.warn * (.85 + Math.sin(T * 26) * .15) : 1), r = FOERIM.width; g.save(); g.globalCompositeOperation = 'lighter'; glow(0, 0, 58, FOERIM.color, Math.min(.6, FOERIM.glow * k)); g.restore(); g.globalAlpha = Math.min(1, FOERIM.alpha * k); for (const [x, y] of [[-r, 0], [r, 0], [0, -r * 1.15], [0, r * .7]]) g.drawImage(B, x - w / 2, y - h / 2, w, h); g.globalAlpha = 1; }
  g.drawImage(A, -w / 2, -h / 2, w, h);
}
function drawFoe(e) {
  g.save(); g.translate(e.x + e.w / 2 + (e.fl ? rnd(-4, 4) : 0), e.y + e.h / 2 + (e.fl ? rnd(-2, 2) : 0)); if (e.fl) g.scale(p.aim === 'side' ? .74 : 1.24, p.aim === 'side' ? 1.24 : .74); if (e.k !== 'crawl' && e.k !== 'fly') { if (e.k === 'jar') { contact(g, 0, e.h / 2, 24); wildDrawFoe(e); } else rimFoe(e); } else if (e.k === 'crawl') {
    const wd = e.s === 'wind', a = e.s === 'roll' ? e.t * 14 * e.dir : 0; g.save(); g.scale(wd ? 1.12 : 1, wd ? .85 : 1 + Math.sin(e.t * 7) * .03); g.translate(0, wd ? 4 : -4); g.rotate(a); pf(ART.thorn, e.fl ? '#fff' : '#6d5487', INK, 4); el(0, 2, 18, 16, e.fl ? '#fff' : '#a98cc2'); g.rotate(-a); const x = e.dir * 5; g.strokeStyle = INK; g.lineWidth = 3; el(x - 7, 2, 3, 4, INK); el(x + 7, 2, 3, 4, INK); g.beginPath(); g.moveTo(x - 13, -7); g.lineTo(x - 4, -3); g.moveTo(x + 13, -7); g.lineTo(x + 4, -3); g.moveTo(x - 4, 11); g.quadraticCurveTo(x, 7, x + 4, 11); g.stroke(); g.restore();
  } else { const f = Math.sin(e.t * 22); g.fillStyle = e.fl ? '#fff' : '#cdb6dc'; g.strokeStyle = INK; g.lineWidth = 3; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 18, -8, 20, 11 + f * 6, d * (-.5 + f * .3), 0, TAU); g.fill(); g.stroke(); } el(0, 2, 14, 16, e.fl ? '#fff' : '#5a4672', INK, 3); el(0, 14, 7, 6, '#ffe08a'); el(-5, 0, 3, 4, '#fff'); el(5, 0, 3, 4, '#fff'); }
  g.restore();
}
function drawBoss() {
  const b = boss, z = b.s === 'sleep', c = (n) => b.fl ? '#fff' : n; g.save(); g.translate(b.x + 48 + b.rec + (b.fl ? rnd(-3, 3) : 0), b.y + 110); g.scale(b.dir * (b.fl ? .94 : 1), b.fl ? 1.05 : 1); g.lineJoin = 'round';
  el(0, 0, 60, 6, 'rgba(0,0,0,.4)');
  if (z) { pf(path('M-70 0Q-78 -46 -20 -50Q50 -52 62 0Z'), '#c9a65a', INK, 5); g.save(); g.translate(46, -2); g.rotate(.12); }
  else { const cr = b.s === 'crouch' ? .82 : b.s === 'leap' ? 1.08 : 1 + Math.sin(T * 3) * .015; g.scale(1 / cr, cr); if (b.s === 'charge') g.rotate(.2); if (b.s === 'wind') { g.translate(-10 + rnd(-2, 2), 0); g.rotate(-.1); } if (b.s === 'stun') g.rotate(-.1 + Math.sin(T * 8) * .03);
    const st = b.vx && b.s !== 'leap' ? Math.sin(T * 24) * 12 : 0; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 20; g.beginPath(); g.moveTo(-20, -18); g.lineTo(-22 + st, -8); g.moveTo(20, -18); g.lineTo(22 - st, -8); g.stroke();
    pf(path('M-34 -62Q-78 -40 -66 -4Q-40 -14 -26 -22Z'), c(b.rage ? '#a93a45' : '#8d3f52'), INK, 5); pf(path('M-38 -62Q-48 -18 -36 -10H36Q48 -18 38 -62Z'), c('#d9b45f'), INK, 5); pf(path('M-26 -44H26M-29 -28H29'), null, '#8f6f35', 4); g.save(); g.translate(8, -58); }
  // 头
  pf(path('M-34 -50Q-62 -40 -52 0Q-34 6 -26 -20Z'), c('#8a5f45'), INK, 5); pf(path('M-36 -24Q-38 -64 4 -66Q42 -64 42 -34Q62 -30 58 -12Q50 2 4 2Q-32 2 -36 -24Z'), c(b.rage && !z ? '#e2a184' : '#dcb68e'), INK, 5); pf(path('M-38 -34Q-38 -74 4 -76Q42 -74 42 -42Q4 -52 -38 -34Z'), c('#e8c876'), INK, 5); pf(path('M2 -76Q-8 -104 -34 -96Q-30 -78 2 -76Z'), c('#c84f62'), INK, 4); el(55, -24, 7, 6, INK);
  g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); if (z || b.s === 'stun') { g.moveTo(8, -26); g.quadraticCurveTo(15, -20, 22, -26); } else { g.moveTo(4, -38); g.lineTo(26, -30); } g.moveTo(34, -8); g.quadraticCurveTo(44, -4, 50, -12); g.stroke(); if (!z && b.s !== 'stun') el(17, -23, 5, 6, b.rage ? '#c3263c' : INK);
  if (b.s === 'poke1' || b.s === 'wind' || b.s === 'crouch') { el(17, -23, 9 + Math.sin(T * 40) * 2, 9, '#fff6c4'); }
  g.restore();
  if (!z) { const lx = b.s === 'poke2' ? 66 : b.s === 'poke1' ? -34 : b.s === 'charge' ? 40 : 0, a = ['poke1', 'poke2', 'charge', 'wind'].includes(b.s) ? 0 : -.95; g.save(); g.translate(14 + lx, -40); g.rotate(a); pf(path('M-46 -5H54L52 -12L96 0L52 12L54 5H-46Z'), c('#f3e6c0'), INK, 4); g.restore(); const gx = b.s === 'guard' ? 52 : b.s === 'stun' ? -44 : 14; g.save(); g.translate(gx, b.s === 'stun' ? -18 : b.s === 'guard' ? -32 : -38); if (b.s === 'guard') g.scale(1.1, 1.1); pf(path('M-22 -30Q0 -38 22 -30Q26 10 0 34Q-26 10 -22 -30Z'), c('#5f86a8'), INK, 5); el(0, 4, 8, 7, '#ffe08a'); for (const q of [-10, 0, 10]) el(q, -10 - (q ? 0 : 4), 4, 5, '#ffe08a'); g.restore(); }
  g.restore();
  if (z) for (let i = 0; i < 3; i++) { const q = (T * .35 + i / 3) % 1; g.globalAlpha = 1 - q; text('Z', b.x + 48 + b.dir * 60 + q * 40, b.y + 50 - q * 80, 18 + q * 16, '#fff3cf'); g.globalAlpha = 1; }
  if (b.s === 'stun') for (let i = 0; i < 3; i++) { const q = T * 4 + i * 2.1; el(b.x + 54 + Math.cos(q) * 44, b.y - 34 + Math.sin(q) * 11, 6, 6, '#ffe08a', INK, 2); }
  if (b.rage && !z && Math.random() < .25) bits.push({ x: b.x + rnd(20, 76), y: b.y - 20, vx: rnd(-30, 30), vy: -120, r: 7, t: .5, l: .5, c: 'rgba(255,190,180,.7)' });
}
