// ---------- 军营每一步 ----------
let volley = []; // 连弩：排着队等射出去的箭
function campStep(dt) {
  dark = Math.max(0, dark - dt); elevStep(dt);
  if (p.x < CX - 60) { goTo(OUTX - 130, 300, null, -1); return; } // 往回走就回到荒原
  if (p.x > CX + CEND + 10) { goTo(4600, 900, null, 1); return; } // 走到城墙尽头，就是光明皇城
  if (Math.floor(T / 3) !== Math.floor((T - dt) / 3)) for (const e of TURRET) if (Math.abs(p.x - e[0]) < 1100 && Math.abs(p.y + 26 - e[1]) < 260) for (let i = 0; i < 3; i++) volley.push({ e, t: i * .17 });
  for (const v of volley) if ((v.t -= dt) <= 0) { const e = v.e; v.done = true; shots.push({ x: e[0] + (e[2] < 0 ? -50 : 6), y: e[1] - 4, w: 44, h: 8, vx: e[2] * 520, vy: 0, c: '#ffe2a0' }); if (Math.abs(p.x - e[0]) < 900) sfx(1000, 560, .06, 'square', .025); } volley = volley.filter((v) => !v.done);
  for (const e of GRATE) { const u = grateUp(e); if (u > .5 && hitR(p, { x: e[0] - GRATEW / 2 + 8, y: e[1] - 84 * u, w: GRATEW - 16, h: 84 * u })) hurt(e[0]); if (u > .2 && u < .9 && !e[3] && Math.abs(p.x - e[0]) < 700 && Math.abs(p.y - e[1]) < 300) { e[3] = 1; sfx(500, 220, .08, 'square', .03); } if (!u) e[3] = 0; }
  if (p.dash > 0) for (const c of CRACK) if (!cracked(c) && hitR({ x: p.x - 8, y: p.y, w: 50, h: 60 }, R(c.r))) { save.walls = [...(save.walls || []), c.k]; store(); jolt(16); stop = .07; sfx(110, 40, .45, 'square', .15); crack(700, .4, .25, 'lowpass'); for (let i = 0; i < 26; i++) puff(c.r[0] + 40, c.r[1] + 20 + i * 9, 2, i % 3 ? '#7b817d' : '#ffe2a0', 380, .8); }
  for (const r of CROOMS) { save.rooms = save.rooms || []; if (!save.rooms.includes(r.k) && inRoom(r, p.x + 17 - CX, p.y + 30)) save.rooms.push(r.k); }
}
function campSlash(b) { for (const c of CRACK) if (!cracked(c) && hitR(b, R(c.r)) && !p.hit.has(c)) { p.hit.add(c); impact(clamp(b.x + b.w / 2, c.r[0], c.r[0] + 80), p.y + 28, 'block'); say(save.dash ? '墙裂开了。用 {dash} 撞过去' : '墙上有一道裂缝，刀劈不开'); } }
// 地图上的房间，规则和荒原的 ROOMS 一样，用军营内部坐标
const CROOMS = [
  { k: 'c-in', r: [[0, 620, 900, 900]] }, { k: 'c-post', r: [[900, 460, 2160, 840]] }, { k: 'c-lamp', r: [[2160, 600, 3100, 840]] }, { k: 'c-yard', r: [[3100, 420, 5200, 840]] }, { k: 'c-gap', r: [[5200, 700, 5900, 1700]] },
  { k: 'c-gallery', r: [[4500, 1400, 5200, 1700]] }, { k: 'c-cell', r: [[5900, 1300, 7960, 1700]] }, { k: 'c-lift', r: [[7960, 200, 8200, 1734]] }, { k: 'c-hall', r: [[5900, 470, 7960, 840]] }, { k: 'c-altar', r: [[8200, 470, 9400, 840]] },
  { k: 'c-letter', r: [[5900, 160, 6340, 380]], hide: () => !(save.rooms || []).includes('c-letter') }, { k: 'c-wall', r: [[6420, 160, 7960, 380]] }, { k: 'c-top', r: [[8200, 160, 9880, 380]] }, { k: 'c-boss', r: [[9880, 20, 10970, 380]] }, { k: 'c-out', r: [[10970, 200, 11600, 380]] },
];
