// ---------- 苏醒之地和旅者营地（开场的小地区，在九天荒原前面） ----------
// 放在世界坐标 x = 40000 以后（HX 在 world/level.js）。下面写的都是内部坐标，读取时才加上 HX。没有敌人。
// 上层：醒来 → 台阶（学跳） → 两个洞口 → 营地的灯自己亮，婆婆吓一跳 → 九天荒原
// 下层：从洞口下去。往东的石阶爬上营地，往西的尽头是裂开的地面，底下是兽族旧战场（还进不去）
const HEND = 4700, HCAMP = 2480, hxy = (a) => [a[0] + HX, ...a.slice(1)]; // HCAMP：从这里开始算营地
const HSOLID = [ // 第 5 个值 1：顶上不长草
  [-300, -1500, 240, 4300, 1],
  [-60, 900, 1060, 200], [1000, 820, 430, 280], [1620, 850, 710, 250], [2500, 900, 120, 200], [2620, 900, 2580, 1900],
  [1040, 680, 140, 34], [790, 560, 160, 34],
  // 下层：地面、右边的墙、两个洞口里的石阶
  [-60, 1500, 360, 1300], [520, 1500, 2100, 1300], 
  [1430, 980, 70, 34], [1550, 1110, 70, 34], [1400, 1240, 130, 34], [1560, 1370, 140, 34],
  [2330, 980, 70, 34], [2430, 1110, 70, 34], [2280, 1240, 130, 34], [2480, 1370, 140, 34]
].map(hxy);
WSOLID.push(...HSOLID); SOLID.push(...HSOLID);
JAR.push([HX + 870, 516], [HX + 60, 1456]); // 开场头顶上就藏着一瓶光屑；下层最西边还有一瓶
BENCH.wake = [HX + 230, 900]; BENCH.home = [HX + 3230, 900]; // 整个地区只有营地这一盏灯
USE.push({ id: 'home', x: BENCH.home[0], y: 900, t: '休息' }); FIRESPOT.push([...BENCH.home, 'home']);
// 移动和跳跃提示：走近才出现，做过那个动作（至少显示 min 秒）、走远或过了 12 秒就消失，每个存档各只出现一次
ONCE.push({ k: 'tipMove', x: HX + 470, y: 720, near: 420, min: 2, s: '{left} {right} 移动', did: () => Math.abs(p.vx) > 200 }, { k: 'tipJump', x: HX + 940, y: 700, near: 330, min: 1.2, s: '{jump} 跳跃，按久跳更高', did: () => !p.ground && p.vy < 0 });
let gaspT = -9; // 婆婆和主角吓一跳的时刻
const STARE = { stop: 1.6, face: 3 }; // 灯亮时主角愣住几秒，不能动也不能攻击；吃惊的表情一共留几秒（愣完以后一走动就结束）
function homeLight() { // 第一次走近营地的灯：它自己亮了，天色变清楚，婆婆当场吓一跳，主角也愣住一会儿。不用按键
  save.lit = true; save.lamps = [...save.lamps, 'home']; save.bench = 'home'; store(); LITAT.home = gaspT = T; const [x, y] = BENCH.home; banner = { n: '灯，自己亮了', s: '旅者营地', t: 4 };
  p.vx = 0; p.dash = 0; p.lock = p.stun = STARE.stop; p.atk = p.cd = p.ab = p.buf = 0; p.sq = -.2; sfx(330, 660, 1.2, 'sine', .14); sfx(495, 990, 1.5, 'sine', .08); puff(x, y - 116, 40, '#ffe08a', 280, 1.5); jolt(5); const m = MUTTER[0]; m.near = true; mutter = { m, l: GASP, i: 0, t: 0 };
}
const GASP = ['哎呀！亮……亮了？！', '我守了这么久，它一次都没亮过……', '灯……认得你？'];
function havenFoes() { foes.push({ k: 'boar', x: HX + 1000, y: 1456, w: 64, h: 44, hp: 3, a: HX + 800, b: HX + 1360, hx: HX + 1000, hy: 1456, vx: 0, vy: 0, dir: -1, s: 'walk', t: 0, fl: 0, kb: 0, cd: 0, mad: 0 }); } // 下层只有一只来回走的野猪
// 挂灯：一张地图一盏，走完那张地图就亮。营地的灯没亮时全是灭的。做了新地图，就在 MAPDONE 里加一行；超过 7 张会自动多挂几盏
const MAPDONE = [
  () => lampOn('home'), // 苏醒之地和旅者营地：营地的灯亮了
  () => save.beast,     // 九天荒原：打赢荒原战兽
  () => save.boss       // 圣卫军营：打赢气死狗
];
const LANTERN = [], hLit = () => lampOn('home') ? MAPDONE.filter((f) => f()).length : 0, POLE = [[2660, 250], [3010, 290], [3450, 290], [3900, 260]].map(hxy);
{ const n = Math.max(7, MAPDONE.length), side = Math.floor(n / 3); for (let i = 0; i < 3; i++) { const [a, h] = POLE[i], [b, k] = POLE[i + 1], m = i === 1 ? n - side * 2 : side; for (let j = 1; j <= m; j++) { const u = j / (m + 1); LANTERN.push({ x: lerp(a, b, u), y: 900 - lerp(h, k, u) + 4 * 52 * u * (1 - u), n: 0 }); } } }
LANTERN.map((l, i) => [Math.abs(i - (LANTERN.length - 1) / 2), l]).sort((a, b) => a[0] - b[0]).forEach(([, l], n) => { l.n = n; }); // 从灯盏中间往两边亮
// 营地里的人。婆婆的对白在 wasteland/story.js
const FOLK = {
  smith: { who: '补灯匠', start: [['这些灯我修了三年。零件一个不少，就是不亮。', '>也许它们只是累了。', '……你这话，跟我师父说的一模一样。'], ['往东走就是九天荒原。', '路上要是看见熄了的灯盏，替我碰一碰它。', '>碰一碰就好？', '别人碰没用。你嘛……说不定。']], beast: [['今天又有一盏自己亮了。我发誓，我碰都没碰。', '>它睡醒了。', '那我也该睡一觉了。三年来头一回。']], rest: '慢走。灯坏了就拿来，不收钱。' },
  cub: { who: '睡不着的小刺猬', start: [['我数到三千只羊了。', '>有用吗？', '羊也睡不着。'], ['你身上好亮呀……我可以靠近一点吗？', '>好。', '（它打了一个很小很小的哈欠。）']], beast: [['（它缩成一个小球，睡着了。）', '（怀里抱着一盏很小的灯。）']], rest: '三千零一，三千零二……' }
};
function folkTalk(id) {
  const f = FOLK[id], k = save.beast ? 'beast' : 'start', L = f[k], m = save.folk || {}, n = m[id + k] || 0; save.folk = { ...m, [id + k]: n + 1 }; store();
  chat(f.who, ...(n < L.length ? L[n] : id === 'cub' && k === 'beast' ? L[0] : [f.rest]));
}
USE.push({ id: 'smith', x: HX + 4090, y: 900, t: '对话', act: () => folkTalk('smith') }, { id: 'cub', x: HX + 2960, y: 900, t: '对话', act: () => folkTalk('cub') });
// 裂开的地面：以后学会从空中往下冲（save.slam）才砸得开，底下通往兽族旧战场。save.rift 为真时地面就不见了
const RIFT = [HX + 300, 1500, 220, 44], riftShut = () => !save.rift;
function riftSlash(b) { // 现在只能往下劈，劈不开
  if (!riftShut() || p.aim !== 'down' || p.hit.has(RIFT) || !hitR(b, R(RIFT))) return; p.hit.add(RIFT); riftT = T; impact(p.x + 17, RIFT[1] + 4, 'block'); puff(p.x + 17, RIFT[1], 8, '#c9a08c', 160, .5); say('裂缝里掉下几粒碎石。这一下还不够重');
}
let riftT = -9;
USE.push({ id: 'rift', x: HX + 410, y: 1500, r: 100, t: '查看', off: () => !riftShut(), act: () => chat('裂开的地面', '石板薄得像一层壳。暗红色的光，从裂缝里透上来。', '（你跺了两脚。它晃了晃，没有碎。）', '>底下……有东西。', '要是能从高处重重地冲下去，也许就砸得开。') },
  { id: 'hst', x: HX + 720, y: 1500, t: '查看', act: () => chat('旧石碑', '这下面，是兽族旧战场。', '“仗打完以后，陛下让人把路封了。”', '“不是怕谁上来。是想让他们好好睡。”') });
function havenStep() {
  if (p.x > HX + HEND + 10) { goTo(WX + 90, 900, null, 1); return; } // 走到尽头就是九天荒原
  if (!lampOn('home') && Math.abs(p.x + 17 - BENCH.home[0]) < 130 && p.y < 1000) homeLight();
  for (const r of HROOMS) { save.rooms = save.rooms || []; if (!save.rooms.includes(r.k) && inRoom(r, p.x + 17 - HX, p.y + 30)) save.rooms.push(r.k); }
}
// 地图上的房间，规则和荒原的 ROOMS 一样
const HROOMS = [{ k: 'h-wake', r: [[0, 700, 1000, 900]] }, { k: 'h-step', r: [[1000, 500, 1430, 820]] }, { k: 'h-dawn', r: [[1430, 620, 2500, 850]] }, { k: 'h-low', r: [[0, 1140, 2620, 1500], [1430, 850, 1620, 1140], [2330, 850, 2500, 1140]] }, { k: 'h-camp', r: [[2500, 560, 4700, 900]] }];
function havenMap() {
  save.rooms = save.rooms || []; const X = (x) => 290 + (x - HX) * .158, Y = (y) => 410 + (y - 800) * .27, has = (k) => save.rooms.includes(k), px = p.x + 17 - HX, low = p.y + 30 > 1000, cur = low ? HROOMS.find((r) => r.k === 'h-low') : HROOMS.find((r) => r.k !== 'h-low' && r.r.some((a) => px >= a[0] && px < a[2])) || HROOMS[px < 0 ? 0 : HROOMS.length - 1], on = (peeking ? areaHere() : mapSel) === 'home';
  const legend = [...LEG.filter((l) => l[0] !== 'boss'), ['exit', '区域出口'], ...(save.rooms.includes('h-low') && riftShut() ? [['door', '还打不开的地面']] : [])]; if (save.lost && save.lost.x > 39000) legend.push(['shard', '散落的光屑']);
  mapFrame(on ? '旅者营地' : '苏醒之地', on ? '走累的人都在这里歇脚。灯灭以后，大家守着一盏不亮的灯，等天亮。' : '荒原边上一块没有名字的小地方。你在这里醒来，不记得自己是谁。', legend, () => {
    mapRooms(HROOMS.map((r) => ({ r: r.r.map((a) => [a[0] + HX, a[1], a[2] + HX, a[3]]), seen: has(r.k), now: mapHere() && r === cur })), X, Y, HSOLID); const at = (k, id, x, y, s = .72) => has(k) && mapIcon(id, X(x + HX), Y(y), s);
    at('h-low', 'door', 410, 1400, .6); at('h-camp', 'rest', 3230, 730); if (has('h-camp')) mapWay(X(HX + 4700) + 20, Y(740), 0, '九天荒原', X(HX + 4700) + 34, Y(900) + 32, 'right'); for (const [k, n, x, y] of [['h-wake', '苏醒之地', 480, 600], ['h-camp', '旅者营地', 3600, 460], ['h-low', '地底旧道', 1300, 1600]]) text(has(k) ? n : '？', X(x + HX), Y(y), 22, has(k) ? MAPC.cream : '#8d83a0'); mapShard(X, Y); if (mapHere()) mapHero(X(p.x + 17), Y(p.y + 10), .55);
  });
}
