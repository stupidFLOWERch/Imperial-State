function interact() {
  const c = p.x + 17; near = null; if (!p.ground || doors) return;
  for (const u of USE) if (!(u.off && u.off()) && Math.abs(c - u.x) < (u.r || (BENCH[u.id] ? 88 : 62)) && Math.abs(p.y + 60 - u.y) < 20) near = u;
  if (!near || !P.use) return; const id = near.id; p.vx = 0;
  if (near.act) near.act();
  else if (['elder', 'beast', 'nest', 'back', 'st1', 'st2', 'st3'].includes(id)) wildUse(id);
  else if (near.fire) { if (!p.ign) ignite(id, near.x, near.y, near.fire); }
  else if (BENCH[id]) { if (p.rest || p.ign) return; if (!lampOn(id)) { ignite(id, near.x, near.y); return; } p.sit = { x: near.x, y: near.y, t: 0, on: !!p.sit && p.sit.on }; save.bench = id; store(); refill(); p.rest = { x: near.x, y: near.y, t: MEND.fly + .06, n: 0 }; say('进度已保存'); sfx(300, 420, .4, 'sine', .07); }
  else if (id === 'granny') { mutter = null; talk = { who: '蘑菇猫婆婆', l: LINES[save.dash ? 1 : 0], i: 0, wait: 0 }; mode = 'talk'; }
  else if (id === 'door') { talk = { who: '皇宫大门', l: ['门上全是抓痕，有新的，也有很旧的。', '里面没有灯，也没有声音。'], i: 0, wait: 0 }; mode = 'talk'; }
  else { talk = { who: '？？？', l: ['……别再往前了，小灯芯。', '你真的想知道，灯是谁熄灭的吗？'], i: 0, wait: 0, end: true }; mode = 'talk'; }
}
// 对话一个字一个字出现；字还没出完时按键，先把这一句补全
const lineOf = (k) => { const q = k.l[k.i], me = q[0] === '>'; return { me, s: tr(me ? q.slice(1) : q) }; };
function typeStep(dt) {
  const { me, s } = lineOf(talk), n0 = Math.floor(talk.n = talk.n || 0); if (n0 >= s.length) return; const c = s[n0 - 1] || '';
  talk.n += dt * opt.speed * (c && '。？！.?!'.includes(c) ? 4 : c && '，…,'.includes(c) ? 7 : 21 * PACE()); const n = Math.floor(talk.n);
  if (n > n0 && n % (opt.lang === 'en' ? 4 : 2) === 1 && !'，。？！…（） .,?!'.includes(s[n - 1])) sfx((me ? 520 : 210) * rnd(.93, 1.08), me ? 560 : 180, .05, me ? 'sine' : 'triangle', me ? .035 : .05);
}
