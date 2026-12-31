// ---------- 圣卫军营（第二张地图） ----------
// 放在世界坐标 x = 26000 以后（CX 在 world/level.js）。下面写的都是军营内部坐标，读取时才加上 CX。
// 路线：荒原 → 前哨营地 → 灯盏 → 训练场 → 断谷（吊桥收着，只能下去）→ 牢道 → 升降梯 → 主堡（放下吊桥，变成捷径）→ 圣辉冲刺 → 城墙上撞开裂墙 → 骑士狗 → 光明皇城
const CEND = 11600, cxy = (a) => [a[0] + CX, ...a.slice(1)];
const CSOLID = [ // 第 5 个值：1 顶上不画东西，2 铺石板
  // 前哨营地和训练场
  [-400, 900, 1300, 1700], [900, 840, 1000, 1760], [1900, 960, 260, 1640, 1], [2160, 840, 2340, 1760], [4500, 840, 700, 560],
  [1230, 660, 150, 34], [1500, 540, 170, 34], [3300, 560, 520, 40], [4000, 560, 420, 40], [4560, 650, 150, 34],
  // 断谷和牢道
  [4500, 1700, 1800, 900, 2], [6300, 1860, 560, 740, 1], [6860, 1700, 1100, 900, 2], [7960, 1734, 240, 866, 1], [5210, 1480, 130, 34], [5480, 1280, 130, 34], [5290, 1070, 130, 34],
  // 主堡大厅、圣辉祭坛
  [5900, 840, 2060, 460, 2], [6480, 690, 160, 34], [6820, 600, 220, 34], [7240, 690, 160, 34], [8200, 840, 1200, 1760, 2],
  // 城墙上面
  [5900, 380, 2060, 90, 2], [6280, -700, 200, 830, 1], [8200, 380, 1200, 90, 2], [8480, -700, 240, 830, 1], [9400, 380, 2800, 2220, 2], [8960, 200, 170, 34]
].map(cxy);
WSOLID.push(...CSOLID); SOLID.push(...CSOLID);
// 第 5 个值 1：带刺拒马（画在地面上）；没有就是坑底的木刺
SPIKE.push(...[[1900, 900, 260, 60], [6300, 1800, 560, 60], [2560, 800, 100, 40, 1], [3930, 800, 100, 40, 1]].map(cxy));
FLOORS.push(...[[6300, 1700, 187, 36], [6487, 1700, 187, 36], [6674, 1700, 186, 36]].map((a) => ({ r: cxy(a), s: 0, t: 0, wood: true }))); // 塌陷吊桥
SAW.push(...[[3560, 600, 190, 1, 2.1, 1], [4210, 600, 190, 1, 2.4, 1], [7250, 1300, 340, .8, 2, 1]].map(cxy)); // 第 6 个值 1：重锤
JAR.push(...[[4200, 516], [4720, 1656], [5960, 336], [7100, 556]].map(cxy));
const TURRET = [[5120, 806, -1], [9384, 800, -1]].map(cxy); // 圣辉连弩：x, y, 射向
const GRATE = [[6040, 1700, 0], [6190, 1700, 1.2], [8460, 840, 0], [8640, 840, 1.2]].map(cxy), GRATEW = 74; // 尖刺铁栅：x, 地面, 错开几秒
const grateUp = (e) => { const t = (T + e[2]) % 2.4; return t < 1.2 ? 0 : t < 1.3 ? (t - 1.2) * 10 : t < 2.2 ? 1 : (2.4 - t) * 5; }; // 0 收起，1 完全刺出
const CRACK = [{ k: 'c1', r: cxy([8560, 130, 80, 250]) }, { k: 'c2', r: cxy([6340, 130, 80, 250]) }], cracked = (c) => (save.walls || []).includes(c.k); // 裂墙：用冲刺撞开
const GATE = [CX + 5900, 470, 50, 370], BRIDGE = [CX + 5200, 840, 700, 30], ORB = [CX + 9120, 780]; // 主堡铁闸、大吊桥、圣辉冲刺
const ELEV = { x: CX + 7960, w: 240, stops: [380, 840, 1700], y: 1700, to: 2, on: false, t: 0, v: 0 }; let gateT = -9;
Object.assign(BENCH, { camp1: [CX + 2880, 840], camp2: [CX + 7700, 840], camp3: [CX + 9660, 380] });
for (const k of ['camp1', 'camp2', 'camp3']) { USE.push({ id: k, x: BENCH[k][0], y: BENCH[k][1], t: '休息' }); FIRESPOT.push([...BENCH[k], k]); }
const chat = (who, ...l) => { talk = { who, l, i: 0, wait: 0 }; mode = 'talk'; };
// act：按互动键时做的事
USE.push({ id: 'lever', x: CX + 6120, y: 840, t: '放下吊桥', off: () => save.gate, act: () => { save.gate = true; gateT = T; store(); jolt(12); sfx(90, 60, 1.1, 'sawtooth', .08); sfx(300, 180, .2, 'square', .08); banner = { n: '吊桥放下了', s: '现在可以直接走回训练场', t: 4 }; } },
  { id: 'gallery', x: CX + 4610, y: 1700, t: '查看', act: () => chat('遗古回廊', '门上刻着很旧的字，被人用爪子磨掉了一半。', '“……记得的人，才可以进去。”', '门后面很深的地方，有滴水的声音。现在还推不开。') },
  { id: 'letter', x: CX + 6090, y: 380, t: '看看信', act: () => { save.letter = true; store(); chat('没寄出去的信', '“殿下：灯灭了三天了。大家都在等您的命令。”', '“殿下：今天又有人走了。我说门由我来守，让他们先回家。”', '“殿下：我把想说的话都写下来了。等您回来，我再一封一封念给您听。”', '（后面还有很厚一叠。每一封的角落，都印着一个小小的爪印。）'); } },
  { id: 'cst1', x: CX + 760, y: 900, t: '查看', act: () => chat('旧石碑', '圣卫军营。守着通往光明皇城的第一道门。', '“灯在，我们就在。”', '（最后一行是后来刻上去的：“灯不在了，我们也还在。”）') },
  { id: 'knight', get x() { return boss.x + 48; }, y: 380, r: 90, t: '看看它', off: () => !boss || boss.s !== 'sleep', act: () => { const n = save.kn || 0; save.kn = Math.min(2, n + 1); store(); chat('骑士狗', ...(n === 0 ? ['（它把盾牌抱在怀里，睡得很沉。）', '>你守得很好。现在换我去看看。'] : n === 1 || save.letter ? save.letter ? ['（它的爪子底下，还压着一支写秃了的笔。）', '>信我看到了。我会替你送到的。', '（它的尾巴轻轻摇了两下。）'] : ['（它在梦里小声地汪了一下，尾巴摇了两下。）'] : ['（它睡得很香。还是别吵醒它了。）'])); } },
  { id: 'tocamp', x: 4545, y: 900, r: 44, t: '回军营', act: () => goTo(CX + CEND - 90, 380, null, -1) });
const csolids = () => { const L = CRACK.filter((c) => !cracked(c)).map((c) => c.r); if (!save.gate) L.push(GATE); else if (T - gateT > 1.1) L.push(BRIDGE); if (p.y + 60 <= ELEV.y + 16) L.push([ELEV.x, ELEV.y, ELEV.w, 34]); return L; }; // 升降梯只有从上面踩得到，不会把人压住
function elevStep(dt) { // 站上去就往上（在最上层就往下）；站在上面按上下可以选。人在别的楼层时，它会自己过来
  const e = ELEV, foot = p.y + 60, over = p.x + 34 > e.x + 4 && p.x < e.x + e.w - 4, on = over && p.ground && Math.abs(foot - e.y) < 3, still = e.y === e.stops[e.to]; if (!on || Math.abs(p.vx) > 40) e.t = 0; // 走过去不会启动，站定才动
  if (on && still) { e.t += dt; let d = K.up ? -1 : K.down ? 1 : 0; if (!d && !e.on && e.t > .45) d = e.to === 0 ? 1 : -1; if (d && e.t > .3 && e.stops[e.to + d] !== undefined) { e.to += d; e.on = true; e.t = 0; sfx(120, 90, .5, 'sawtooth', .05); } }
  if (!on) { if (!over) e.on = false; if (still && Math.abs(p.x - e.x - 100) < 800) { const n = e.stops.findIndex((y) => Math.abs(y - foot) < 70); if (n >= 0 && n !== e.to && p.ground) e.to = n; } }
  const ty = e.stops[e.to], d = clamp(ty - e.y, -300 * dt, 300 * dt), y0 = e.y; if (!d) { e.v = 0; return; } e.y += d; if (Math.abs(ty - e.y) < .01) { e.y = ty; jolt(Math.abs(p.x - e.x) < 500 ? 3 : 0); sfx(140, 70, .15, 'square', .04); }
  if (on || over && foot > y0 && foot <= y0 + 36 && d > 0 || over && p.vy >= 0 && foot <= y0 + 2 && foot > e.y) { p.y = e.y - 60; p.vy = 0; p.ground = true; p.x = clamp(p.x, e.x + 1, e.x + e.w - 35); }
}
