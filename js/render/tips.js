function dust() { // 前景漂浮的暖金光尘
  g.save(); g.globalCompositeOperation = 'lighter'; const X = W + 80, Y = H + 80;
  for (let i = 0; i < DUST.n; i++) { const q = T / (DUST.life * (.7 + hash(i) * .6)) + hash(i + 3), c = Math.floor(q), u = q - c, s = i * 31 + (c % 97) * 7, par = .7 + hash(i + 9) * .6, x = (((hash(s) * X - cam.x * par) % X) + X) % X - 40 + Math.sin(T * .6 + i * 1.7) * DUST.sway, y = (((hash(s + 1.5) * Y - cam.y * par) % Y) + Y) % Y - 40 - u * DUST.rise + Math.sin(T * 1.1 + i * 2) * 5, h = hash(i + 20), r = lerp(DUST.size[0], DUST.size[1], h * h) / 2, a = Math.sin(u * Math.PI) * DUST.alpha * (.5 + hash(i + 40) * .5), col = DUST.colors[i % DUST.colors.length];
    glow(x, y, r * 6, DUST.colors[0], a * .4); g.globalAlpha = a; el(x, y, r, r, col); } g.restore();
}
function keyCap(x, y, w, h) { // 按键：黑底金边，和菜单里的一样
  g.beginPath(); g.roundRect(x, y, w, h, 5); g.fillStyle = TIP.key; g.fill(); g.strokeStyle = TIP.gold; g.lineWidth = 1.4; g.stroke(); g.beginPath(); g.roundRect(x + 2.6, y + 2.6, w - 5.2, h - 5.2, 3); g.strokeStyle = 'rgba(197,164,103,.35)'; g.lineWidth = .9; g.stroke();
}
function tipBox(x, y, s, a = 1) { // 场景里的操作提示（主副双行的是 tipCard）：炭灰底、细金边、黑底金边的按键。x 是中线，y 是文字基线
  const F = '600 ' + TIP.size + 'px ' + TIP.font, KF = '700 ' + (TIP.size - 4) + 'px ' + TIP.font, L = base(String(s)).split(/(\{\w+\})/).map((t) => t.trim()).filter(Boolean).map((t) => { const k = t[0] === '{', v = k ? tr(t) : t; g.font = k ? KF : F; const w = g.measureText(v).width; return { k, v, w: k ? Math.max(26, w + 14) : w }; }), gap = 9, w = L.reduce((n, t) => n + t.w, gap * (L.length - 1)) + 32, h = TIP.size + 20, x0 = x - w / 2, y0 = y - h / 2 - TIP.size * .34;
  g.save(); g.globalAlpha *= a; g.beginPath(); g.roundRect(x0, y0, w, h, TIP.radius); g.fillStyle = `rgba(${TIP.bg},${TIP.alpha})`; g.fill(); g.strokeStyle = TIP.gold; g.lineWidth = 1.2; g.stroke(); g.setLineDash([9, 31, 4, 47]); g.strokeStyle = TIP.worn; g.lineWidth = 1.4; g.stroke(); g.setLineDash([]);
  for (const d of [x0, x0 + w]) { g.save(); g.translate(d, y0 + h / 2); g.rotate(Math.PI / 4); g.fillStyle = TIP.gold; g.fillRect(-2.4, -2.4, 4.8, 4.8); g.restore(); }
  let cx = x0 + 16; g.textAlign = 'left'; for (const t of L) { if (t.k) { keyCap(cx, y0 + 7, t.w, h - 15); g.font = KF; g.textAlign = 'center'; g.fillStyle = TIP.keyText; g.fillText(t.v, cx + t.w / 2, y - 1.4); g.textAlign = 'left'; } else { g.font = F; g.fillStyle = TIP.text; g.fillText(t.v, cx, y); } cx += t.w + gap; } g.restore();
}
function tipCard(x, y, key, s, sub) { // 主副双行：左边按键，右边上面主标题、下面副标题。y 是框的底边
  const F = '600 ' + TIP.size + 'px ' + TIP.font, SF = '500 ' + TIP.size * TIP.sub + 'px ' + TIP.font, KF = '700 ' + (TIP.size - 4) + 'px ' + TIP.font, k = tr(key); g.save(); g.textAlign = 'left';
  g.font = KF; const kw = Math.max(26, g.measureText(k).width + 14); g.font = F; const w1 = g.measureText(s).width; g.font = SF; const w2 = g.measureText(sub).width;
  const tw = Math.max(w1, w2), w = kw + 11 + tw + 28, h = TIP.size * (1 + TIP.sub) + TIP.subGap + 17, x0 = x - w / 2, y0 = y - h, tx = x0 + 14 + kw + 11, by = y0 + 7 + TIP.size;
  g.beginPath(); g.roundRect(x0, y0, w, h, TIP.radius); g.fillStyle = `rgba(${TIP.bg},${TIP.alpha})`; g.fill(); g.strokeStyle = TIP.gold; g.lineWidth = 1.2; g.stroke(); g.setLineDash([9, 31, 4, 47]); g.strokeStyle = TIP.worn; g.lineWidth = 1.4; g.stroke(); g.setLineDash([]);
  for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.save(); g.translate(x + i * w / 2, y0 + h / 2 + j * h / 2); g.scale(-i, -j); g.strokeStyle = TIP.gold; g.lineCap = 'round'; g.lineWidth = 1.2; g.stroke(P2('M4 17Q3.6 9 8 7.6Q11.4 7 11 10Q10.4 12 8.8 11M17 4Q9 3.6 7.6 8M20 4Q22.4 6.6 25 4M4 20Q6.6 21 4 24')); g.restore(); } // 四角卷草纹
  const ky = y0 + h / 2 - 13; keyCap(x0 + 14, ky, kw, 26); g.font = KF; g.textAlign = 'center'; g.fillStyle = TIP.keyText; g.fillText(k, x0 + 14 + kw / 2, ky + 18.4);
  g.font = F; g.fillStyle = '#fbf5e6'; g.fillText(s, tx + tw / 2, by); g.font = SF; g.fillStyle = TIP.subColor; g.fillText(sub, tx + tw / 2, by + TIP.subGap + TIP.size * TIP.sub); g.restore();
}
let worldM = null; // 世界坐标 → 屏幕坐标，draw() 每帧更新

