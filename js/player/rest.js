// 在灯盏旁休息：灯光一点点飞过来，灯泡一盏一盏亮；走开就停
function restStep(dt) {
  const q = p.rest; if (!q || p.sit && p.sy < .9) return; // 坐稳了才开始回血
  if (Math.abs(p.x + 17 - q.x) > 170 || Math.abs(p.y + 60 - q.y) > 160) { p.rest = null; return; }
  const t0 = q.t, more = p.hp < HPM() || p.en < 2; q.t -= dt; if (more && t0 > MEND.fly && q.t <= MEND.fly) p.rl = 1; // 灯火先亮一下，送出一点光
  if (q.t > 0) return; const x = p.x + 17, y = p.y - seatUp();
  if (!more) { p.rest = null; if (q.n) { p.fin = T; for (let i = 0; i < 12; i++) bits.push({ x: x + rnd(-34, 34), y: y + rnd(-10, 40), vx: rnd(-50, 50), vy: rnd(-190, -70), r: rnd(1.6, 3), t: rnd(1, 1.7), l: 1.7, c: i % 3 ? '#ffd27a' : '#fff0c4', petal: rnd(0, TAU) }); sfx(392, 392, 1.1, 'sine', .07); sfx(588, 588, 1.3, 'sine', .05); sfx(784, 784, 1.5, 'sine', .035); } if (save.crack && !save.lost) { save.crack = false; store(); p.bloom = .5; sfx(392, 588, .6, 'sine', .12); say('灯光补好了你的裂痕'); } else if (q.n) say('灯泡全亮了'); return; }
  p.rg = 1; if (p.hp < HPM()) { p.hp++; p.pop = .4; const f = 392 * 2 ** ([0, 2, 4, 7, 9][q.n % 5] / 12); sfx(f, f, .7, 'sine', .1); sfx(f * 2, f * 2, .4, 'sine', .025); } else { p.en++; sfx(660, 700, .22, 'sine', .045); }
  for (let i = 0; i < 4; i++) bits.push({ x: x + rnd(-14, 14), y: y - 6 + rnd(-10, 10), vx: rnd(-45, 45), vy: rnd(-120, -50), r: rnd(1.3, 2.3), t: rnd(.6, 1), l: 1, c: i % 2 ? '#ffd27a' : '#fff3cf', petal: rnd(0, TAU) }); q.n++; q.t = MEND.gap;
}
const seatUp = () => seatH() * (p.sy || 0); // 坐在长椅上时，身子比脚下高多少
function restLight() { // 画在小精灵身后：灯里的光化成光丝，流进头上的花苞；身边一圈暖光，每亮一盏就柔柔地胀一下
  const s = p.sit, k = p.rk || 0, u = p.rg || 0, f = T - (p.fin ?? -9), hx = p.x + 17, hy = p.y + 7 - seatUp(); if (!s || k < .01 && f > 1.3) return; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  glow(hx, hy + 18, 82 + u * 20, '#ffb95a', (MEND.aura * (.85 + Math.sin(T * 2.4) * .15) + MEND.pulse * u) * k); glow(hx, hy - 4, 40 + u * 12, '#ffc878', (MEND.aura + MEND.pulse * u) * .8 * k);
  if (f < 1.3) { const e = 1 - (1 - f / 1.3) ** 3, a = (1 - f / 1.3) ** 1.6; glow(hx, hy + 10, 60 + 90 * e, '#ffb95a', .36 * a); g.save(); g.translate(hx, s.y - 2); g.scale(1, .16); glow(0, 0, 50 + 130 * e, '#ffcf7a', .6 * a); g.restore(); } // 全亮：一层暖光从脚下化开
  for (let i = 0; i < MEND.specks && !calm.matches; i++) { const v = .3 + hash(i * 3.3) * .25, n = T * v + hash(i * 7.1), q = n % 1, c = Math.floor(n), x = hx + (hash(c * 2.3 + i) - .5) * 70 + Math.sin(T * 1.6 + i) * 5, y = hy + 48 - q * 96; glow(x, y, 6, '#ffc765', .8 * Math.sin(q * Math.PI) * k); }
  const x0 = s.x, y0 = s.y - 118, x1 = hx, y1 = hy - 24, at = (h, w, q) => { const cx = (x0 + x1) / 2 + w, cy = Math.min(y0, y1) - h, m = 1 - q; return [m * m * x0 + 2 * m * q * cx + q * q * x1, m * m * y0 + 2 * m * q * cy + q * q * y1]; };
  for (const [i, h] of [[0, 34], [1, 52], [2, 20]]) { const w = Math.sin(T * 1.5 + i * 2.1) * 9, H1 = h + Math.sin(T * 1.9 + i * 1.7) * 7; for (let n = 0; n < 16; n++) { const a = at(H1, w, n / 16), b = at(H1, w, (n + 1.15) / 16), e = Math.sin((n + .5) / 16 * Math.PI) ** .5, fl = .62 + .38 * Math.sin(n * .9 - T * 9 + i * 2); for (const [c, lw, al] of [['#ff9f3c', 6.5, .16], ['#ffd27a', 2.6, .34], ['#fff6d8', 1, .7]]) { g.globalAlpha = al * e * fl * k * MEND.beam * (i ? .7 : 1); g.strokeStyle = c; g.lineWidth = lw * (.5 + e * .5); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } } }
  for (let i = 0; i < MEND.beads; i++) { const q = (T * .85 + i / MEND.beads) % 1, [x, y] = at([34, 52, 20][i % 3], Math.sin(T * 1.5 + i % 3 * 2.1) * 9, q); glow(x, y, 7, '#ffd27a', .8 * Math.sin(q * Math.PI) * k); }
  const r = p.rest; if (r && r.t < MEND.fly && (p.hp < HPM() || p.en < 2)) { const q = clamp(1 - r.t / MEND.fly, 0, 1) ** 1.5; for (let n = 5; n >= 0; n--) { const z = Math.max(0, q - n * .055), [x, y] = at(38, 0, z); glow(x, y, 12 - n * 1.4, n ? '#ffa53c' : '#ffe2a0', (n ? .5 : .95) * (1 - n / 7)); } } // 送过来的那一点光，拖一小段尾巴
  g.restore();
}
