// ---------- 状态 ----------
const SAVE = 'forest-sprite-2';
const fresh = () => ({ bench: 'wake', dash: false, dj: false, boss: false, beast: false, lit: false, coins: 0, lost: null, crack: false, fa: false, fb: false, bulb: false, rift: false, mv: 2, hv: 1, rs: 1, seen: [false, false, false, false, false], cells: [], got: [], lamps: [], sec: 0 }); // sec：玩了多少秒
let save = fresh();
// 三个存档位：第一个沿用原来的键名，所以旧存档自动变成“存档 1”
const SLOTS = [1, 2, 3], slotKey = (n) => n > 1 ? SAVE + '-slot' + n : SAVE; let slot = 1; // slot：现在玩的是哪一个
const store = () => { try { localStorage.setItem(slotKey(slot), JSON.stringify(save)); } catch (e) {} };
function readSlot(n) { // 读一个存档，顺便把旧格式补齐；空的就返回 null
  let o = null; try { o = JSON.parse(localStorage.getItem(slotKey(n))); } catch (e) {} if (!o || typeof o !== 'object') return null;
  const s = { ...fresh(), ...o, mv: 2, hv: 1, rs: 1 }; s.bench = { dawn: 'wake', lamp1: 'home' }[o.bench] || o.bench; if (!BENCH[s.bench]) s.bench = 'wake'; // 拿掉的灯：dawn 换成 wake，荒原入口的 lamp1 换成营地的 home
  if (!o.lamps) s.lamps = s.bench === 'wake' ? [] : [s.bench]; // 旧存档：上次休息的那盏灯算点亮过
  if (!o.rs) s.bench = 'wake'; // 只做一次：加了苏醒之地以后，旧存档的重生点搬回最开始的地方，进度不变
  if (!o.mv && o.lost && o.lost.x > WX + 6700) s.lost = { ...o.lost, x: o.lost.x + 4200 }; return s;
}
const freeSlot = () => SLOTS.find((n) => !readSlot(n)), lastSlot = () => readSlot(opt.slot) ? opt.slot : SLOTS.find(readSlot); // 第一个空位；上次玩的存档
const useSlot = (n) => { slot = n; if (SLOTS.includes(n)) { opt.slot = n; saveOpt(); } }; // 测试存档（main.js 的 TEST）不记成上次玩的存档
const wipeSlot = (n) => { try { localStorage.removeItem(slotKey(n)); } catch (e) {} };
let mode = 'menu', T = 0, stop = 0, shake = 0, foes = [], bits = [], coins = [], waves = [], boss = null, orb = null, doors = 0;
let banner = null, talk = null, note = null, fade = 0, deadT = 0, zone = -1, near = null, end = false;
const p = {}, cam = { x: 0, y: 380 };
function spawn() {
  const [x, y] = BENCH[save.bench];
  Object.assign(p, { x: x - 17, y: y - 60, w: 34, h: 60, vx: 0, vy: 0, dir: 1, hp: HPM(), en: p.en || 0, ground: true, coy: 0, buf: 0, atk: 0, cd: 0, aim: 'side', hit: new Set(), inv: 0, lock: 0, dash: 0, dcd: 0, air: true, heal: 0, safe: [x - 17, y - 60], spot: [x - 17, y - 60], sq: 0, walk: 0, faint: save.bench === 'wake' && !save.lit, out: 0, wake: 0, woke: -9 });
  motes = []; prints = []; p.rest = p.sit = p.ign = null; p.sy = p.sp = p.sh = p.sz = p.dz = p.rk = p.rg = p.rl = 0; p.fin = p.hl = -9; p.stun = 0; p.down = -1; mutter = atkTip = onceTip = wing = learn = null; for (const m of MUTTER) { m.near = false; m.n = 0; }
  populate(); cam.x = p.x - W / 2; cam.y = clamp(p.y - 440, wild() ? -1000 : -160, wild() ? 1740 : 345); dark = gloom(); trail = []; doors = 0; stop = slow = after = 0; fx = [];
}
let back = []; // 休息后要回来、但还在画面里的小怪：等玩家看不到那里才出现
function refill() { // 休息：活着的小怪留在原地、只补血；被打倒的重新放回，但不在玩家眼前冒出来
  const live = foes, L = roster(); foes = live; for (const f of L) { if (f.k === 'jar') continue; const o = live.find((e) => e.n === f.n); if (o) o.hp = f.hp; else if (!back.some((e) => e.n === f.n)) back.push(f); }
}
function backStep() { if (back.length) back = back.filter((f) => { const m = 150, far = f.x + f.w < cam.x - m || f.x > cam.x + W + m || f.y + f.h < cam.y - m || f.y > cam.y + H + m; if (far) foes.push(f); return !far; }); }
function roster() { // 所有小怪的初始名单；n 是固定编号，用来认出是哪一只
  const c = (x, a, b, y) => ({ k: 'crawl', x, y: y - 46, w: 54, h: 46, vx: 0, dir: -1, hp: 3, a, b, s: 'walk', t: 0, fl: 0, kb: 0 });
  const f = (x, y) => ({ k: 'fly', x, y, hx: x, hy: y, w: 42, h: 36, vx: 0, vy: 0, dir: -1, hp: 2, s: 'idle', t: rnd(0, 6), fl: 0, kb: 0 });
  foes = [c(1250, 1010, 1480, 900), c(1800, 1560, 1985, 900), f(2420, 610), c(2860, 2710, 2970, 860), f(3080, 560), c(3850, 3710, 4100, 900), c(4300, 4110, 4480, 900), f(4180, 470)];
  wildFoes(); campFoes(); havenFoes(); foes.forEach((e, i) => { e.n = i; }); return foes;
}
function populate() {
  roster(); back = []; waves = []; coins = []; wildSpawn(); campSpawn();
}
const hitR = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const R = (a) => ({ x: a[0], y: a[1], w: a[2], h: a[3] });
const solids = () => wild() ? WSOLID.concat(camp() ? csolids() : [], wsolids(), doors === 2 ? [[AL2 - 40, -120, 40, 420], [AR2, -120, 40, 420]] : doors ? [[AL - 40, -200, 40, 580], [AR, -200, 40, 580]] : []) : SOLID;
function move(o, dx, dy) {
  let g0 = false, wall = false; const L = solids();
  o.x += dx; for (const s of L) if (hitR(o, R(s))) { o.x = dx > 0 ? s[0] - o.w : s[0] + s[2]; wall = true; }
  o.y += dy; for (const s of L) if (hitR(o, R(s))) { if (dy > 0) { o.y = s[1] - o.h; g0 = true; } else o.y = s[1] + s[3]; o.vy = 0; }
  return { g: g0, wall };
}
function puff(x, y, n, c, sp = 220, life = .5) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(.3, 1) * sp; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(2, 6), t: life * rnd(.6, 1.2), l: life, c }); } }
const say = (s, d = 3) => { note = { s, t: d }; };
const jolt = (v) => { if (!calm.matches) shake = Math.max(shake, v * opt.shake / 100); };

