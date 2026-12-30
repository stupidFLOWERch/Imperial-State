const SPR = {};
function sprite(k, w, h, f) { if (!SPR[k]) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); SPR[k] = c; } return SPR[k]; }
function glow(x, y, r, c, a) { const s = sprite(c, 128, 128, (q) => { const d = q.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, c); d.addColorStop(1, c + '00'); q.fillStyle = d; q.fillRect(0, 0, 128, 128); }); g.globalAlpha = a; g.drawImage(s, x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; }
const LEAFL = 'M0 0Q3 -11 15 -11Q13 1 0 0Z', GLASS = 'M-4.6 -8Q-5 -4 -9.5 .5Q-14.5 6 -12 13.5Q-8.5 21 0 21Q8.5 21 12 13.5Q14.5 6 9.5 .5Q5 -4 4.6 -8Z', HU = { hp: 5, en: 0, coin: 0, lost: [], got: [], ct: -9 };
const leafAt = (x, y, a, s, c) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); pf(P2(LEAFL), c, OUT, 2.4 / s); g.restore(); };
function bulb(on, x, y, a, sc, fl = 1) { // 灯泡：亮着是一滴血，灯丝是一朵小花；灭了灯丝就断掉
  if (on) glow(x, y + 24 * sc, HUDS.glow.halo * sc, HUDS.glow.color, HUDS.glow.haloA * fl); g.save(); g.translate(x, y); g.rotate(a); g.scale(sc, sc); hair(OUT, 4.6, [0, -4, 0, 6]); hair('#7d8a55', 2.2, [0, -4, 0, 6]); g.translate(0, 13);
  g.fillStyle = on ? ramp(g, -8, 21, 'rgba(255,226,158,.86)', 'rgba(255,243,206,.9)', 'rgba(244,184,88,.88)') : 'rgba(30,42,50,.8)'; g.fill(P2(GLASS)); g.strokeStyle = OUT; g.lineWidth = 3 * EDGE.k; g.stroke(P2(GLASS));
  if (on) { glow(0, 9, 14, '#ffffff', .7 * fl); g.save(); g.globalAlpha *= HUDS.glow.alpha * fl * (.88 + Math.sin(T * 2.1 + x) * .12); g.drawImage(sprite('filament', 200, 200, (q) => { q.scale(4, 4); q.translate(25, 17); q.filter = `blur(${HUDS.glow.blur * 4 * .5}px)`; q.strokeStyle = HUDS.glow.color; q.lineWidth = 5; const f = new Path2D('M0 14Q-4.6 8 0 1.5Q4.6 8 0 14ZM0 14Q-8.5 12.5 -8 5.5Q-3 7 0 14ZM0 14Q8.5 12.5 8 5.5Q3 7 0 14Z'); for (let i = 0; i < 3; i++) q.stroke(f); }), -25, -17, 50, 50); g.restore(); hair('#b9772c', 1.4, [-2.4, -7, -.6, 10], [2.4, -7, .6, 10]); g.strokeStyle = '#d98a2e'; g.lineWidth = 1.7; g.stroke(P2('M0 14Q-4.6 8 0 1.5Q4.6 8 0 14ZM0 14Q-8.5 12.5 -8 5.5Q-3 7 0 14ZM0 14Q8.5 12.5 8 5.5Q3 7 0 14Z')); hair('#fff', 2.2, [-8.6, 6, .2, 5]); }
  else { g.strokeStyle = '#76868c'; g.lineWidth = 1.3; g.stroke(P2(GLASS)); hair('#76868c', 1.3, [-2.4, -7, -.4, 7], [2.4, -7, 1.6, 5], [-5, 16, 4, -3], [2, 14, 4, 3]); hair('rgba(210,225,228,.55)', 1.8, [-8.6, 6, .2, 5]); }
  pf(P2('M-5.6 -17Q0 -20 5.6 -17L5 -7Q0 -5 -5 -7Z'), on ? '#c79a4e' : '#5f625c', OUT, 2.4); hair(on ? '#7b5724' : '#3b3f3d', 1.4, [-5, -13.6, 10, -.8], [-4.8, -10.4, 9.6, -.8]); g.restore();
}
function shard(x, y, s, a = .1) { // 光屑：灯泡花的光碎了以后散落的小碎片，大家拿它当钱
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
  pf(P2('M1 -14Q8 -6 8 1Q6 8 -1 13Q-8 6 -8 0Q-7 -7 1 -14Z'), '#ffd676', OUT, 2.8); g.fillStyle = '#fff6d0'; g.fill(P2('M1 -11L5.6 .4L-.6 3.4L-5.4 -.6Z')); g.fillStyle = 'rgba(214,132,38,.55)'; g.fill(P2('M-.6 3.4L5.6 .4Q4.6 6 -.8 10.4Z'));
  hair('#fff', 1.5, [-2.6, -4, 2.6, -4]); g.restore();
}
