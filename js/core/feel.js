// ---------- 打击感：想调手感就改这里（顿帧单位是秒） ----------
const FEEL = { hit: .075, boss: .085, kill: .13, last: .32, block: .06, kick: 11, killKick: 18, knock: 520, spark: 1, heal: 1 }; // spark：火花大小；heal：回血震动强度
let fx = [], zoom = 1, slow = 0, kx = 0, ky = 0, after = 0;
const AIM = () => p.aim === 'up' ? -Math.PI / 2 : p.aim === 'down' ? Math.PI / 2 : p.dir > 0 ? 0 : Math.PI;
function impact(x, y, kind) {
  const a = AIM(), big = kind === 'kill' || kind === 'last', blk = kind === 'block', c = blk ? '#ffe9a0' : '#fff';
  stop = Math.max(stop, FEEL[kind]); fx.push({ x, y, a: a + rnd(-.5, .5), t: 0, l: big ? .16 : .11, s: (big ? 1.5 : blk ? .7 : 1) * FEEL.spark, c });
  if (!calm.matches) { const k = (big ? FEEL.killKick : FEEL.kick) * opt.shake / 100; kx = Math.cos(a) * k; ky = Math.sin(a) * k; } jolt(big ? 13 : 6);
  for (let i = 0; i < (big ? 10 : 5); i++) { const q = a + rnd(-.6, .6), v = rnd(180, big ? 560 : 400); bits.push({ x, y, vx: Math.cos(q) * v, vy: Math.sin(q) * v, r: rnd(1.2, 2.4), t: rnd(.1, .24), l: .24, c: i % 3 ? c : '#ffd98a', line: true }); }
  if (blk) { sfx(420, 300, .13, 'triangle', .12); thud(210, .1, .16, 1100); } else if (big) thud(135, .3, .4, 620); else thud(165, .17, .34, 800);
}

