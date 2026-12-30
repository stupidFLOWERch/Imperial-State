function wildSpawn() {
  const e = (k, x, y, w, h, hp, a, b, v) => foes.push({ k, v, x: x + WX, y: y - h, w, h, hp, a: a + WX, b: b + WX, hx: x + WX, hy: y - h, vx: 0, vy: 0, dir: -1, s: 'walk', t: 0, fl: 0, kb: 0, cd: 0, mad: 0 });
  e('boar', 1360, 900, 64, 44, 3, 1080, 1590); e('bee', 1850, 640, 40, 34, 2, 0, 0); e('bee', 2660, 640, 40, 34, 2, 0, 0);
  e('turtle', 3400, 900, 62, 46, 3, 3010, 3760); e('boar', 4300, 900, 64, 44, 3, 4170, 4415, 1); e('scout', 4950, 300, 40, 60, 3, 0, 0); e('turtle', 4600, 300, 62, 46, 3, 4420, 5200); e('scout', 6180, 300, 40, 60, 3, 0, 0, 1); e('boar', 6060, 300, 64, 44, 3, 5860, 6340, 1);
  e('bee', 1010, 1800, 40, 34, 2, 0, 0); e('boar', 1400, 1960, 64, 44, 3, 1270, 2040); e('turtle', 2600, 1960, 62, 46, 3, 2370, 2860); // 西战壕
  e('bee', 3950, 1920, 40, 34, 2, 0, 0); e('bee', 4330, 2010, 40, 34, 2, 0, 0); e('turtle', 4200, 2260, 62, 46, 3, 3560, 4690); // 水晶厅
  e('boar', 5600, 1960, 64, 44, 3, 5260, 5900); e('scout', 6620, 1960, 40, 60, 3, 0, 0); e('boar', 7400, 1960, 64, 44, 3, 6760, 8090, 1); e('turtle', 7800, 1960, 62, 46, 3, 7200, 8090); // 东战壕和谷底
  e('bee', 7400, 60, 40, 34, 2, 0, 0); e('boar', 8400, 300, 64, 44, 3, 8110, 8690); e('scout', 8430, 130, 40, 60, 3, 0, 0, 1); e('turtle', 9000, 180, 62, 46, 3, 8710, 9590); e('scout', 9420, 180, 40, 60, 3, 0, 0, 1); e('bee', 9150, -120, 40, 34, 2, 0, 0); // 峡谷和营地
  e('scout', 4300, -420, 40, 60, 3, 0, 0); e('bee', 5000, -60, 40, 34, 2, 0, 0); e('bee', 3480, -560, 40, 34, 2, 0, 0); e('bee', 2980, -580, 40, 34, 2, 0, 0); // 天空遗迹
  JAR.forEach((j, i) => { if (!(save.got || []).includes(i)) foes.push({ k: 'jar', id: i, x: j[0], y: j[1], w: 36, h: 44, hp: 1, vx: 0, dir: 1, s: '', t: 0, fl: 0, kb: 0 }); });
  for (const f of FLOORS) f.s = f.t = 0; shots = []; quakes = [];
  beast = { x: WX + 11280, y: 180, w: 150, h: 120, vx: 0, vy: 0, dir: -1, hp: 20, s: save.beast ? 'sleep' : 'wait', t: 0, fl: 0, ph: 1, rec: 0, last: '' };
}
const ALERT = () => { for (const e of foes) if (e.k !== 'jar' && Math.hypot(e.x - p.x, e.y - p.y) < 800) e.mad = 6; };

function wildFoe(e, dt) {
  if (e.k === 'jar') return; const q = e.mad > 0 ? 1.35 : 1; e.mad = Math.max(0, e.mad - dt); e.cd = Math.max(0, e.cd - dt);
  const dx = p.x + 17 - (e.x + e.w / 2), dy = p.y + 30 - (e.y + e.h / 2), level = Math.abs(dy) < 70; let edge = 0;
  if (e.k === 'boar') { // 冲锋，撞到尽头会晕
    if (e.s === 'walk') { e.vx = e.dir * 55 * q; if (level && Math.abs(dx) < 340 && e.t > .8 && p.x + 34 > e.a && p.x < e.b) { e.s = 'wind'; e.t = 0; e.dir = Math.sign(dx) || 1; } }
    else if (e.s === 'wind') { e.vx = 0; if (e.t > .5 / q) { e.s = 'roll'; e.t = 0; } } else if (e.s === 'roll') e.vx = e.dir * 430 * q; else { e.vx = 0; if (e.t > 1.2) { e.s = 'walk'; e.t = 0; } }
    e.x += (e.vx + e.kb) * dt; if (e.x < e.a) { e.x = e.a; edge = 1; } if (e.x + e.w > e.b) { e.x = e.b - e.w; edge = -1; }
    if (edge) { if (e.s === 'roll') { e.s = 'dizzy'; e.t = 0; jolt(5); sfx(150, 60, .16, 'square', .07); puff(e.x + e.w / 2 - edge * 30, e.y + 20, 8, '#c9b98c', 200); } else if (e.s === 'walk') e.dir = edge; }
  } else if (e.k === 'turtle') { // 正面打不动，受击后缩壳
    if (e.s === 'shell') { e.vx = 0; if (e.t > 1) { e.s = 'walk'; e.t = 0; } } else { if (level && Math.abs(dx) < 260 && e.t > .9) { e.dir = Math.sign(dx) || 1; e.t = 0; } e.vx = e.dir * 48 * q; }
    e.x += (e.vx + e.kb * .4) * dt; if (e.x < e.a) { e.x = e.a; e.dir = 1; } if (e.x + e.w > e.b) { e.x = e.b - e.w; e.dir = -1; }
  } else if (e.k === 'bee') { // 巡逻，瞄准后突刺
    if (e.s === 'walk') { const tx = e.hx + Math.sin(e.t * .8) * 120, ty = e.hy + Math.sin(e.t * 3) * 16; e.vx = clamp((tx - e.x) * 3, -170, 170); e.vy = clamp((ty - e.y) * 3, -170, 170); if (Math.abs(e.vx) > 8) e.dir = Math.sign(e.vx); if (Math.hypot(dx, dy) < 320 && e.cd <= 0) { e.s = 'aim'; e.t = 0; } }
    else if (e.s === 'aim') { e.vx = -Math.sign(dx) * 40; e.vy = -30; e.dir = Math.sign(dx) || 1; if (e.t > .5 / q) { const d = Math.hypot(dx, dy) || 1; e.vx = dx / d * 560 * q; e.vy = dy / d * 560 * q; e.s = 'sting'; e.t = 0; sfx(800, 500, .15, 'sawtooth', .04); } }
    else if (e.t > .5) { e.s = 'walk'; e.t = 0; e.cd = 1.3; }
    e.x += (e.vx + e.kb) * dt; e.y += e.vy * dt;
  } else { // 斥候：掷矛，第一次发现你会吹哨，让附近敌人加速
    e.dir = Math.sign(dx) || 1; const see = Math.abs(dx) < 620 && Math.abs(dy) < 200;
    if (e.s === 'walk' && see && e.cd <= 0) { if (!e.called) { e.called = true; e.s = 'call'; e.t = 0; sfx(700, 1250, .45, 'triangle', .1); ALERT(); } else { e.s = 'throw'; e.t = 0; } }
    else if (e.s === 'call' && e.t > .7) { e.s = 'walk'; e.cd = .4; }
    else if (e.s === 'throw' && e.t > .5 / q) { shots.push({ x: e.x + 20, y: e.y + 16, w: 44, h: 8, vx: e.dir * 540, vy: clamp(dy / Math.max(.3, Math.abs(dx) / 540), -170, 170), c: '#e0cfa2' }); sfx(520, 260, .12, 'triangle', .07); e.s = 'walk'; e.cd = 1.5 / q; }
    e.x += e.kb * dt * .3;
  }
}
// 返回 true 表示被挡住
function shellBlock(e) {
  if (e.k !== 'turtle' || p.aim === 'down') return false; const front = Math.sign(p.x + 17 - e.x - e.w / 2) === e.dir;
  if (e.s !== 'shell' && !(front && p.aim === 'side')) return false;
  p.vx = -p.dir * 360; p.lock = .1; impact(e.x + e.w / 2 - p.dir * 26, p.y + 30, 'block'); e.s = 'shell'; e.t = 0; if (!save.tip) { save.tip = true; say('壳太硬了！绕到背后，或跳起来下劈'); } return true;
}

