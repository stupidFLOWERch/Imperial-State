// ---------- 主页画面与界面图标 ----------
// assets/ui/ 里的图。icons.webp 每格 96px，[第几格, 第几行]；没载入时主页用回荒原实景，血量用回代码画的灯泡
const ICON = {}; ['bulb,lotus,book,gear,globe,exit,map,bag,helm,cup,key,chest', 'mask,paw,flame,crown,moon,sun,star,swirl,wing,wings,sword,shield,bow'].forEach((l, r) => l.split(',').forEach((k, c) => { ICON[k] = [c, r]; }));
const UIP = {}; for (const k of ['title', 'icons', 'rule']) { const m = new Image(); m.onload = () => { UIP[k] = m; }; m.src = `assets/ui/${k}.webp`; }
function uiIcon(k, x, y, s) { const [c, r] = ICON[k]; g.drawImage(UIP.icons, c * 96, r * 96, 96, 96, x - s / 2, y - s / 2, s, s); }
const HOME = { flame: [1150, 566], embers: 26, leaves: 9, drift: .012 }; // 主页：火苗在图上的位置，火星和落叶的数量，镜头缓慢推拉的幅度
function titleArt() { // 画主页背景；图没载入就回 false
  const m = UIP.title; if (!m) return false; const still = calm.matches, k = Math.max(W / m.width, H / m.height) * (1 + HOME.drift * (1 + (still ? 0 : Math.sin(T * .12)))), ox = (W - m.width * k) * .62, oy = (H - m.height * k) * .5;
  g.setTransform(S, 0, 0, S, 0, 0); g.globalAlpha = 1; g.fillStyle = '#0a0c10'; g.fillRect(0, 0, W, H); g.save(); g.translate(ox, oy); g.scale(k, k); g.drawImage(m, 0, 0);
  const t = still ? 2 : T, [fx, fy] = HOME.flame, f = .5 + Math.sin(t * 2.3) * .16 + Math.sin(t * 5.1 + 1) * .09 + Math.sin(t * 11.7) * .05; g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const u = (t * .011 + i * .27) % 1; glow(380 + u * 1500, 520 + i * 46, 330, '#8fa6cc', .1 * Math.sin(u * Math.PI)); } // 薄雾
  glow(fx, fy, 400, '#ff9d3c', .05 + f * .11); glow(fx, fy + 6, 130, '#ffb84f', .02 + f * .16); glow(fx + Math.sin(t * 7) * 2, fy + 12 - f * 8, 30 + f * 12, '#fff0c0', f * .3); // 火光一呼一吸
  for (let i = 0; i < HOME.embers; i++) { const q = t / (3 + hash(i) * 3) + hash(i + 5), n = Math.floor(q), u = q - n, x = fx + (hash(i * 7 + n) - .5) * 80 + Math.sin(t * 1.4 + i * 2) * 14 * u + (hash(i + n * 3) - .5) * 150 * u, y = fy + 6 - u * (150 + hash(i + 11) * 210), a = Math.sin(Math.min(1, u * 1.15) * Math.PI), z = 1.2 + hash(i + 2) * 2; glow(x, y, z * 5, '#ffb347', a * .4); g.globalAlpha = a; el(x, y, z, z, '#fff0bd'); }
  for (let i = 0; i < 16; i++) { const u = (t / (9 + hash(i) * 6) + hash(i + 3)) % 1, x = 420 + hash(i + 20) * 1220 + Math.sin(t * .5 + i) * 24, y = 800 - u * 420, a = Math.sin(u * Math.PI) * .5; glow(x, y, 9, '#ffe9a8', a * .6); g.globalAlpha = a; el(x, y, 1.6, 1.6, '#fffbe0'); } // 草地上的光尘
  g.globalCompositeOperation = 'source-over'; if (!still) for (let i = 0; i < HOME.leaves; i++) { const q = t / (11 + hash(i + 40) * 8) + hash(i + 41), u = q % 1, n = Math.floor(q), x = 700 + hash(i * 5 + n) * 760 - u * 190 + Math.sin(t * 1.1 + i * 2) * 30, y = 40 + u * 730; g.save(); g.globalAlpha = Math.min(1, u * 6, (1 - u) * 6) * .85; g.translate(x, y); g.rotate(Math.sin(t * 1.3 + i) * 1.1 + i); g.scale(1, .55 + Math.sin(t * 2.1 + i * 3) * .4); g.fillStyle = i % 3 ? '#5f7340' : '#8f9a4c'; g.fill(P2('M-8 0Q-2 -6 8 0Q-2 6 -8 0Z')); g.restore(); }
  g.restore(); g.globalAlpha = 1; return true;
}
