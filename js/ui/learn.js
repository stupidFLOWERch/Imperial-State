// ---------- 学会新能力 ----------
// 拿到能力时的小教学：左边是拿到的东西，右边一张图教怎么按。画面是静止的。全部用游戏自己的画法，没有边框和花纹
const DEMO = { v: 930, v2: 800, g: 2400, run: 235, up: .45, pose: .63, ledge: 250, wait: .7 }; // 前三个数字和 hero.js 里真正的跳跃一样，所以画出来的路线是真的；up 起跳后多久按第二次，pose 主角停在哪一刻，ledge 台子多高（单跳只有 180，上不去）；wait 秒以后才能关，免得误按
const BROWN = '#3a2416';
let learn = null; // { t }；有值时游戏停住，step() 会切到 learn 模式
addEventListener('keydown', (e) => { if (mode === 'learn' && e.code === 'Enter' && !e.repeat) { e.preventDefault(); P.use = true; } });
function learnStep(dt) {
  learn.t += dt; if (learn.t < DEMO.wait || !(P.use || P.jump || P.atk || P.pause)) return;
  learn = null; mode = 'play'; p.bloom = .5; p.buf = p.ab = 0; say('荒原里够不着的地方，现在上得去了', 6); sfx(523, 784, .25, 'sine', .08); clear();
}
const QUILL = 'M-104 143.3Q-104.3 135.7 -101.3 128.7Q-98.3 121.7 -93.3 110.3Q-88.3 99 -87 90Q-93 84.3 -102.3 81.7Q-94.3 75 -89.7 73.3Q-99 66.7 -109 59Q-93 58.3 -89 55Q-95 42.3 -94.2 33.7Q-93.3 25 -84 9.3Q-85 28.3 -79 40Q-78.3 28.3 -75.8 17.5Q-73.3 6.7 -68.3 -4.2Q-63.3 -15 -48 -31Q-52.3 -5 -51 7Q-46.7 -11.7 -40.8 -25Q-35 -38.3 -26.7 -46.7Q-18.3 -55 -1.3 -67.7Q-3.7 -48.3 -5.7 -30.3Q1.7 -50 6.7 -59.2Q11.7 -68.3 33.7 -88.3Q33.3 -76.7 36.3 -70.7Q40 -88.3 45.8 -95Q51.7 -101.7 71 -117.3L67.7 -109Q81.7 -118.3 85.8 -125Q90 -131.7 92.7 -143Q100.3 -128.3 103 -120Q105.7 -111.7 105.5 -104.7Q105.3 -97.7 107 -93Q108.7 -88.3 107.8 -80Q107 -71.7 100.3 -54.3L104.3 -55.7Q100.3 -38.3 94.3 -30Q88.3 -21.7 69 -6.3L81 -9Q70 8.3 60.8 15Q51.7 21.7 34.3 27L52.7 27Q38.3 40 17.7 47L33.7 47Q21.7 60 10 65Q-1.7 70 -22.3 76L-4.7 76.3Q-16.7 86.7 -25.8 89Q-35 91.3 -52.3 90.3L-48.3 99L-51 104.3L-59.7 93.7L-68.3 93.3L-66.3 103Q-75 101 -79.7 95Q-83 104.3 -85.3 112.3Q-87.7 120.3 -91 126.8Q-94.3 133.3 -101.7 143.7L-104 143.3Z', SPINE = 'M-102 143C-84 96 -72 62 -40 22C-8 -14 30 -38 54 -74C64 -90 72 -104 78 -120';
function quill(z) { // 帝花流光羽：平涂加墨线，轮廓照着设计图，原点在中间，z 是缩放。地上掉的和教学里的是同一根
  const big = z > .5, k = big ? 1.1 : .32, m = baked('quill' + big, 240 * k, 310 * k, 120 * k, 155 * k, () => {
    g.scale(k, k); g.lineJoin = g.lineCap = 'round'; const o = P2(QUILL), sp = P2(SPINE), b = big ? 1 : 1.9; g.save(); g.clip(o); g.fillStyle = '#f7ead0'; g.fillRect(-130, -160, 260, 320);
    pf(P2('M-102 150C-84 100 -70 62 -38 24C-6 -12 32 -36 56 -72L130 -60V160H-102Z'), '#eccf9c'); // 下半边暗一点
    pf(P2('M-50 -50L-22 -18L-26 -34L0 -8L-2 -22L18 4L20 -10L44 22L46 6L80 40L150 0V-170H-60Z'), '#eaae58'); pf(P2('M-10 -90L4 -58L8 -72L24 -40L30 -56L48 -22L56 -38L74 -8L84 -20L120 10V-170H-10Z'), '#cf6a33'); pf(P2('M50 -128L58 -108L64 -116L74 -92L82 -102L92 -82L120 -90V-170H50Z'), '#e9a04c');
    if (big) { g.strokeStyle = 'rgba(58,36,22,.42)'; g.lineWidth = 1.5; for (const l of ['M-51 7C-58 24 -60 34 -62 46', 'M-5 -30C-16 -12 -24 0 -28 12', 'M36 -71C26 -58 18 -44 13 -32', 'M-74 40C-74 56 -76 64 -78 74', 'M100 -54C84 -46 70 -42 56 -40', 'M69 -6C50 2 30 4 12 4', 'M34 27C16 32 -4 34 -22 34', 'M18 47C-2 54 -30 58 -50 62', 'M-22 76C-40 80 -58 82 -72 84', 'M-38 -24C-42 -6 -48 6 -50 20', 'M8 -48C-2 -32 -8 -22 -14 -8', 'M62 -100C54 -86 46 -74 42 -60', 'M84 -76C74 -68 68 -64 62 -60', 'M80 -28C64 -22 48 -18 34 -18', 'M50 12C34 18 14 18 -4 20']) g.stroke(P2(l)); }
    g.restore(); pf(o, null, BROWN, 4.2 * b); pf(sp, null, BROWN, 8 * b); pf(sp, null, '#fff6e0', big ? 4 : 7);
  }); g.save(); g.scale(z, z); g.drawImage(m, -120, -155, 240, 310); g.restore();
}
function lightFlower(x, y, k, z = 1) { // 空中踏出来的花，k 从 0 到 1：张开，然后淡掉
  if (k <= 0 || k >= 1) return; const o = 1 - (1 - clamp(k / .35, 0, 1)) ** 3, a = clamp((1 - k) / .45, 0, 1); g.save(); g.translate(x, y); g.scale(z * (.45 + o * .55), z * (.45 + o * .55)); g.globalAlpha *= a; g.lineJoin = 'round';
  for (const [r, l, c] of [[-1.3, .8, '#eab35c'], [1.3, .8, '#eab35c'], [-.72, .95, '#f6cf82'], [.72, .95, '#f6cf82'], [0, 1, '#fff0c4']]) { g.save(); g.rotate(r * o); g.scale(l, l); pf(P2('M0 3C-11 -6 -11 -20 0 -34C11 -20 11 -6 0 3Z'), c, BROWN, 2.4); g.restore(); } g.restore();
}
function flyWings(x, y, k, z = 1) { // 二段跳时背后闪一下的翅膀。x, y 是背上的位置，面向右
  if (k <= 0 || k >= 1) return; g.save(); g.translate(x, y); g.scale(z, z); g.globalAlpha *= clamp(k / .12, 0, 1) * clamp((1 - k) / .4, 0, 1) * .92; g.lineJoin = 'round'; const f = lerp(.55, -.35, 1 - (1 - clamp(k / .5, 0, 1)) ** 2);
  g.rotate(-f); pf(P2('M0 0C-16 4 -38 8 -47 22C-30 29 -9 20 0 0Z'), '#f8dfa6', BROWN, 2.2); g.rotate(-f * .5); pf(P2('M0 0C-10 -28 -36 -48 -60 -50C-61 -28 -38 -4 0 0Z'), '#fff3d2', BROWN, 2.4); pf(P2('M-6 -5C-20 -18 -36 -32 -50 -41M-12 -6C-26 -14 -38 -22 -50 -27'), null, '#c99a55', 1.6); g.restore();
}
const DEMO_END = (() => { const D = DEMO, y = D.v * D.up - D.g / 2 * D.up ** 2; return D.up + (D.v2 + Math.sqrt(D.v2 ** 2 + 2 * D.g * (y - D.ledge))) / D.g; })(); // 起跳后多久落到台子上
function demoAt(s) { // 起跳后 s 秒：[往右走了多远, 离地多高]
  const D = DEMO, u = s - D.up; return [s * D.run, u < 0 ? D.v * s - D.g / 2 * s * s : D.v * D.up - D.g / 2 * D.up ** 2 + D.v2 * u - D.g / 2 * u * u];
}
function drawDemo(x, y) { // x, y：起跳的地方，在地面上
  const D = DEMO, z = clamp(W / 1480, .62, .86), [dx, h] = demoAt(D.pose), lx = x + (DEMO_END * D.run - 52) * z, ly = y - D.ledge * z, [jx, jh] = demoAt(D.up), fx0 = x + jx * z, fy = y - jh * z;
  const sw = lx - x, sh = y - ly, st = baked('step' + W + !!pic('stone'), 480, 420, 110, 290, () => { // 台阶：游戏里的石墙，边上淡出，不框起来
    const o = path(`M-110 0H${sw}V${-sh}H370V130H-110Z`), top = path(`M-110 0H${sw}V${-sh}H370`); g.save(); g.clip(o); g.fillStyle = '#39454c'; g.fillRect(-110, -290, 480, 420); if (pic('stone')) stoneFill(g, -110, -290, 480, 420, .9); g.fillStyle = 'rgba(12,17,22,.32)'; g.fillRect(-110, -290, 480, 420); g.restore();
    g.lineJoin = 'round'; pf(top, null, '#11171b', 13); g.save(); g.translate(0, 2); pf(top, null, '#8b978f', 6); g.restore(); g.lineCap = 'round'; g.strokeStyle = '#8a9a58'; g.lineWidth = 2.4; g.stroke(path(`M-62 -5q-2 -9 -8 -13M-58 -5q1 -10 6 -15M-54 -5q3 -6 9 -8M${sw + 104} ${-sh - 5}q-1 -8 -7 -12M${sw + 108} ${-sh - 5}q2 -9 7 -11`));
    g.globalCompositeOperation = 'destination-out'; for (const [a, b, c, e, r] of [[-110, 0, -50, 0, [-110, -290, 60, 420]], [370, 0, sw + 110, 0, [sw + 110, -290, 260 - sw + 10, 420]], [0, 62, 0, 14, [-110, 14, 480, 120]]]) { const q = g.createLinearGradient(a, b, c, e); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(...r); } g.globalCompositeOperation = 'source-over';
  }); g.lineJoin = g.lineCap = 'round'; g.globalAlpha = 1; g.drawImage(st, x - 110, y - 290, 480, 420);
  for (let i = 1; i < 26; i++) { const q = DEMO_END * i / 26, [a, b] = demoAt(q); if (Math.abs(q - D.pose) < .07) continue; g.globalAlpha = q > D.pose ? .35 : .75; el(x + a * z, y - b * z - 22 * z, 1.9, 1.9, '#e8d6ac'); } g.globalAlpha = 1; // 跳的路线，用小点连起来；还没跳到的那段淡一点
  lightFlower(fx0, fy + 7, .4, z * 1.25);
  g.save(); g.translate(x + dx * z, y - h * z); g.scale(z * 1.1, z * 1.1); flyWings(-9, -33, .36); g.rotate(-.05); if (heroOn()) frame('jump2'); else { glow(0, -34, 40, '#ffe2a0', .6); el(0, -28, 17, 26, '#fbe3a6', BROWN, 3); } g.restore();
  const cap = (cx, cy, label) => { g.font = '700 17px ' + TIP.font; const k = tr('{jump}'), w = Math.max(34, g.measureText(k).width + 20); keyCap(cx - w / 2, cy, w, 28); g.textAlign = 'center'; g.fillStyle = TIP.keyText; g.fillText(k, cx, cy + 20); text(label, cx, cy - 10, 18, '#e9dfc8', 'center', TIP.font); };
  cap(x, y + 62, '起跳'); cap(fx0 - 104, fy - 34, '空中再按一次'); // 第二个按键就标在要按的那个位置旁边
}
function drawLearn() {
  const a = clamp(learn.t / .35, 0, 1), c = W / 2, d = Math.min(W * .25, 300); g.save(); g.globalAlpha = a * .93; g.fillStyle = '#0c1116'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; if (a < .5) { g.restore(); return; }
  const fx0 = c - d; g.save(); g.translate(fx0, 322); quill(1); g.restore();
  text('帝花流光羽', fx0, 522, 34, '#f6ead0'); text('二段跳', fx0, 558, 21, '#c9b78f'); g.strokeStyle = 'rgba(201,183,143,.3)'; g.lineWidth = 1.5; g.lineCap = 'round'; g.stroke(P2(`M${c - 50} 190Q${c - 48} 360 ${c - 51} 556`));
  drawDemo(c + d * .42, 490); if (learn.t > DEMO.wait) { g.globalAlpha = clamp((learn.t - DEMO.wait) * 3, 0, 1) * .8; text('按 {use} 继续', c, 662, 19, '#b9b09c'); } g.restore();
}
