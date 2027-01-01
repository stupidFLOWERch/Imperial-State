// 死亡：身上的光屑全部掉在最后站稳的地方（Boss 场里死就掉在门外）。只留最近一堆，捡回之前再死，旧的就没了
let lostSay = '', prints = [];
const inArena = () => camp() ? !save.boss && p.x + 34 > AL - 60 && p.x < AR + 20 : wild() && !save.beast && p.x + 34 > AL2 - 60 && p.x < AR2;
function lostSpot() { // 光屑掉在哪里：最后站稳的地方。离复活的灯盏太近就往旁边挪，免得一复活就捡到
  const x = p.spot[0] + 17, y = p.spot[1] + 60, [bx, by] = BENCH[save.bench], s = SOLID.find((k) => k[1] === y && x > k[0] && x < k[0] + k[2]); if (!s || Math.abs(x - bx) > 160 || Math.abs(y - by) > 120) return [x, y];
  const d = Math.sign(p.x + 17 - bx) || 1; for (const nx of [bx + d * 170, bx - d * 170]) if (nx > s[0] + 40 && nx < s[0] + s[2] - 40 && ![...SOLID, ...SPIKE].some((k) => hitR({ x: nx - 40, y: y - 70, w: 80, h: 68 }, R(k)))) return [nx, y]; return [x, y];
}
function dropAll() {
  const old = save.lost, n = save.coins, [x, y] = lostSpot(); save.lost = n > 0 ? { x, y, n } : null; save.coins = 0; if (n > 0) save.crack = true; store();
  lostSay = old ? n > 0 ? '上次的光屑熄灭了，这次的还在你倒下的地方' : '上次散落的光屑熄灭了，去灯盏旁休息，补好裂痕' : n > 0 ? '光屑散在你倒下的地方了，回去捡吧' : '';
  for (let i = 0; i < Math.min(n, 14); i++) bits.push({ x: p.x + 17, y: p.y + 30, vx: rnd(-200, 200), vy: rnd(-380, -80), r: rnd(3, 5), t: rnd(.6, 1.2), l: 1, c: '#fff3d2' });
}
function lostStep() { // 要先看 mode：被打死的那一步也会跑到这里，不挡住就会当场捡回
  const l = save.lost; if (mode !== 'play' || !l || p.faint || Math.abs(p.x + 17 - l.x) > 46 || p.y + 60 < l.y - 90 || p.y > l.y + 20) return;
  save.coins += l.n; save.lost = null; save.crack = false; store(); p.bloom = .5; say('光屑都回到你身上了'); for (let i = 0; i < Math.min(l.n, 14); i++) motes.push({ x: l.x + rnd(-44, 44), y: l.y - rnd(8, 60), t: -i * .025, k: rnd(-70, 70), s: 1 }); puff(l.x, l.y - 16, 26, '#ffe08a', 260, .9); jolt(3); for (let i = 0; i < 3; i++) sfx(620 + i * 210, 900 + i * 260, .16 + i * .07, 'sine', .07);
}
// 二段跳：脚下踩出一圈光，留在原地散开
function drawRings() {
  for (const f of fx) if (f.flower) lightFlower(f.x, f.y, f.t / f.l, 1.1); // 二段跳踏出来的花
  for (const f of fx) if (f.ring && !f.flower) {
    const k = f.t / f.l, e = 1 - (1 - k) ** 3, a = 1 - k * k, w = 15 + e * 31; glow(f.x, f.y, 44, '#ffd98c', .75 * a); g.save(); g.globalAlpha = a;
    if (k < .5) el(f.x, f.y, w * .8, w * .2, `rgba(255,246,208,${.55 * (1 - k * 2)})`);
    g.beginPath(); g.ellipse(f.x, f.y, w, w * .27, 0, 0, TAU); g.strokeStyle = '#ffc45e'; g.lineWidth = 6 * (1 - k) + 1; g.stroke(); g.strokeStyle = '#fffbe6'; g.lineWidth = 2.6 * (1 - k) + .6; g.stroke(); g.restore();
  }
}
function drawLost() {
  const l = save.lost; if (!l || Math.abs(l.x - cam.x - W / 2) > W) return; const n = Math.min(5, 2 + Math.floor(l.n / 12));
  glow(l.x, l.y - 22, 74 + Math.sin(T * 2.4) * 8, '#ffc96b', .6);
  el(l.x, l.y - 1, 40, 5, 'rgba(255,214,130,.35)');
  g.save(); g.translate(l.x, l.y - 50 + Math.sin(T * 1.8) * 5); g.rotate(Math.sin(T * 1.2) * .14); g.scale(1.25, 1.25); pf(P2('M-8 8L-5 4.6L-2 7.4L1 3.4L6 7Q5 -2 -3 -12Q-3 -3 -8 8Z'), '#f2ac48', LINE, 1.8); hair('#ffe7ac', 1.4, [-2.4, -6, -2, 9]); g.restore(); // 断掉的花瓣尖
  for (let i = 0; i < n; i++) { const u = i - (n - 1) / 2; shard(l.x + u * 17, l.y - 20 - (i % 2 ? 14 : 0) + Math.sin(T * 2.2 + i * 1.7) * 4, .95, u * .22 + Math.sin(T * 1.3 + i) * .12); }
  for (let i = 0; i < 3; i++) { const q = (T * .4 + i / 3) % 1; g.globalAlpha = 1 - q; el(l.x + Math.sin(T * 2 + i * 2) * 12, l.y - 40 - q * 80, 2.6, 2.6, '#ffe9b4'); g.globalAlpha = 1; }
}

function hurt(fromX, pit) {
  if ((p.inv > 0 || p.hid > 0) && !pit) return; if (mode !== 'play') return; p.sit = null;
  const back = () => { fade = 1; p.x = p.safe[0]; p.y = p.safe[1]; p.vx = p.vy = 0; p.lock = .25; };
  if (pit && p.inv > 0) { p.heal = p.dash = 0; p.inv = Math.max(p.inv, .5); sfx(230, 100, .18, 'triangle', .05); back(); return; } // 刚受过伤又掉进陷阱：只送回去，不再扣血
  p.hp--; p.inv = 1.3; p.heal = p.pop = 0; p.rest = null; p.dash = 0; stop = .1; jolt(12); thud(150, .26, .28, 620); sfx(230, 100, .24, 'triangle', .09); puff(p.x + 17, p.y + 30, 14, '#ff8fa3', 300);
  if (p.hp <= 0) { mode = 'dead'; deadT = 0; dropAll(); sfx(280, 62, 1, 'triangle', .16); crack(520, .6, .24, 'lowpass'); puff(p.x + 17, p.y + 30, 40, '#ffe9a8', 260, 1.4); return; }
  if (pit) { back(); return; }
  p.vx = (p.x + 17 < fromX ? -1 : 1) * 400; p.vy = -380; p.lock = .22;
  if (p.hp <= 3 && p.en >= 2) say('按住 {heal} 聚光：用 2 格光点亮一盏灯泡');
}

