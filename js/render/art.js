// ---------- 图片素材 ----------
// assets/ 里的图。没载入或载入失败时 pic() 是 null，画面自动用回代码画的版本
const PICS = {}; let picN = 0, picLeft = 0; // picN：全部载入后加一，石块贴图就重画一次
function loadPic(src, done) { // 载入后先画到一张画布上再用。实测直接用 <img> 或 ImageBitmap 来画，跑图时会一顿一顿
  const m = new Image(); m.onload = () => { const c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); done(c); }; m.onerror = () => done(null); m.src = src;
}
for (const k of ['far', 'altar', 'lamp_off', 'lamp_on', 'beacon', 'pedestal', 'arch', 'arch_broken', 'column', 'stone', 'stakes', 'saw', 'launcher', 'floor', 'platform', 'lift']) { picLeft++; loadPic(`assets/wasteland/${k}.webp`, (m) => { if (m) PICS[k] = m; if (!--picLeft) picN++; }); }
const pic = (k) => PICS[k] || null;
function setPic(q, k, ax, ay, x, y, sx, sy = sx) { const m = PICS[k]; q.drawImage(m, x - ax * sx, y - ay * sy, m.width * sx, m.height * sy); } // 把图上的 (ax, ay) 对准画布的 (x, y)
function stoneFill(q, x, y, w, h, a = 1) { // 石墙材质：按世界坐标平铺，相邻的石块接得上
  q.save(); q.globalAlpha = a; q.beginPath(); q.rect(x, y, w, h); q.clip(); q.scale(.5, .5); q.fillStyle = q.createPattern(PICS.stone, 'repeat'); q.fillRect(x * 2, y * 2, w * 2, h * 2); q.restore();
}
function columnPic(q, x, y, w, h, cap) { // 石柱：柱头和柱脚按比例画，中间的柱身重复到需要的高度
  const m = PICS.column, k = w / 84, H0 = h + (cap ? 25 : 0), top = cap ? 142 : 0, base = 91, z = Math.min(1, H0 / ((top + base) * k + 4)), part = (a, b, yy, hh) => q.drawImage(m, 0, a, m.width, b - a, x - 84.5 * k, yy, m.width * k, hh);
  let yy = y - base * k * z, end = y - H0 + top * k * z; const len = 306 * k; while (yy > end + .5) { const n = Math.min(len, yy - end); part(468 - n / k, 468, yy - n, n + .6); yy -= n; }
  part(467, 559, y - base * k * z, base * k * z + 1); if (cap) part(0, 172, y - H0 - 30 * k * z, 172 * k * z + .6);
}
function platformPic(q, x, y, w, h) { // 薄石台：短的取左右两头拼起来，长的拉宽一点
  const c = sprite('platP' + w + ',' + h, w * 3 + 12, h * 6, (d) => { const m = PICS.platform, s = h / 72 * 3, W0 = w * 3 + 12, hh = m.height * s; if (m.width * s <= W0) { d.drawImage(m, 0, 0, W0, hh); return; }
    d.drawImage(m, W0 - m.width * s, 0, m.width * s, hh); d.globalCompositeOperation = 'destination-in'; const f = d.createLinearGradient(W0 / 2 - 24, 0, W0 / 2 + 24, 0); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); d.fillStyle = f; d.fillRect(0, 0, W0, h * 6);
    d.globalCompositeOperation = 'destination-over'; d.drawImage(m, 0, 0, (W0 / 2 + 24) / s, m.height, 0, 0, W0 / 2 + 24, hh); });
  q.drawImage(c, x - 2, y - 18 * h / 72, w + 4, h * 2);
}
