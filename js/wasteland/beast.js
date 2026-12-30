// ---------- 荒原战兽：冲锋、地刺、怒吼，三个阶段 ----------
const bset = (s, t) => { beast.s = s; beast.t = t; };
function beastPick() {
  const b = beast; b.dir = p.x + 17 < b.x + 75 ? -1 : 1; const all = ['ram', 'stomp', ...(b.ph > 1 ? ['roar'] : [])].filter((s) => s !== b.last || Math.random() < .3), s = all[Math.floor(Math.random() * all.length)] || 'ram', q = 1 - (b.ph - 1) * .14; b.last = s;
  if (s === 'ram') { b.chain = b.ph === 3 ? 1 : 0; bset('paw', .75 * q); } else if (s === 'stomp') bset('rear', .6 * q); else bset('inhale', .7 * q);
}
function beastStep(dt) {
  const b = beast; if (b.s === 'sleep') return; b.fl = Math.max(0, b.fl - dt); b.rec *= Math.exp(-14 * dt);
  if (b.s === 'wait') { if (p.x > AL2 + 170 && p.y < 420) { doors = 2; bset('intro', 2.2); banner = { n: '荒原战兽', s: '被戾气缠住的旧战场老兵', t: 3 }; sfx(90, 45, 1, 'sawtooth', .14); jolt(12); p.vx = 0; } return; }
  b.t -= dt; const go = b.t <= 0; b.vx = 0;
  if (b.s === 'intro' || b.s === 'rest' || b.s === 'stun' || b.s === 'turn') { if (go) beastPick(); }
  else if (b.s === 'paw') { if (Math.random() < .3) puff(b.x + 75 - b.dir * 60, 296, 1, '#c9b98c', 130, .4); if (go) { bset('ram', 4); sfx(80, 200, .5, 'sawtooth', .1); } }
  else if (b.s === 'ram') b.vx = b.dir * (600 + b.ph * 70);
  else if (b.s === 'rear') { if (go) { jolt(15); sfx(90, 32, .35, 'square', .14); const n = b.ph * 2 - 1; for (let i = 0; i < n; i++) quakes.push({ x: clamp(p.x + 17 + (i - (n - 1) / 2) * 135, AL2 + 30, AR2 - 30), t: 0 }); bset('rest', b.ph === 3 ? 1 : 1.25); } }
  else if (b.s === 'inhale') { if (go) { jolt(18); sfx(260, 60, .8, 'sawtooth', .16); crack(900, .4, .2); for (const d of [-1, 1]) shots.push({ x: b.x + 55 + d * 60, y: 246, w: 40, h: 54, vx: d * 410, vy: 0, wave: true }); bset('rest', .95); } }
  b.x += b.vx * dt; const hitWall = b.x < AL2 || b.x + b.w > AR2; b.x = clamp(b.x, AL2, AR2 - b.w);
  if (b.s === 'ram' && hitWall) { jolt(17); sfx(100, 38, .35, 'square', .15); puff(b.x + 75 + b.dir * 75, 240, 18, '#c9b98c', 320); if (b.chain-- > 0) { b.dir *= -1; bset('paw', .4); } else bset('stun', 1.7 - b.ph * .15); }
  if (b.s !== 'stun' && b.s !== 'intro' && hitR(p, { x: b.x + 20, y: b.y + 24, w: 110, h: 92 })) hurt(b.x + 75);
}
function beastHit(b, pogo) {
  const e = beast; if (['sleep', 'wait', 'intro', 'turn'].includes(e.s) || p.hit.has(e) || !hitR(b, e)) return;
  p.hit.add(e); pogo(); e.hp--; e.fl = .12; e.rec = p.aim === 'side' ? p.dir * 10 : 0; gain(); impact(clamp(b.x + b.w / 2, e.x + 15, e.x + 135), clamp(b.y + b.h / 2, e.y + 15, e.y + 105), e.hp <= 0 ? 'last' : 'boss');
  if (e.hp <= 0) { Object.assign(e, { hp: 0, s: 'sleep', vx: 0 }); doors = 0; shots = []; quakes = []; slow = 1; after = .9; p.inv = 3; save.beast = true; store(); jolt(20); puff(e.x + 75, 240, 50, '#5a4a78', 420, 1.4); puff(e.x + 75, 240, 24, '#ffe08a', 300, 1.6); drop(e.x + 60, 200, 12); sfx(300, 900, 1);
    talk = { who: '荒原战兽', l: ['（黑气散开了。它眨了眨眼，好像刚睡醒。）', '（它闻了闻你身上的光，慢慢趴了下来。）', '（它背上的旧军旗，指着圣卫军营的方向。）'], i: 0, wait: .3 }; }
  else if (e.ph < (e.hp <= 6 ? 3 : e.hp <= 13 ? 2 : 1)) { e.ph++; bset('turn', 1); jolt(14); sfx(120, 300, .8, 'sawtooth', .12); puff(e.x + 75, 230, 20, '#5a4a78', 260, .9); }
}

