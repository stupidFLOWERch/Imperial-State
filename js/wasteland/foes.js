function wildFoes() {
  const e = (k, x, y, w, h, hp, a, b, v) => foes.push({ k, v, x: x + WX, y: y - h, w, h, hp, a: a + WX, b: b + WX, hx: x + WX, hy: y - h, vx: 0, vy: 0, dir: -1, s: 'walk', t: 0, fl: 0, kb: 0, cd: 0, mad: 0 });
  // 第一张图只放两种：地上来回走的野猪、会飞过来的蜂兵。龟兵和斥候先不放，要放回来就在这里加 turtle、scout
  const boar = (x, y, a, b, v) => e('boar', x, y, 64, 44, 3, a, b, v), bee = (x, y) => e('bee', x, y, 40, 34, 2, 0, 0);
  boar(1360, 900, 1080, 1590); bee(1850, 640); bee(2660, 640); boar(3400, 900, 3010, 3760, 1); boar(4300, 900, 4170, 4415, 1); // 起点到洞穴
  boar(4600, 300, 4420, 5200); boar(6060, 300, 5860, 6340, 1); // 高地
  bee(1010, 1800); boar(1400, 1960, 1270, 2040); boar(2600, 1960, 2370, 2860, 1); // 西战壕
  bee(3950, 1920); bee(4330, 2010); boar(4200, 2260, 3560, 4690); // 水晶厅
  boar(5600, 1960, 5260, 5900); boar(7400, 1960, 6760, 8090, 1); // 东战壕和谷底
  bee(7400, 60); boar(8400, 300, 8110, 8690); boar(9000, 180, 8710, 9590, 1); bee(9150, -120); // 峡谷和营地
  bee(4235, -590); bee(3425, -600); for (const q of foes.slice(-2)) q.leash = 200; // 天空遗迹：只守在两座宽的浮岛上，不追到往上跳的窄台和脆弱地板那边
  boar(9700, 1720, 9540, 10000); bee(9390, 1680); // 沉睡古道
  JAR.forEach((j, i) => { if (!(save.got || []).includes(i)) foes.push({ k: 'jar', id: i, x: j[0], y: j[1], w: 36, h: 44, hp: 1, vx: 0, dir: 1, s: '', t: 0, fl: 0, kb: 0 }); });
}
function wildSpawn() {
  for (const f of FLOORS) f.s = f.t = 0; shots = []; quakes = [];
  beast = { x: WX + 11280, y: 180, w: 150, h: 120, vx: 0, vy: 0, dir: -1, hp: 16, s: save.beast ? 'sleep' : 'wait', t: 0, fl: 0, ph: 1, rec: 0, last: '' };
}
const ALERT = () => { for (const e of foes) if (e.k !== 'jar' && Math.hypot(e.x - p.x, e.y - p.y) < 800) e.mad = 6; };

function flyChase(e, dt, sp, r) { // 会飞的怪：平时在原地附近飘，看见你就慢慢飞过来，不冲刺；碰到你一下会先退开。sp 是速度，r 是看见的距离；有 leash 的只管离家这么远以内的人
  const dx = p.x + 17 - (e.x + e.w / 2), dy = p.y + 24 - (e.y + e.h / 2), d = Math.hypot(dx, dy) || 1, home = Math.hypot(e.x - e.hx, e.y - e.hy); e.cd = Math.max(0, e.cd - dt);
  e.on = !unseen() && !(e.leash && Math.abs(p.x + 17 - e.hx - e.w / 2) > e.leash) && (e.on ? d < r * 1.5 && home < 900 : d < r && home < 500); if (e.on) e.mad = .2; // 追的时候眼睛会变红
  let tx, ty, v = sp; if (e.on && e.cd > 0) { tx = -dx; ty = -Math.abs(dy) - 60; } else if (e.on) { tx = dx; ty = dy; } else { tx = e.hx + Math.sin(e.t * .8) * 90 - e.x; ty = e.hy - e.y; v = Math.min(sp * .7, Math.hypot(tx, ty) * 2); }
  const l = Math.hypot(tx, ty) || 1, k = 1 - Math.exp(-3 * dt); e.vx = lerp(e.vx, tx / l * v, k); e.vy = lerp(e.vy, ty / l * v, k); if (Math.abs(e.on ? dx : e.vx) > 8) e.dir = Math.sign(e.on ? dx : e.vx);
  const mx = (e.vx + e.kb) * dt, my = (e.vy + Math.sin(e.t * 4) * 24) * dt; const L = e.on ? solids() : [], hit = (x, y) => L.some((s) => hitR({ x, y, w: e.w, h: e.h }, R(s))), free = !e.on || hit(e.x, e.y); // 追的时候不会穿墙；回家时可以，免得卡在角落
  if (free || !hit(e.x + mx, e.y)) e.x += mx; if (free || !hit(e.x, e.y + my)) e.y += my;
  if (e.on && e.cd <= 0 && hitR(p, { x: e.x + 4, y: e.y + 4, w: e.w - 8, h: e.h - 6 })) e.cd = 1;
}
function wildFoe(e, dt) {
  if (e.k === 'jar') return; const q = e.mad > 0 ? 1.35 : 1; e.mad = Math.max(0, e.mad - dt); e.cd = Math.max(0, e.cd - dt);
  const dx = p.x + 17 - (e.x + e.w / 2), dy = p.y + 30 - (e.y + e.h / 2), hid = unseen(), level = !hid && Math.abs(dy) < 70;
  if (e.k === 'boar') { // 只会来回走，走到尽头就转身
    e.vx = e.dir * 60; e.x += (e.vx + e.kb) * dt; if (e.x < e.a) { e.x = e.a; e.dir = 1; } if (e.x + e.w > e.b) { e.x = e.b - e.w; e.dir = -1; }
  } else if (e.k === 'turtle') { // 正面打不动，受击后缩壳
    if (e.s === 'shell') { e.vx = 0; if (e.t > 1) { e.s = 'walk'; e.t = 0; } } else { if (level && Math.abs(dx) < 260 && e.t > .9) { e.dir = Math.sign(dx) || 1; e.t = 0; } e.vx = e.dir * 48 * q; }
    e.x += (e.vx + e.kb * .4) * dt; if (e.x < e.a) { e.x = e.a; e.dir = 1; } if (e.x + e.w > e.b) { e.x = e.b - e.w; e.dir = -1; }
  } else if (e.k === 'bee') { flyChase(e, dt, 135, 360);
  } else { // 斥候：掷矛，第一次发现你会吹哨，让附近敌人加速
    if (!hid) e.dir = Math.sign(dx) || 1; const see = !hid && Math.abs(dx) < 620 && Math.abs(dy) < 200;
    if (e.s === 'walk' && see && e.cd <= 0) { if (!e.called) { e.called = true; e.s = 'call'; e.t = 0; sfx(700, 1250, .45, 'triangle', .1); ALERT(); } else { e.s = 'throw'; e.t = 0; } }
    else if (e.s === 'call' && e.t > .7) { e.s = 'walk'; e.cd = .4; }
    else if (e.s === 'throw' && e.t > .5 / q) { shots.push({ x: e.x + 20, y: e.y + 16, w: 44, h: 8, vx: e.dir * 540, vy: clamp(dy / Math.max(.3, Math.abs(dx) / 540), -170, 170), c: '#e0cfa2' }); sfx(520, 260, .12, 'triangle', .07); e.s = 'walk'; e.cd = 1.5 / q; }
    e.x += e.kb * dt * .3;
  }
}
// 返回 true 表示被挡住
function shellBlock(e) {
  if (e.k === 'hound') return houndBlock(e);
  if (e.k !== 'turtle' || p.aim === 'down') return false; const front = Math.sign(p.x + 17 - e.x - e.w / 2) === e.dir;
  if (e.s !== 'shell' && !(front && p.aim === 'side')) return false;
  p.vx = -p.dir * 360; p.lock = .1; impact(e.x + e.w / 2 - p.dir * 26, p.y + 30, 'block'); e.s = 'shell'; e.t = 0; if (!save.tip) { save.tip = true; say('壳太硬了！绕到背后，或跳起来下劈'); } return true;
}

