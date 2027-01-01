function interact() {
  const c = p.x + 17; near = null; if (!p.ground || doors) return;
  for (const u of USE) if (!(u.off && u.off()) && Math.abs(c - u.x) < (u.r || (BENCH[u.id] ? 88 : 62)) && Math.abs(p.y + 60 - u.y) < 20) near = u;
  if (!near || !P.use) return; const id = near.id; p.vx = 0;
  if (near.act) near.act();
  else if (['elder', 'beast', 'nest', 'back', 'st1', 'st2', 'st3'].includes(id)) wildUse(id);
  else if (near.fire) { if (!p.ign) ignite(id, near.x, near.y, near.fire); }
  else if (BENCH[id]) { if (p.rest || p.ign) return; if (!lampOn(id)) { ignite(id, near.x, near.y); return; } p.sit = { x: near.x, y: near.y, t: 0, on: !!p.sit && p.sit.on }; save.bench = id; store(); refill(); p.rest = { x: near.x, y: near.y, t: MEND.fly + .06, n: 0 }; say('进度已保存'); sfx(300, 420, .4, 'sine', .07); }
  else if (id === 'granny') { mutter = null; talk = { who: '蘑菇猫婆婆', l: LINES[save.dash ? 1 : 0], i: 0, wait: 0 }; mode = 'talk'; }
  else if (id === 'door') { talk = { who: '皇宫大门', l: ['门上全是抓痕，有新的，也有很旧的。', '里面没有灯，也没有声音。', '>熊皇……你在里面吗？'], i: 0, wait: 0 }; mode = 'talk'; }
  else { talk = { who: '？？？', l: ['……别再往前了，小灯芯。', '你真的想知道，灯是谁熄灭的吗？'], i: 0, wait: 0, end: true }; mode = 'talk'; }
}
// 对话一个字一个字出现；字还没出完时按键，先把这一句补全
const lineOf = (k) => { const q = k.l[k.i], me = q[0] === '>'; return { me, s: tr(me ? q.slice(1) : q) }; };
function typeStep(dt) {
  const { me, s } = lineOf(talk), n0 = Math.floor(talk.n = talk.n || 0); if (n0 >= s.length) return; const c = s[n0 - 1] || '';
  talk.n += dt * opt.speed * (c && '。？！.?!'.includes(c) ? 4 : c && '，…,'.includes(c) ? 7 : 21 * PACE()); const n = Math.floor(talk.n);
  if (n > n0 && n % (opt.lang === 'en' ? 4 : 2) === 1 && !'，。？！…（） .,?!'.includes(s[n - 1])) sfx((me ? 520 : 210) * rnd(.93, 1.08), me ? 560 : 180, .05, me ? 'sine' : 'triangle', me ? .035 : .05);
}
// 攻击提示：每个存档只出现一次，在第一次遇到看得见的怪物时，显示在它头上。挥了刀（至少显示 1.2 秒）、怪物倒下、走远或过了 8 秒就消失
let atkTip = null;
const sees = (e) => { const x = p.x + 17, y = p.y + 20, X = e.x + e.w / 2, Y = e.y + e.h / 2, L = solids(); for (let i = 1; i < 16; i++) { const q = { x: lerp(x, X, i / 16), y: lerp(y, Y, i / 16), w: 1, h: 1 }; if (L.some((s) => hitR(q, R(s)))) return false; } return true; }; // 中间没有墙或地面挡着
function atkTipStep(dt) {
  if (!atkTip) { if (save.tipAtk || p.faint || save.beast) return; const e = foes.find((e) => e.k !== 'jar' && e.hp > 0 && Math.abs(e.x + e.w / 2 - p.x - 17) < 430 && Math.abs(e.y + e.h - p.y - 60) < 300 && sees(e)); if (!e) return; save.tipAtk = true; store(); atkTip = { e, t: 0, a: 0, hit: false }; }
  const q = atkTip; q.t += dt; if (p.atk > 0) q.hit = true; const on = q.t < 8 && q.e.hp > 0 && !(q.hit && q.t > 1.2) && Math.abs(q.e.x - p.x) < 760; q.a = clamp(q.a + (on ? dt : -dt) / .25, 0, 1); if (!on && !q.a) atkTip = null;
}
// 固定地点、但只出现一次的提示。名单由各张地图加进 ONCE
const ONCE = []; let onceTip = null;
function onceStep(dt) {
  const far = (o) => Math.hypot(p.x + 17 - o.x, (p.y - o.y) * .8);
  if (!onceTip) { if (p.faint || save.lit) return; const o = ONCE.find((o) => !save[o.k] && far(o) < o.near); if (!o) return; save[o.k] = true; store(); onceTip = { o, t: 0, a: 0, did: false }; }
  const q = onceTip; q.t += dt; if (q.o.did()) q.did = true; const on = q.t < 12 && !(q.did && q.t > q.o.min) && far(q.o) < 640; q.a = clamp(q.a + (on ? dt : -dt) / .25, 0, 1); if (!on && !q.a) onceTip = null;
}
function drawOnce() { if (onceTip) tipBox(onceTip.o.x, onceTip.o.y - onceTip.a * 8, onceTip.o.s, onceTip.a); }
function drawAtkTip() { if (!atkTip) return; const { e, a } = atkTip; tipBox(clamp(e.x + e.w / 2, cam.x + 90, cam.x + W - 90), e.y - 46 - a * 8, '{atk} 攻击', a); }
