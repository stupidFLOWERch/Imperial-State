// ---------- 每一步 ----------
const LINES = [['咕叽……小家伙，你头上的火苗又歪啦。', '灯灭了以后，大家都忘了要怎么睡觉。', '往东走，穿过花园就是皇城。那只狗脾气很大，可它不是坏孩子。'], ['它终于睡着了？那就好。', '你跑起来像一道光，拦都拦不住。', '苔原最西边有一道裂口，以前跳不过去。现在，你可以去看看了。']];
// 路过时听见的自言自语：不停下、不用按键，走远了就听不到
const MUTTER = [{ x: 10860, y: 900, l: (n) => save.beast ? ['连那头老兽都睡着了呀。', '走吧，军营就在前面。', '灯会认得路的。'] : [['灯……认得你？'], ['唔……我没看错呀。'], ['亮堂堂的，真好。']][Math.min(n, 2)] },
  { x: 520, y: 900, l: () => save.dash ? ['它总算睡着了……那就好。'] : ['咕叽……今晚的月亮，怎么还不来。'] }];
let mutter = null;
function mutterStep(dt) {
  for (const m of MUTTER) { const d = Math.abs(p.x + 17 - m.x); if (d > 520) m.near = false; else if (d < 210 && !m.near && !mutter && Math.abs(p.y + 60 - m.y) < 170) { m.near = true; mutter = { m, l: m.l(m.n || 0), i: 0, t: 0 }; m.n = (m.n || 0) + 1; } }
  if (!mutter) return; const s = tr(mutter.l[mutter.i]), v = 13 * PACE(), n = Math.floor(mutter.t * v), d = Math.abs(p.x + 17 - mutter.m.x); mutter.t += dt; if (Math.floor(mutter.t * v) > n && n < s.length && n % (opt.lang === 'en' ? 4 : 2) === 0 && !'……，。？'.includes(s[n])) sfx(rnd(190, 250), 170, .06, 'triangle', .05 * clamp(1.3 - d / 800, .1, 1));
  if (mutter.t > s.length / v + 1.2 + s.length / v * .5) { mutter.i++; mutter.t = 0; } if (d > 950 || mutter.i >= mutter.l.length) mutter = null;
}
function drawMutter() {
  if (!mutter) return; const { m, l, i, t } = mutter, s = tr(l[i]), v = 13 * PACE(), end = s.length / v + 1.2 + s.length / v * .5; g.font = '600 25px ' + KAI; const w = g.measureText(s).width, x = clamp(m.x - w / 2, cam.x + 24, cam.x + W - w - 24), y = m.y - 122 - Math.min(t, 3) * 3 - (m.lift = lerp(m.lift || 0, near && near.x === m.x ? 46 : 0, .15));
  g.globalAlpha = clamp((end - t) * 3, 0, 1); g.textAlign = 'left'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = 'rgba(12,17,22,.85)'; const c = s.slice(0, Math.ceil(t * v)); g.strokeText(c, x, y); text(c, x, y, 25, '#ffe2b0', 'left'); g.globalAlpha = 1;
}
