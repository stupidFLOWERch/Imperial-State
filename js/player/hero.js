// ---------- 小精灵 ----------
// 开场：精灵睡在地上，玩家按任意动作键才醒来。wake 是醒来以后经过的秒数
const WAKE = 3.5, GETUP = { sit: [.5, 1.1], left: [1.35, 1.6], right: [2.05, 2.35], back: [2.8, 3], stand: [2.95, 3.2] }; // 起床：坐起、往左看、往右看、看回前面、站起来，各是第几秒到第几秒
function faintStep(dt) {
  p.vx = p.vy = 0; p.out += dt; const u = p.wake;
  if (!u) { if (p.out > .5 && ['left', 'right', 'up', 'down', 'jump', 'atk', 'use', 'heal', 'dash'].some((k) => K[k] || P[k])) { p.wake = dt; sfx(300, 380, .25, 'sine', .07); } return; }
  p.wake += dt; const at = (s) => u < s && p.wake >= s;
  if (at(.55)) { sfx(180, 300, .3, 'triangle', .07); puff(p.x + 5, p.y + 58, 6, '#c5d6cf', 70, .5); }
  if (at(GETUP.left[0])) sfx(440, 520, .12, 'sine', .045); if (at(GETUP.right[0])) sfx(520, 620, .12, 'sine', .045);
  if (at(GETUP.stand[0] + .1)) { p.sq = -.16; sfx(392, 588, .22, 'sine', .1); puff(p.x + 17, p.y + 58, 7, '#ffe08a', 120, .6); }
  if (p.wake >= WAKE) { p.faint = false; p.woke = T; p.lock = 0; p.sq = .12; }
}
function napPose() { // 睡着 → 动一动 → 坐起 → 左看右看 → 站起来
  if (p.sit && p.zt > HERO.doze && p.sy > .95) return { lie: 1, sit: 1, hang: 1, blade: true, doze: true, rot: 0, e: 'sleep', nod: 0 };
  if (p.sit) return { lie: 0, sit: p.sy, hang: 1, blade: true, rot: 0, e: p.rest || Math.sin(T * .5) > -.2 ? 'happy' : 'open', nod: Math.sin(T * 1.1) * .035 }; if (!p.faint) return null; const u = p.wake, e = (a, b) => { const q = clamp((u - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); }, G = GETUP, up = e(...G.sit), st = e(...G.stand), lie = 1 - up, look = p.dir * (-e(...G.left) + 2 * e(...G.right) - e(...G.back)), mid = (G.right[0] + G.right[1]) / 2;
  return { lie, sit: up * (1 - st), blade: st < .5, rot: -1.15 * lie + (u > 0 && u < .5 ? Math.sin(u * 44) * .05 : 0) - .1 * up * (1 - st), look, e: u < G.sit[1] + .05 || Math.abs(u - mid) < .06 ? 'sleep' : 'open', nod: look * .07 + up * (1 - st) * Math.sin(u * 2.4) * .02 };
}
function stepOn(...xs) { // 在脚下留一个发光的足迹；移动石台上不留
  if (LIFT.some((l) => Math.abs(p.y + 60 - l.y) < 2 && p.x + 34 > l.x && p.x < l.x + l.w)) return; for (const x of xs) prints.push({ x: p.x + 17 + p.dir * x, y: p.y + 60, d: p.dir, t: STEP.life, w: Math.random() < .6 }); if (p.ground && Math.abs(p.vx) > 120) for (let i = 0; i < STEP.splash; i++) bits.push({ x: p.x + 17 - p.dir * 4, y: p.y + 57, vx: -p.dir * rnd(30, 150), vy: rnd(-130, -40), r: rnd(1.3, 2.6), t: rnd(.35, .6), l: .6, c: i % 2 ? '#ffd27a' : '#fff0c4', petal: rnd(0, TAU) }); while (prints.length > STEP.max) prints.shift();
}
function hero(dt) {
  p.wind = Math.max(0, (p.wind || 0) - dt); for (const k of ['cd', 'inv', 'lock', 'dcd', 'coy', 'buf', 'atk']) p[k] = Math.max(0, p[k] - dt);
  p.sq = lerp(p.sq, 0, 1 - Math.exp(-14 * dt));
  if (P.jump) p.buf = .12; if (P.atk) p.ab = .14; else p.ab = Math.max(0, (p.ab || 0) - dt);
  const mx = (K.right ? 1 : 0) - (K.left ? 1 : 0), free = p.lock <= 0;
  // 回血
  if (K.heal && p.ground && p.en >= 2 && p.hp < HPM() && free && p.atk <= 0) {
    p.heal += dt; p.vx = 0; jolt((1.5 + 5.5 * (p.heal / .85) ** 2) * FEEL.heal); if (Math.random() < .12 + p.heal * .3) bits.push({ x: p.x + rnd(-34, 68), y: p.y + 60, vx: 0, vy: -rnd(120, 300), r: rnd(1.5, 3), t: .5, l: .5, c: '#ffe08a' });
    if (p.heal > .85) { p.heal = 0; p.en -= 2; p.hp++; p.pop = .4 + HEAL.link; p.bloom = .5; p.hl = T; p.sq = -.24; stop = .06; jolt(17 * FEEL.heal); for (let i = 0; i < 22; i++) { const q = rnd(0, TAU), v = rnd(90, 460); bits.push({ x: p.x + 17, y: p.y + 24, vx: Math.cos(q) * v, vy: Math.sin(q) * v * .7 - 110, r: rnd(1.6, 4), t: rnd(.6, 1.3), l: 1, c: [HEAL.dust, HEAL.wing, HEAL.core][i % 3], petal: rnd(0, TAU) }); } sfx(523, 530, .5, 'sine', .14); sfx(784, 790, .6, 'sine', .1); sfx(120, 50, .3, 'sine', .28); crack(3800, .25, .1); }
  } else p.heal = 0;
  if (T - p.hl < HEAL.after * .7 && !calm.matches && Math.random() < .22) bits.push({ x: p.x + 17 + rnd(-34, 34), y: p.y + rnd(-20, 46), vx: rnd(10, 70), vy: rnd(-70, -20), r: rnd(1.2, 2.4), t: rnd(.7, 1.2), l: 1, c: Math.random() < .5 ? HEAL.dust : HEAL.wing, petal: rnd(0, TAU) }); // 余波：金粉随风飘走
  // 冲刺
  if (P.dash && save.dash && p.dcd <= 0 && p.air && free && !p.heal) { p.dash = .18; p.dcd = .5; p.air = false; if (mx) p.dir = mx; sfx(500, 160, .18, 'triangle'); puff(p.x + 17, p.y + 30, 10, '#ffe9b4', 180); }
  if (p.dash > 0) { p.dash -= dt; p.vx = p.dir * 900; p.vy = 0; bits.push({ x: p.x + 17, y: p.y + rnd(6, 54), vx: p.dir * 60, vy: 0, r: rnd(2, 5), t: .32, l: .32, c: Math.random() < .5 ? '#fff6da' : '#ffd98c' }); }
  else {
    if (free && !p.heal) { p.vx = lerp(p.vx, mx * 330, 1 - Math.exp(-(p.ground ? 22 : 14) * dt)); if (mx && p.atk <= 0) p.dir = mx; }
    if (p.buf > 0 && (p.ground || p.coy > 0) && free && !p.heal) { if (p.ground) stepOn(-6, 8); p.vy = -930; p.buf = p.coy = 0; p.ground = false; p.sq = -.25; p.jumping = true; sfx(300, 520, .12); puff(p.x + 17, p.y + 60, 5, '#c5d6cf', 90, .35); }
    else if (P.jump && !p.ground && save.dj && p.dj && free && !p.heal) { p.vy = -800; p.dj = false; p.buf = 0; p.jumping = true; p.sq = -.22; sfx(420, 760, .14); fx.push({ ring: true, x: p.x + 17, y: p.y + 62, t: 0, l: .36 }); puff(p.x + 17, p.y + 60, 5, '#fff0b8', 120, .35); }
    if (p.jumping && !K.jump && p.vy < -330) { p.vy = -330; p.jumping = false; } if (p.vy >= 0) p.jumping = false;
    p.vy = Math.min(p.vy + 2400 * dt, 1000); if (wild()) inWind(dt);
  }
  // 攻击
  if (p.ab > 0 && p.cd <= 0 && !p.heal && p.dash <= 0) { p.ab = 0; p.atk = .2; p.cd = .31; p.hit = new Set(); p.aim = K.up ? 'up' : K.down && !p.ground ? 'down' : 'side'; p.sw = !p.sw; crack(rnd(1000, 1250), .1, .16, 'lowpass'); }
  const was = p.ground, vy = p.vy, m = move(p, p.vx * dt, p.vy * dt); p.ground = m.g;
  if (m.g) { if (!was) { if (vy > 300) stepOn(-7, 9); p.sq = Math.min(.3, vy / 2600); if (vy > 500) puff(p.x + 17, p.y + 60, 6, '#c5d6cf', 100, .35); } p.coy = .09; p.air = p.dj = true; }
  const w0 = Math.floor(p.walk / Math.PI - .5); p.walk += Math.abs(p.vx) * dt * Math.PI / HP.run; if (p.ground && Math.abs(p.vx) > 60 && Math.floor(p.walk / Math.PI - .5) !== w0) stepOn(6);
  if (!p.ground && (p.gt = (p.gt || 0) - dt) <= 0) { p.gt = STEP.air; bits.push({ x: p.x + 17 + rnd(-7, 7), y: p.y + rnd(46, 60), vx: rnd(-12, 12), vy: rnd(4, 26), r: rnd(.8, 1.9), t: STEP.airLife, l: STEP.airLife, c: DUST.colors[Math.random() < .6 ? 0 : 1], g: 1 }); }
  // 记住安全的位置
  if (p.ground && p.inv <= 0 && !SPIKE.some((s) => hitR({ x: p.x - 70, y: p.y - 20, w: 174, h: 120 }, R(s))) && SOLID.some((s) => p.y + 60 === s[1] && p.x > s[0] + 24 && p.x + 34 < s[0] + s[2] - 24)) { p.safe = [p.x, p.y]; if (!inArena()) p.spot = p.safe; }
  for (const s of SPIKE) if (hitR(p, { x: s[0] + 8, y: s[1] + 12, w: s[2] - 16, h: s[3] })) { hurt(0, true); return; }
  if (p.y > (wild() ? 2800 : 1500)) hurt(0, true);
  for (const f of FLOWER) if (p.vy > 0 && hitR(p, { x: f[0] - 44, y: f[1], w: 88, h: 26 })) { p.vy = -900; p.air = p.dj = true; p.jumping = false; p.sq = -.3; f[2] = T; sfx(260, 760, .2); puff(f[0], f[1], 8, '#ffc1d0', 160); }
  if (p.atk > .06) slash();
}
function slashBox() { const c = p.x + 17; return p.aim === 'up' ? { x: c - 48, y: p.y - 78, w: 96, h: 92 } : p.aim === 'down' ? { x: c - 48, y: p.y + 40, w: 96, h: 86 } : { x: p.dir > 0 ? c : c - 104, y: p.y - 6, w: 104, h: 66 }; }
function slash() {
  const b = slashBox(), pogo = () => { if (p.aim === 'down') { p.vy = -700; p.air = p.dj = true; p.jumping = false; } else if (p.aim === 'side') p.vx = -p.dir * 230; };
  if (wild()) { cutShots(b); beastHit(b, pogo); }
  for (const e of foes) if (!p.hit.has(e) && hitR(b, e)) { p.hit.add(e); if (shellBlock(e)) continue; if (e.k === 'jar') { e.hp = 0; save.got.push(e.id); store(); drop(e.x + 18, e.y, 6); } pogo(); e.hp--; e.fl = .14; e.kb = p.aim === 'side' ? p.dir * FEEL.knock : 0; if (e.k === 'fly') e.vy = p.aim === 'up' ? -260 : p.aim === 'down' ? 260 : 0; if (e.k === 'turtle') { e.s = 'shell'; e.t = 0; } else if (['wind', 'roll', 'aim', 'sting', 'throw'].includes(e.s)) { e.s = 'walk'; e.t = .3; e.cd = .6; } gain(); impact(e.x + e.w / 2, e.y + e.h / 2, e.hp <= 0 ? 'kill' : 'hit'); if (e.hp <= 0) { puff(e.x + 27, e.y + 23, 14, '#c9aee0', 240, .55); drop(e.x + 20, e.y, 4); sfx(120, 45, .28, 'triangle', .16); } }
  foes = foes.filter((e) => e.hp > 0);
  if (boss.s !== 'sleep' && boss.s !== 'wait' && !p.hit.has(boss) && hitR(b, boss)) {
    p.hit.add(boss); const front = Math.sign(p.x + 17 - (boss.x + 48)) === boss.dir;
    if (boss.s === 'intro') return;
    if (boss.s === 'guard' && front && p.aim === 'side') { p.vx = -p.dir * 430; p.lock = .14; impact(boss.x + 48 + boss.dir * 56, p.y + 25, 'block'); if (!boss.tip) { boss.tip = true; say('盾牌挡住了！绕到背后，或从头上下劈'); } return; }
    pogo(); boss.hp--; boss.fl = .12; boss.rec = p.aim === 'side' ? p.dir * 12 : 0; gain(); impact(clamp(b.x + b.w / 2, boss.x + 10, boss.x + 86), clamp(b.y + b.h / 2, boss.y + 5, boss.y + 95), boss.hp <= 0 ? 'last' : 'boss');
    if (boss.hp <= 0) beat(); else if (!boss.rage && boss.hp <= 11) { boss.rage = true; set('rage', 1.1); boss.vx = 0; sfx(140, 320, .8, 'sawtooth', .1); jolt(14); }
  }
  if (p.aim === 'down' && !p.hit.has('spike') && SPIKE.some((s) => hitR(b, R(s)))) { p.hit.add('spike'); pogo(); sfx(420, 300, .13, 'triangle', .1); }
}
let motes = []; // 打中敌人，光会飞回小精灵身上
function gain() { p.en = Math.min(6, p.en + 1); const a = p.aim === 'up' ? [0, -90] : p.aim === 'down' ? [0, 80] : [p.dir * 95, 0]; for (let i = 0; i < 5; i++) motes.push({ x: p.x + 17 + a[0] + rnd(-16, 16), y: p.y + 28 + a[1] + rnd(-16, 16), t: -i * .035, k: rnd(-46, 46) }); }
function drop(x, y, n) { for (let i = 0; i < n; i++) coins.push({ x, y, w: 14, h: 14, vx: rnd(-160, 160), vy: rnd(-420, -200), t: 0 }); }

