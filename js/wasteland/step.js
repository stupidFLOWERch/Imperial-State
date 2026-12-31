// ---------- 荒原每一步 ----------
function wildStep(dt) {
  if (!wild()) { dark = Math.max(0, dark - dt); return; }
  if (!camp()) dark = lerp(dark, save.lit ? 0 : 1, 1 - Math.exp(-(save.lit ? 1.6 : 20) * dt));
  if (!save.lit && Math.abs(p.x + 17 - WX - 640) < 95) { save.lit = true; save.bench = 'lamp1'; store(); p.vx *= .2; p.lock = .5; banner = { n: '灯，自己亮了', s: '九天荒原', t: 4 }; sfx(330, 660, 1.2, 'sine', .14); sfx(495, 990, 1.5, 'sine', .08); LITAT.lamp1 = T; puff(WX + 640, 784, 34, '#ffe08a', 240, 1.5); jolt(5); }
  if (p.ground && Math.abs(p.vx) > 40 && (!trail.length || Math.abs(trail[trail.length - 1].x - p.x - 17) > 12)) trail.push({ x: p.x + 17, t: GRASS.life, s: WSOLID.find((s) => !s[4] && s[1] === p.y + 60 && p.x + 34 > s[0] && p.x < s[0] + s[2]) }); // s：脚下这块长草的地；石头上不亮
  for (const q of trail) q.t -= dt; trail = trail.filter((q) => q.t > 0);
  for (const f of FLOORS) { const on = p.ground && p.y + 60 === f.r[1] && p.x + 34 > f.r[0] && p.x < f.r[0] + f.r[2];
    if (f.s === 0 && (on || f.up && p.y > 960 && p.y < 1360 && Math.abs(p.x - f.r[0]) < 600)) { f.s = 1; f.t = on ? .55 : .25; sfx(240, 120, .25, 'square', .05); } else if (f.s === 1 && (f.t -= dt) <= 0) { f.s = 2; f.t = 3; puff(f.r[0] + f.r[2] / 2, f.r[1] + 15, 16, '#9a927c', 220, .6); sfx(140, 50, .3, 'square', .09); } else if (f.s === 2 && (f.t -= dt) <= 0 && (p.y + 60 <= f.r[1] || !f.up && Math.abs(p.x - f.r[0]) > 260) && !hitR(p, R(f.r))) f.s = 0; }
  for (const s of SAW) { const [x, y] = sawAt(s), cx = clamp(x, p.x, p.x + 34), cy = clamp(y, p.y, p.y + 60); if (Math.hypot(x - cx, y - cy) < 32) hurt(x); }
  const beat = Math.floor(T / 1.7) !== Math.floor((T - dt) / 1.7); if (beat) for (const e of EMIT) if (Math.abs(p.x - e[0]) < 900 && Math.abs(p.y + 26 - e[1]) < 260) { shots.push({ x: e[0] - 46, y: e[1] - 4, w: 44, h: 8, vx: -430, vy: 0, c: '#cfc7ae' }); sfx(900, 500, .07, 'square', .03); }
  for (const s of shots) { if (s.g) s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.wave ? s.x < AL2 || s.x + 40 > AR2 : solids().some((k) => hitR(s, R(k))) || Math.abs(s.x - p.x) > 1600) s.dead = true; else if (hitR(p, s.wave ? { x: s.x + 6, y: s.y + 16, w: 28, h: 38 } : s)) { hurt(s.x + s.w / 2); if (!s.wave) s.dead = true; } } shots = shots.filter((s) => !s.dead);
  for (const q of quakes) { q.t += dt; if (q.t > .7 && q.t - dt <= .7) { jolt(9); puff(q.x, (q.y || 300) - 4, 7, q.gold ? '#ffe2a0' : '#c9b98c', 240); } if (q.t > .7 && q.t < 1.1 && hitR(p, { x: q.x - 22, y: (q.y || 300) - 85, w: 44, h: 85 })) hurt(q.x); } quakes = quakes.filter((q) => q.t < 1.2);
  if (!save.dj && Math.abs(p.x + 17 - SHRINE[0]) < 50 && Math.abs(p.y + 30 - SHRINE[1]) < 70) { save.dj = true; p.dj = true; store(); banner = { n: '浮光', s: '踩着自己的光，在空中再跳一次', t: 5 }; puff(SHRINE[0], SHRINE[1] - 20, 40, '#ffe9b0', 380, 1.1); sfx(440, 1320, .8); }
  if (!save.bulb && Math.abs(p.x + 17 - BULB[0]) < 46 && Math.abs(p.y + 60 - BULB[1]) < 80) { save.bulb = true; p.hp = HPM(); store(); banner = { n: '新的灯泡', s: '藤枝上多了一盏，能多撑一次', t: 5 }; puff(BULB[0], BULB[1] - 50, 44, '#fff0b8', 340, 1.2); sfx(523, 1046, .9, 'sine', .12); p.bloom = p.pop = .4; }
  for (const s of shots) if (s.vy && camp() && Math.abs(s.y - p.y) > 900) s.dead = true;
  if (camp()) return; // 下面都是荒原自己的事
  if (fogUp() && Math.abs(p.x + 17 - FOGX) < 110 && !(note && note.fog)) { say('黑雾挡住了路。地底和天上，各有一座熄灭的烽火台', 4); note.fog = true; }
  if (save.beast && p.x > OUTX) { goTo(CX + 20, 900, null, 1); return; } // 走到尽头，直接去下一张地图
  beastStep(dt);
  const k = Math.floor((p.x - WX) / 400) + ',' + Math.floor((p.y + 30) / 400); if (!save.cells.includes(k)) save.cells.push(k); roomStep();
}
function lightBeacon(f) { // 点亮烽火台：由 ignite 的动作在光送到时呼叫
  save[f.k] = true; store(); const all = save.fa && save.fb; banner = { n: '烽火台亮了', s: all ? '战兽门前的黑雾散了' : f.k === 'fa' ? '西边升起一阵风，能吹回地面' : '还有一座，在很深的地底', t: 5 }; puff(f.x, f.y - 150, 50, '#ffe08a', 380, 1.4); sfx(262, 524, 1.2, 'sine', .14); sfx(392, 784, 1.5, 'sine', .08); jolt(8); p.bloom = .5;
}
function cutShots(b) { for (const s of shots) if (!s.wave && !s.dead && hitR(b, s)) { s.dead = true; impact(s.x + 22, s.y + 4, 'block'); } }
function inWind(dt) { for (const w of winds()) if (hitR(p, R(w))) { p.vy = lerp(p.vy, w[3] > 600 && p.y > w[1] + 260 ? -900 : -400, 1 - Math.exp(-9 * dt)); p.air = p.dj = true; p.jumping = false; p.wind = .25; if (Math.random() < .2) bits.push({ x: rnd(w[0], w[0] + w[2]), y: p.y + 70, vx: 0, vy: -420, r: 2, t: .4, l: .4, c: '#d8f0dc' }); } }
