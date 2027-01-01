// ---------- 能力获得 ----------
// 拿到新能力时的整页画面。底图是 assets/ui/ability.webp（1344 x 756，字已经擦掉），字都在这里写，改按键和换语言才会跟着变
const GAINP = {}; for (const k of ['ability', 'feather', 'dash']) loadPic(`assets/ui/${k}.webp`, (m) => { GAINP[k] = m; });
const GAIN = { in: .45, wait: .8 }; // 淡入几秒；至少看几秒才能按确定，免得边打边按不小心跳过
let gift = null; // { t }；有值时游戏停住。step() 看到它就切到 gain 模式
addEventListener('keydown', (e) => { if (mode === 'gain' && e.code === 'Enter' && !e.repeat) { e.preventDefault(); P.use = true; } });
function gainStep(dt) {
  gift.t += dt; if (gift.t < GAIN.wait || !(P.use || P.jump || P.atk || P.pause)) return;
  gift = null; mode = 'play'; p.bloom = .5; p.buf = p.ab = 0; say('在空中再按一次 {jump}。荒原里够不着的地方，现在上得去了', 8); sfx(523, 1046, .5, 'sine', .1); clear();
}
const SANS = "'Noto Sans SC','Microsoft YaHei',sans-serif";
function gainText(s, x, y, sz, c, al = 'center', font = KAI, max = 1e4) { // 太长就缩小到放得下
  g.font = '600 ' + sz + 'px ' + font; const w = g.measureText(tr(s)).width; text(s, x, y, w > max ? sz * max / w : sz, c, al, font);
}
function gainKeys(y) { // 下面那颗按钮里的字：跳跃键 / Enter 确定
  const L = [{ k: tr('{jump}') }, ...(TOUCH ? [] : [{ s: '/' }, { k: 'Enter' }]), { s: tr('确定 / 踏光前行') }]; let w = 0; for (const q of L) { g.font = (q.k ? '600 16px ' : '600 19px ') + SANS; q.w = g.measureText(q.k || q.s).width + (q.k ? 18 : 0); w += q.w + 8; } w -= 8;
  g.save(); const z = Math.min(1, 262 / w); g.translate(672, y); g.scale(z, z); let x = -w / 2; for (const q of L) { if (q.k) { g.beginPath(); g.roundRect(x, -11, q.w, 22, 3); g.fillStyle = '#e6dac2'; g.fill(); } g.font = (q.k ? '600 16px ' : '600 19px ') + SANS; g.textAlign = 'left'; g.fillStyle = q.k ? '#1b2027' : '#f2e3c0'; g.fillText(q.k || q.s, x + (q.k ? 9 : 0), q.k ? 6 : 7); x += q.w + 8; } g.restore();
}
function gainSlots(x, y) { // 左下角：现在的血量，和四个能力槽
  gainText('已解锁能力槽 / 装备预览', x, y, 19, '#e3c78f', 'left', SANS, 230); g.save(); g.translate(x - 8, y + 10); g.scale(.62, .62); hud(); g.restore();
  const own = [save.dash && 'dash', 'feather']; for (let i = 0; i < 4; i++) { const sx = x + i * 46, sy = y + 104, k = own[i], now = i === 1; if (now) glow(sx + 19, sy + 19, 40, '#ffc766', .55 + Math.sin(T * 3) * .15);
    g.beginPath(); g.roundRect(sx, sy, 38, 38, 5); g.fillStyle = 'rgba(12,20,29,.85)'; g.fill(); g.strokeStyle = now ? '#ffe2a0' : 'rgba(150,170,180,.4)'; g.lineWidth = now ? 2.4 : 1.2; g.stroke(); const m = k && GAINP[k]; if (m) { const z = 32 / Math.max(m.width, m.height); g.drawImage(m, sx + 19 - m.width * z / 2, sy + 19 - m.height * z / 2, m.width * z, m.height * z); } }
}
function drawGain() {
  const a = clamp(gift.t / GAIN.in, 0, 1), m = GAINP.ability, k = Math.min(W / 1344, H / 756), ox = (W - 1344 * k) / 2, oy = (H - 756 * k) / 2, zh = opt.lang !== 'en', gold = (y0, y1, c0, c1) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, c0); q.addColorStop(1, c1); return q; };
  g.save(); g.globalAlpha = a; g.fillStyle = '#14202b'; g.fillRect(0, 0, W, H);
  if (m) { if (ox > .5) { g.drawImage(m, 0, 0, 2, 756, 0, 0, ox + 1, H); g.drawImage(m, 1342, 0, 2, 756, W - ox - 1, 0, ox + 1, H); } if (oy > .5) { g.drawImage(m, 0, 0, 1344, 2, 0, 0, W, oy + 1); g.drawImage(m, 0, 754, 1344, 2, 0, H - oy - 1, W, oy + 1); } g.drawImage(m, ox, oy, 1344 * k, 756 * k); } // 画面比底图宽或高时，用边上的颜色补满
  g.translate(ox, oy); g.scale(k, k); if (a < 1) { g.restore(); return; }
  if (!calm.matches) { g.globalCompositeOperation = 'lighter'; glow(675, 372, 190 + Math.sin(T * 2) * 14, '#ffb84e', .16 + Math.sin(T * 2) * .07); glow(990, 505, 110, '#ffb84e', .14 + Math.sin(T * 2.6) * .07); g.globalCompositeOperation = 'source-over'; // 羽毛和莲花的光慢慢呼吸，火星往上飘
    for (let i = 0; i < 22; i++) { const q = (T * (.16 + hash(i) * .14) + hash(i + 40)) % 1, lot = i > 13; g.globalAlpha = Math.sin(q * Math.PI) * .85; const r = 1.2 + hash(i + 7) * 1.8; el((lot ? 990 : 672) + (hash(i + 20) - .5) * (lot ? 170 : 250) + Math.sin(T + i) * 9, (lot ? 520 : 480) - q * (lot ? 130 : 230), r, r * 1.5, i % 2 ? '#ffd98c' : '#ff9d4a'); } g.globalAlpha = 1; }
  g.shadowColor = 'rgba(40,22,4,.75)'; g.shadowBlur = 5; g.shadowOffsetY = 2; gainText('能力获得', 672, 125, 46, gold(84, 128, '#fffbe8', '#ffe3a0'), 'center', KAI, 200); g.shadowColor = '#060b12'; g.shadowBlur = 8; g.shadowOffsetY = 1;
  if (zh) gainText('NEW ABILITY ACQUIRED', 672, 160, 17, '#d9c08c'); gainText('余烬之翼 · 帝花流光羽', 672, 210, 29, gold(186, 214, '#fbe9b8', '#dcb970'), 'center', KAI, 420); if (zh) gainText('EMBER WINGS · IMPERIAL FLOWER LIGHT FEATHER', 672, 231, 14, '#c9ae78');
  gainText('帝花羽翼', 992, 280, 17, '#ecdcb6', 'right', SANS, 150); gainText('空中再次按下', 1006, 324, 17, '#ecdcb6', 'right', SANS, 160); g.font = '600 15px ' + SANS; { const s = tr('{jump}'), w = g.measureText(s).width + 16; g.shadowBlur = 0; g.beginPath(); g.roundRect(1006 - w, 333, w, 21, 3); g.fillStyle = '#e6dac2'; g.fill(); g.fillStyle = '#1b2027'; g.textAlign = 'center'; g.fillText(s, 1006 - w / 2, 349); g.shadowBlur = 8; } gainText('空中踏足生花', 1140, 424, 17, '#ecdcb6', 'center', SANS, 170);
  gainText('二段跳', 672, 568, 50, gold(524, 572, '#fff2c6', '#dda95c'), 'center', KAI, 172); if (zh) gainText('DOUBLE JUMP', 672, 594, 19, '#d9b878');
  gainText('【帝花流光羽】凝聚着万光帝花残存的流光飞羽，轻盈如火中飞花。', 672, 622, 19, '#f3e9d2', 'center', SANS, 620); gainText('使小精灵在空中能再次借力跃起，踏出飞羽火光。', 672, 649, 19, '#f3e9d2', 'center', SANS, 620);
  g.shadowBlur = 0; g.shadowOffsetY = 0; if (gift.t > GAIN.wait) { g.globalAlpha = clamp((gift.t - GAIN.wait) * 4, 0, 1) * (.86 + Math.sin(T * 3.4) * .14); gainKeys(693); g.globalAlpha = 1; } gainSlots(146, 516); g.restore();
}
