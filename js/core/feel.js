// ---------- 打击感：想调手感就改这里（顿帧单位是秒） ----------
const FEEL = { hit: .075, boss: .085, kill: .13, last: .32, block: .06, kick: 11, killKick: 18, knock: 520, spark: 1, fire: 1, heal: 1 }; // spark：火花大小；fire：打中敌人时火光粒子的多少，0 是关掉；heal：回血震动强度
let fx = [], zoom = 1, slow = 0, kx = 0, ky = 0, after = 0;
const AIM = () => p.aim === 'up' ? -Math.PI / 2 : p.aim === 'down' ? Math.PI / 2 : p.dir > 0 ? 0 : Math.PI;
const EMBER = ['#fff6d0', '#ffd45e', '#ff9a2e', '#e8501c']; // 火光从亮到暗的颜色
function embers(x, y, a, big) { // 打中敌人：先闪一团火光，再顺着出手的方向迸出火星，有的往下掉，有的往上飘
  const n = Math.round((big ? 34 : 18) * FEEL.fire * (calm.matches ? .5 : 1)); if (!n) return; bits.push({ x, y, vx: 0, vy: 0, r: big ? 92 : 62, t: .2, l: .2, flash: true });
  for (let i = 0; i < n; i++) { const up = i % 3 === 0, q = a + rnd(-1, 1) * (up ? 1.5 : .75), v = rnd(120, big ? 760 : 560) * (up ? .5 : 1), l = up ? rnd(.45, .85) : rnd(.22, .5); bits.push({ x: x + Math.cos(q) * rnd(0, 16), y: y + Math.sin(q) * rnd(0, 16), vx: Math.cos(q) * v, vy: Math.sin(q) * v - 60, ay: up ? -170 : 620, r: rnd(1.6, big ? 4.2 : 3.4), t: l, l, fire: true }); }
}
function impact(x, y, kind) {
  const a = AIM(), big = kind === 'kill' || kind === 'last', blk = kind === 'block', c = blk ? '#ffe9a0' : '#fff';
  stop = Math.max(stop, FEEL[kind]); fx.push({ x, y, a: a + rnd(-.5, .5), t: 0, l: big ? .16 : .11, s: (big ? 1.5 : blk ? .7 : 1) * FEEL.spark, c });
  if (!calm.matches) { const k = (big ? FEEL.killKick : FEEL.kick) * opt.shake / 100; kx = Math.cos(a) * k; ky = Math.sin(a) * k; } jolt(big ? 13 : 6); if (!blk) embers(x, y, a, big);
  for (let i = 0; i < (big ? 10 : 5); i++) { const q = a + rnd(-.6, .6), v = rnd(180, big ? 560 : 400); bits.push({ x, y, vx: Math.cos(q) * v, vy: Math.sin(q) * v, r: rnd(1.2, 2.4), t: rnd(.1, .24), l: .24, c: i % 3 ? c : '#ffd98a', line: true }); }
  if (blk) { sfx(420, 300, .13, 'triangle', .12); thud(210, .1, .16, 1100); } else if (big) thud(135, .3, .4, 620); else thud(165, .17, .34, 800);
}

