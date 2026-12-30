// ---------- 气死狗 ----------
const set = (s, t) => { boss.s = s; boss.t = t; };
const face = () => { boss.dir = p.x + 17 < boss.x + 48 ? -1 : 1; };
function choose() {
  face(); const d = Math.abs(p.x - boss.x - 30), q = boss.rage ? .72 : 1, r = Math.random();
  if (d < 190 && r < .5) set('poke1', .42 * q); else if (r < .35) set('guard', 1.5); else if (r < .7) { boss.chain = boss.rage ? 1 : 0; set('wind', .65 * q); } else set('crouch', .38 * q);
}
function bossStep(dt) {
  const b = boss, q = b.rage ? .72 : 1; b.t -= dt; b.fl = Math.max(0, b.fl - dt); b.rec *= Math.exp(-14 * dt);
  if (b.s === 'wait') { if (p.x > AL + 170) { doors = 1; set('intro', 2.2); banner = { n: '气死狗', s: '仍守着空皇宫的圣骑', t: 3 }; sfx(110, 60, .7, 'sawtooth', .12); jolt(10); p.vx = 0; } return; }
  if (b.s === 'sleep') return;
  const go = b.t <= 0; b.vx = b.s === 'leap' ? b.vx : 0;
  if (b.s === 'intro' || b.s === 'rest' || b.s === 'rage' || b.s === 'stun') { if (go) choose(); }
  else if (b.s === 'guard') { b.vx = b.dir * 95; if (go || Math.abs(p.x - b.x - 30) < 125) { if (Math.sign(p.x + 17 - b.x - 48) !== b.dir) set('rest', .35); else set('poke1', .32 * q); } }
  else if (b.s === 'poke1') { if (go) { set('poke2', .2); sfx(700, 200, .12, 'sawtooth', .08); } }
  else if (b.s === 'poke2') { b.vx = b.dir * 170; if (hitR(p, { x: b.dir > 0 ? b.x + 60 : b.x - 134, y: b.y + 44, w: 170, h: 34 })) hurt(b.x + 48); if (go) set('rest', .5 * q); }
  else if (b.s === 'wind') { if (Math.random() < .4) puff(b.x + 48 - b.dir * 44, 896, 1, '#d8c79c', 120, .4); if (go) { set('charge', 3); sfx(90, 240, .5, 'sawtooth', .1); } }
  else if (b.s === 'charge') b.vx = b.dir * (b.rage ? 860 : 730);
  else if (b.s === 'crouch') { if (go) { set('leap', 9); b.vy = -980; b.vx = clamp((p.x - b.x - 30) / .86, -620, 620); } }
  b.vy += 2280 * dt; const m = move(b, b.vx * dt, b.vy * dt);
  if (b.s === 'charge' && m.wall) { jolt(16); sfx(100, 40, .35, 'square', .14); puff(b.x + 48 + b.dir * 50, b.y + 50, 18, '#e8d6a4', 320); if (b.chain-- > 0) { b.dir *= -1; set('wind', .3); } else set('stun', b.rage ? 1.1 : 1.5); }
  if (b.s === 'leap' && m.g) { jolt(18); sfx(90, 30, .4, 'square', .15); puff(b.x + 48, 896, 22, '#e8d6a4', 340); for (const d of [-1, 1]) waves.push({ x: b.x + 48 + d * 40 - 20, y: 850, w: 40, h: 50, d }); set('rest', .65 * q); }
  if (b.s !== 'stun' && b.s !== 'intro' && hitR(p, { x: b.x + 14, y: b.y + 14, w: 68, h: 92 })) hurt(b.x + 48);
}
function beat() {
  boss.hp = 0; set('sleep', 0); boss.vx = 0; boss.y = 790; doors = 0; waves = []; slow = 1; after = .9; p.inv = 3; jolt(20); save.boss = true; store();
  puff(boss.x + 48, 840, 50, '#ffe08a', 420, 1.3); drop(boss.x + 40, 800, 14); sfx(330, 990, .9); orb = { x: clamp(boss.x - boss.dir * 150, AL + 90, AR - 90), y: 850 };
  talk = { who: '气死狗', l: ['……你回来啦。', '门我一直守着，一步都没有离开。', '他们说，等灯亮了就回来接我。', '我可以……睡一会儿吗？'], i: 0, wait: .3 };
}

