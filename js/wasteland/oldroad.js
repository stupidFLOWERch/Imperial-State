// ---------- 裂墙、沉睡古道、羽毛 ----------
// 沉睡古道在荒原地底最东边：撞开暗洞里的裂墙（要冲刺）→ 宽地刺坑（冲刺或二段跳）→ 高台（要二段跳）→ 更宽的地刺坑（二段跳加冲刺）→ 灯盏 → 遗古回廊的门
// 地形在 wasteland/map.js。这个文件要排在所有地图后面：新的光屑瓶只能加在 JAR 最后，不然旧存档会认错瓶子
const ROADWALL = { k: 'c3', r: wx([8380, 1780, 80, 180]) }, GAL = [WX + 11240, 1760]; CRACK.push(ROADWALL);
BENCH.old = [WX + 10780, 1760]; FIRESPOT.push([...BENCH.old, 'old']);
JAR.push([WX + 3227, 286], [WX + 11017, 1486], [CX + 4212, 286], [PLINTH - 18, 736]); // 前三个都要二段跳：石环上方、古道尽头、训练场上方；最后一个在圣辉祭坛的石台上
USE.push({ id: 'old', x: BENCH.old[0], y: 1760, t: '休息' },
  { id: 'shrine', x: SHRINE[0], y: 900, t: '查看', act: () => chat('旧祭台', ...(save.dj ? ['石台上，有一道羽毛形状的凹痕。', '（和你脚下那圈光，一模一样。）'] : ['石台是空的，只剩一道羽毛形状的凹痕。', '（灰尘里有一排爪印，一直往东边去了。）'])) },
  { id: 'st4', x: WX + 9860, y: 1720, t: '查看', act: () => chat('旧石碑', '这条路通往遗古回廊。', '“忘了的事，都替你们收在里面。”', '“跳得过来的孩子，就是该来的孩子。”') },
  { id: 'gal', x: GAL[0], y: GAL[1], t: '查看', act: () => chat('遗古回廊', '“记得的人，才可以进去。”', '（你一靠近，门上的字就亮了起来，又慢慢暗下去。）', '>它好像……认得我。', '门后面传来滴水的声音。现在还推不开。') });
const crackSolids = () => CRACK.filter((c) => !cracked(c)).map((c) => c.r);
function crackStep() { // 冲刺撞开裂墙，撞开后会记住
  if (p.dash > 0) for (const c of CRACK) if (!cracked(c) && hitR({ x: p.x - 8, y: p.y, w: 50, h: 60 }, R(c.r))) { save.walls = [...(save.walls || []), c.k]; store(); jolt(16); stop = .07; sfx(110, 40, .45, 'square', .15); crack(700, .4, .25, 'lowpass'); for (let i = 0; i < 26; i++) puff(c.r[0] + 40, c.r[1] + 20 + i * 9, 2, i % 3 ? '#7b817d' : '#ffe2a0', 380, .8); }
}
function crackSlash(b) { for (const c of CRACK) if (!cracked(c) && hitR(b, R(c.r)) && !p.hit.has(c)) { p.hit.add(c); impact(clamp(b.x + b.w / 2, c.r[0], c.r[0] + 80), p.y + 28, 'block'); say(save.dash ? '墙裂开了。用 {dash} 撞过去' : '墙上有一道裂缝，刀劈不开'); } }
function drawCracks() {
  for (const c of CRACK) if (onView(c.r[0], 140)) { const [x, y, w, h] = c.r; if (cracked(c)) { for (let i = 0; i < 5; i++) el(x + 8 + i * 17, y + h - 5, 9 - i % 3 * 2, 6, '#5a5a56', OUT, 3); continue; } g.drawImage(baked('crack' + h, w + 20, h + 20, 10, 10, () => { const r = rng(5); for (let j = 0; j < 6; j++) for (let i = 0; i < 2; i++) slab(g, (j % 2 ? -14 : 0) + i * w / 2 + (i ? 0 : j % 2 * 14), j * h / 6, w / 2 + (j % 2 && i ? 14 : j % 2 ? -14 : 0), h / 6, r, WARM); }), x - 10, y - 10, w + 20, h + 20); const u = .55 + Math.sin(T * 2.2) * .25; for (const [cc, lw] of [['#0c0d12', 7], [`rgba(255,212,130,${u})`, 2.4]]) { g.strokeStyle = cc; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(path(`M${x + 46} ${y + 14 * h / 250}L${x + 32} ${y + 66 * h / 250}L${x + 52} ${y + 106 * h / 250}L${x + 28} ${y + 158 * h / 250}L${x + 44} ${y + 236 * h / 250}M${x + 52} ${y + 106 * h / 250}L${x + 72} ${y + 128 * h / 250}M${x + 32} ${y + 66 * h / 250}L${x + 10} ${y + 84 * h / 250}M${x + 28} ${y + 158 * h / 250}L${x + 8} ${y + 190 * h / 250}`)); } glow(x + 40, y + 120, 90, '#ffd27a', .22 * u); }
}
function galleryDoor(x, y) {
  g.save(); g.translate(x, y); glow(0, -70, 150, '#5f8fd0', .28); vol('M-62 0V-96Q0 -186 62 -96V0Z', '#3b4252', -170, 0, .6, 6); pf(P2('M-44 0V-88Q0 -152 44 -88V0Z'), '#151a26', '#6f86ad', 3); hair('#6f86ad', 2.4, [0, -124, 0, 124]); el(0, -70, 15, 15, '#1d2536', '#8fb0dc', 3); hair('#8fb0dc', 2.4, [-7, -70, 14, 0], [0, -77, 0, 14]); g.restore();
}
// 打赢气死狗、话说完以后：帝花流光羽从它身上掉出来，左右摇着飘到地上。走过去碰到就捡起来，学会二段跳
const FALL = { t: 2.3, up: 130, d: 190, h: 52 }; // 飘多少秒落地，先弹多高，落在多远，停在离地多高
let wing = null; // { x0, x1, x, y, a, t }；a 是歪的角度
function wingStep(dt) {
  if (!save.boss || save.dj) { wing = null; return; }
  if (!wing) { const m = boss.x + 48, L = [m - FALL.d, m + FALL.d].map((x) => clamp(x, AL + 90, AR - 90)).sort((a, b) => Math.abs(b - p.x) - Math.abs(a - p.x)); wing = { x0: m, x1: L[0], x: m, y: KY - 80, a: 0, t: Math.abs(m - p.x) < 1000 && p.x > AL ? 0 : FALL.t }; if (!wing.t) sfx(660, 990, .9, 'sine', .1); } // 落在离玩家远的那一边，才看得到它飘下来。读档回来时已经在地上
  const w = wing, k = clamp((w.t += dt) / FALL.t, 0, 1), sw = Math.sin(k * Math.PI * 4) * (1 - k); // sw：左右摇，越接近地面越小
  w.x = lerp(w.x0, w.x1, 1 - (1 - k) ** 2) + sw * 34; w.y = lerp(KY - 80, KY - FALL.h, k) - Math.sin(Math.min(1, k * 1.25) * Math.PI) * FALL.up + (k < 1 ? 0 : Math.sin((w.t - FALL.t) * 2.4) * 6); w.a = sw * .8 + (k < 1 ? 0 : Math.sin((w.t - FALL.t) * 1.6) * .1);
  if (Math.random() < dt * 22) bits.push({ x: w.x + rnd(-22, 22), y: w.y + rnd(-20, 26), vx: 0, vy: -36, r: rnd(1.2, 2.6), t: .8, l: .8, c: Math.random() < .5 ? '#ffe08a' : '#ff9d4a' });
  if (w.t > .9 && Math.hypot(w.x - p.x - 17, w.y - p.y - 30) < 52) { puff(w.x, w.y, 44, '#ffe9b0', 380, 1.1); wing = null; save.dj = true; p.dj = true; p.bloom = .5; store(); learn = { t: 0 }; sfx(440, 1320, .8); [523, 659, 784, 1046].forEach((f, i) => sfx(f, f, .9, 'sine', .07, .15 + i * .11)); }
}
function drawWing() {
  if (!wing) return; const { x, y, a, t } = wing, on = clamp((t - FALL.t) * 2, 0, 1); glow(x, y, 86 + Math.sin(T * 3) * 8, '#ffc766', .6);
  if (on) { g.globalAlpha = on * (.5 + Math.sin(T * 3) * .15); ring(x, KY - 3, 30, 6); ring(x, KY - 3, 44, 9); g.globalAlpha = 1; } // 落地后脚下有两圈光，远远就看得到
  g.save(); g.translate(x, y); g.rotate(a); quill(.25); g.restore();
}
const ring = (x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.strokeStyle = '#ffd98c'; g.lineWidth = 2; g.stroke(); };
