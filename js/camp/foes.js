// ---------- 圣卫军：步兵、丢枪兵、巡逻猛禽（铁甲盾犬先不放，代码留着） ----------
const CKIND = { guard: 1, spear: 1, hound: 1, owl: 1 };
function campFoes() {
  const e = (k, x, y, w, h, hp, a = 0, b = 0) => foes.push({ k, x: x + CX, y: y - h, w, h, hp, a: a + CX, b: b + CX, hx: x + CX, hy: y - h, vx: 0, vy: 0, dir: -1, s: 'walk', t: 0, fl: 0, kb: 0, cd: 0, mad: 0 });
  const guard = (x, y, a, b) => e('guard', x, y, 44, 62, 4, a, b), spear = (x, y) => e('spear', x, y, 44, 52, 3), owl = (x, y) => e('owl', x, y, 50, 46, 3);
  guard(1400, 840, 930, 1880); spear(1570, 540); owl(2100, 620); guard(2350, 840, 2190, 2540); // 前哨营地
  guard(3500, 840, 3180, 3900); spear(3310, 560); guard(4600, 840, 4060, 5060); owl(4760, 520); // 训练场
  guard(5700, 1700, 5230, 5960); spear(7600, 1700); // 牢道
  guard(6500, 840, 6240, 6960); spear(6826, 600); owl(7150, 660); guard(8900, 840, 8720, 9340); // 主堡
  guard(7300, 380, 6900, 7940); owl(7000, 200); guard(9000, 380, 8740, 9400); spear(9020, 200); owl(9300, 190); // 城墙上
}
function campSpawn() { volley = []; ELEV.y = 1700; ELEV.to = 2; ELEV.on = false; boss = { x: CX + 10640, y: 270, w: 96, h: 110, vx: 0, vy: 0, dir: -1, rec: 0, hp: 26, ph: 1, s: save.boss ? 'sleep' : 'wait', t: 0, fl: 0, chain: 0, last: '' }; orb = save.dash ? null : { x: ORB[0], y: ORB[1] }; }
const LOBG = 900; // 枪往下掉的速度
function lob(e) { // 算出能丢中玩家的速度；会撞到墙或平台就抛高一点再试，都不行就返回 null
  const x0 = e.x + e.w / 2, y0 = e.y - 2, dx = p.x + 17 - x0, dy = p.y + 30 - y0, S = solids();
  for (const k of [330, 470, 620]) { const up = Math.max(k, Math.sqrt(2 * LOBG * Math.max(0, -dy)) + 60), t = Math.max((up + Math.sqrt(up * up + 2 * LOBG * dy)) / LOBG, Math.abs(dx) / 560), vx = dx / t, vy = dy / t - LOBG * t / 2; let ok = true;
    for (let i = 1; i < 24 && ok; i++) { const u = t * i / 25, x = x0 + vx * u, y = y0 + vy * u + LOBG * u * u / 2; ok = !S.some((s) => hitR({ x: x - 24, y: y - 6, w: 48, h: 12 }, R(s))); } if (ok) return [vx, vy]; }
  return null;
}
function campFoe(e, dt) {
  const q = e.mad > 0 ? 1.3 : 1; e.mad = Math.max(0, e.mad - dt); e.cd = Math.max(0, e.cd - dt);
  const dx = p.x + 17 - (e.x + e.w / 2), dy = p.y + 30 - (e.y + e.h / 2), hid = p.hid > 0, level = !hid && Math.abs(dy) < 70, to = Math.sign(dx) || 1; let edge = 0;
  if (e.k === 'guard' || e.k === 'hound') { // 都是先预备、再往前冲；步兵冲完会喘气，盾犬撞到尽头会晕。这时候最好打
    const h = e.k === 'hound';
    if (e.s === 'walk') { e.vx = e.dir * (h ? 48 : 62) * q; if (level && e.cd <= 0 && Math.abs(dx) < (h ? 420 : 300) && e.t > (h ? .9 : .7) && p.x + 34 > e.a && p.x < e.b) { e.s = 'wind'; e.t = 0; e.dir = to; } }
    else if (e.s === 'wind') { e.vx = 0; if (e.t > (h ? .6 : .5) / q) { e.s = 'roll'; e.t = 0; sfx(h ? 130 : 420, h ? 70 : 240, .16, h ? 'square' : 'triangle', .06); } }
    else if (e.s === 'roll') { e.vx = e.dir * (h ? 470 : 440) * q; if (e.t > (h ? 1.5 : .5)) { e.s = 'dizzy'; e.t = 0; } } else { e.vx = 0; if (e.t > (h ? 1.4 : 1.1)) { e.s = 'walk'; e.t = 0; e.cd = h ? 0 : 1.4; } }
    e.x += (e.vx + e.kb * (h ? .35 : .8)) * dt; if (e.x < e.a) { e.x = e.a; edge = 1; } if (e.x + e.w > e.b) { e.x = e.b - e.w; edge = -1; }
    if (edge) { if (e.s === 'roll') { e.s = 'dizzy'; e.t = 0; if (h) { jolt(5); sfx(150, 60, .16, 'square', .07); puff(e.x + e.w / 2 - edge * 34, e.y + 26, 8, '#c9b98c', 200); } } else if (e.s === 'walk') e.dir = edge; }
  } else if (e.k === 'spear') { // 丢枪兵：举枪，往你站的地方高高抛过去；丢完要拿下一支
    if (e.s === 'walk') { e.vx = 0; if (!hid) e.dir = to; if (!hid && Math.abs(dx) < 620 && Math.abs(dy) < 330 && e.cd <= 0 && e.t > .4) { if (lob(e)) { e.s = 'aim'; e.t = 0; } else e.cd = .3; } }
    else if (e.s === 'aim') { e.dir = to; if (e.t > .7) { const v = lob(e); if (v) { shots.push({ x: e.x + e.w / 2 - 22, y: e.y - 6, w: 44, h: 8, vx: v[0], vy: v[1], g: LOBG, c: '#e6d3a0' }); sfx(520, 260, .14, 'triangle', .07); e.s = 'load'; } else { e.s = 'walk'; e.cd = .5; } e.t = 0; } }
    else if (e.t > 1.7) { e.s = 'walk'; e.t = 0; }
  } else flyChase(e, dt, 160, 380); // 猫头鹰：看见你就飞过来，不俯冲
}
function houndBlock(e) { // 盾挡住正面；晕了、冲的时候或从背后打都有效
  if (p.aim === 'down' || e.s === 'dizzy' || p.aim !== 'side' || Math.sign(p.x + 17 - e.x - e.w / 2) !== e.dir) return false;
  p.vx = -p.dir * 380; p.lock = .1; impact(e.x + e.w / 2 + e.dir * 36, p.y + 30, 'block'); if (!save.tip2) { save.tip2 = true; say('它举着盾！等它撞晕，或跳到背后再打'); } return true;
}
