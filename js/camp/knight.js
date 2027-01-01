// ---------- 天命圣骑·气死狗：三个阶段 ----------
const KY = 380, set = (s, t) => { boss.s = s; boss.t = t; }, face = () => { boss.dir = p.x + 17 < boss.x + 48 ? -1 : 1; }; // KY：场地的地面高度
const KTALK = { // 气死狗说的话：first 第一次见面；again 输了再来，只在头上冒一句，不打断；ph 进入第二、第三阶段
  first: ['站住。再往前，就是皇城的门。', '守在这里，是我的使命。', '>我要见熊皇。', '陛下不见任何人。', '>我想问他，灯为什么灭了，大家为什么变成这样。', '（它沉默了很久。）', '……没有陛下的命令，我不会让任何人过去。', '（它握紧了枪。那只爪子，好像很久没有松开过了。）'],
  again: ['又是你。回去吧。', '这扇门，我会守到最后。', '你为什么……还不放弃？'], ph: { 2: '我答应过的。一步都不退。', 3: '谁都……不许过去！' }
};
const meet = (k) => { const n = (save.met || {})[k] || 0; save.met = { ...save.met, [k]: n + 1 }; store(); return !n; }; // 第一次见到这个 boss 时返回 true
const kSay = (s) => { mutter = { m: { get x() { return boss.x + 48; }, y: KY - 62 }, l: [s], i: 0, t: 0 }; }; // 头上冒一句话，边打边说
function choose() { // 第一阶段：连刺、举盾反击、圣辉冲刺、从天而降。第二阶段加一路往前的地刺，冲刺变两段。第三阶段加怒吼震波，冲刺变三段
  face(); const b = boss, d = Math.abs(p.x - b.x - 30), q = 1 - (b.ph - 1) * .12, L = ['aim', d < 230 ? 'poke1' : 'guard', 'crouch', ...(b.ph > 1 ? ['raise'] : []), ...(b.ph > 2 ? ['inhale'] : [])].filter((s) => s !== b.last), s = L[Math.floor(Math.random() * L.length)]; b.last = s;
  b.chain = s === 'aim' ? b.ph - 1 : s === 'poke1' && b.ph > 1 ? 1 : 0; set(s, { aim: .7, poke1: .45, guard: 1.6, raise: .75, crouch: .45, inhale: .8 }[s] * (s === 'guard' ? 1 : q));
}
function bossStep(dt) {
  const b = boss, q = 1 - (b.ph - 1) * .13; b.fl = Math.max(0, b.fl - dt); b.rec *= Math.exp(-14 * dt); if (b.s === 'sleep') return;
  if (b.s === 'wait') { if (p.x > AL + 170 && p.x < AR - 80 && p.y < KY && p.ground) { doors = 1; shoo(AL, AR); set('intro', 2.4); p.vx = 0; face(); if (!meet('knight')) kSay(KTALK.again[((save.met.knight - 2) % KTALK.again.length)]); else talk = { who: '气死狗', l: KTALK.first, i: 0, wait: .4 }, mode = 'talk'; } return; }
  if (b.s === 'intro' && !b.hi) { b.hi = true; banner = { n: '气死狗', s: '天命圣骑 · 忠义不渝', t: 3 }; sfx(110, 60, .7, 'sawtooth', .12); sfx(220, 440, .9, 'triangle', .08); jolt(10); } // 话说完才亮出名字
  b.t -= dt; const go = b.t <= 0, mid = b.x + 48; b.vx = 0;
  if (['intro', 'rest', 'turn', 'stuck'].includes(b.s)) { if (go) choose(); }
  else if (b.s === 'guard') { b.vx = b.dir * 100; if (go || Math.abs(p.x - b.x - 30) < 125) { if (Math.sign(p.x + 17 - mid) !== b.dir) set('rest', .35); else set('poke1', .34 * q); } }
  else if (b.s === 'poke1') { if (go) { set('poke2', .2); sfx(700, 200, .12, 'sawtooth', .08); } }
  else if (b.s === 'poke2') { b.vx = b.dir * 170; if (hitR(p, { x: b.dir > 0 ? b.x + 60 : b.x - 134, y: b.y + 44, w: 170, h: 34 })) hurt(mid); if (go) { if (b.chain-- > 0) { face(); set('poke1', .26); } else set('rest', .6 * q); } }
  else if (b.s === 'aim') { if (b.t > .2) face(); if (go) { const to = clamp(p.x + 17 + b.dir * 170, AL + 50, AR - 50) - 48; b.dt = Math.max(.12, Math.abs(to - b.x) / 1450); b.dir = Math.sign(to - b.x) || b.dir; set('dash', b.dt); sfx(260, 900, .22, 'triangle', .12); crack(1500, .2, .1); } } // 圣辉冲刺：和小精灵的冲刺一样是一道光，会冲过你身后一点再停
  else if (b.s === 'dash') { b.vx = b.dir * 1450; bits.push({ x: mid, y: b.y + rnd(20, 100), vx: 0, vy: rnd(-20, 20), r: rnd(2, 5), t: .4, l: .4, c: '#ffe08a' }); if (go) { b.vx = 0; if (b.chain-- > 0) { face(); set('aim', .36); } else set('rest', .85 * q); } }
  else if (b.s === 'crouch') { if (go) { set('rise', .3); sfx(200, 700, .3, 'triangle', .1); puff(mid, KY - 4, 14, '#e8d6a4', 240); } }
  else if (b.s === 'rise') { if (go) set('hover', .75 * q); }
  else if (b.s === 'hover') { b.vx = b.t > .22 ? clamp((p.x - b.x - 31) * 6, -520, 520) : 0; if (go) { set('dive', 2); sfx(900, 200, .25, 'sawtooth', .09); } } // 停在你头上，最后 0.22 秒不再跟
  else if (b.s === 'raise') { if (go) { jolt(12); sfx(500, 160, .3, 'triangle', .12); sfx(90, 40, .3, 'square', .1); for (const d of b.ph > 2 ? [b.dir, -b.dir] : [b.dir]) for (let i = 0; i < 12; i++) { const x = mid + d * (95 + i * 88); if (x > AL + 20 && x < AR - 20) quakes.push({ x, y: KY, t: .25 - i * .11, gold: true }); } set('rest', 1.35 * q); } } // 地刺从它脚边一路往前长：跳过去，或绕到它背后
  else if (b.s === 'inhale') { if (go) { set('roar', 1.15); b.n = 0; } }
  else if (b.s === 'roar') { if (b.n < 2 && b.t < 1.1 - b.n * .75) { b.n++; jolt(16); sfx(280, 70, .7, 'sawtooth', .14); crack(900, .4, .2); fx.push({ ring: true, x: mid, y: KY - 60, t: 0, l: .5 }); for (const d of [-1, 1]) waves.push({ x: mid + d * 40 - 20, y: KY - 50, w: 40, h: 50, d }); } if (go) set('rest', .8); }
  if (b.s === 'rise') b.vy = -1150; else if (b.s === 'hover') b.vy = 0; else if (b.s === 'dive') b.vy = 1700; else b.vy += 2280 * dt; const m = move(b, b.vx * dt, b.vy * dt);
  if (b.s === 'dash' && m.wall) b.t = Math.min(b.t, .01);
  if (b.s === 'dive' && m.g) { jolt(18); sfx(90, 30, .4, 'square', .15); puff(b.x + 48, KY - 4, 22, '#e8d6a4', 340); fx.push({ ring: true, x: b.x + 48, y: KY - 4, t: 0, l: .45 }); if (b.ph > 2) for (const d of [-1, 1]) waves.push({ x: b.x + 48 + d * 40 - 20, y: KY - 50, w: 40, h: 50, d }); set('stuck', 1.45 - b.ph * .12); } // 枪插进地里拔不出来：最好的输出机会
  if (!['stuck', 'intro', 'turn'].includes(b.s) && hitR(p, { x: b.x + 16, y: b.y + 16, w: 64, h: 90 })) hurt(b.x + 48);
}
function knightHit(b, pogo) {
  const e = boss; if (['sleep', 'wait', 'intro', 'turn'].includes(e.s) || p.hit.has(e) || !hitR(b, e)) return; p.hit.add(e);
  if (e.s === 'guard' && Math.sign(p.x + 17 - (e.x + 48)) === e.dir && p.aim === 'side') { p.vx = -p.dir * 430; p.lock = .14; impact(e.x + 48 + e.dir * 56, p.y + 25, 'block'); e.chain = 0; set('poke1', .3); if (!e.tip) { e.tip = true; say('盾牌挡住了！绕到背后，或从头上下劈'); } return; }
  pogo(); e.hp--; e.fl = .12; e.rec = p.aim === 'side' ? p.dir * 12 : 0; gain(); impact(clamp(b.x + b.w / 2, e.x + 10, e.x + 86), clamp(b.y + b.h / 2, e.y + 5, e.y + 95), e.hp <= 0 ? 'last' : 'boss');
  if (e.hp <= 0) beat(); else if (e.ph < (e.hp <= 8 ? 3 : e.hp <= 17 ? 2 : 1)) { e.ph++; set('turn', 1.1); kSay(KTALK.ph[e.ph]); e.vx = 0; waves = []; sfx(140, 320, .8, 'sawtooth', .1); sfx(330, 660, .8, 'triangle', .08); jolt(14); puff(e.x + 48, KY - 60, 24, '#ffe08a', 300, .9); }
}
function beat() {
  mutter = null; boss.hp = 0; set('sleep', 0); boss.vx = boss.vy = 0; boss.y = KY - 110; doors = 0; waves = []; quakes = []; slow = 1; after = .9; p.inv = 3; jolt(20); save.boss = true; store();
  puff(boss.x + 48, KY - 60, 50, '#ffe08a', 420, 1.3); drop(boss.x + 40, KY - 100, 14); sfx(330, 990, .9);
  talk = { who: '气死狗', l: ['（枪从它的爪子里滑了下来。）', '……我输了。', '你身上的光……我认得。和从前的灯，是一样的。', '这根羽毛，是我从荒原的祭台上带回来的。怕它弄丢，一直替你收着。', '>替我？', '嗯。现在还给你。', '去吧，去问陛下，灯为什么灭了。', '要是见到他，替我说一声，门我一直守着，没有离开过。', '我可以……睡一会儿吗？', '（它慢慢趴了下来。通往光明皇城的路，没有人拦着了。）'], i: 0, wait: .3 };
}
