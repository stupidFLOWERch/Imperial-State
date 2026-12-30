// ---------- 画面 ----------
const edge = (s, w) => s === OUT || s === INK || s === BARK ? w * EDGE.k : w; // 深色描边统一减细
function shape(f, s, w) { if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = edge(s, w || 4); g.stroke(); } }
const path = (d) => new Path2D(d);
const el = (x, y, a, b, f, s, w) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); shape(f, s, w); };
const pf = (d, f, s, w) => { if (f) { g.fillStyle = f; g.fill(d); } if (s) { g.strokeStyle = s; g.lineWidth = edge(s, w || 4); g.stroke(d); } };
const text = (s, x, y, sz, c, al = 'center', font = KAI) => { s = tr(s); g.font = '600 ' + sz + 'px ' + font; g.textAlign = al; g.fillStyle = c; g.fillText(s, x, y); };
const ART = {
  body: path('M-17 -26Q-26 -6 -21 0H21Q26 -6 17 -26Z'), head: path('M0 -66Q31 -62 28 -38Q24 -20 0 -20Q-24 -20 -28 -38Q-31 -62 0 -66Z'),
  cap: path('M-30 -40Q-32 -70 0 -71Q32 -70 30 -40Q19 -54 10 -48Q0 -58 -10 -48Q-19 -54 -30 -40Z'), leaf: path('M0 -70Q-4 -82 11 -83Q13 -73 0 -70Z'),
  thorn: path('M0 -27L7 -18L20 -22L20 -9L31 -2L23 8L28 21L14 22L7 31L0 26L-7 31L-14 22L-28 21L-23 8L-31 -2L-20 -9L-20 -22L-7 -18Z'),
  bud: path('M0 15Q-13 9 -12 -7L-5 -2L0 -17L5 -2L12 -7Q13 9 0 15Z'), jar: path('M-19 -22Q-32 -12 -31 8Q-30 34 0 34Q30 34 31 8Q32 -12 19 -22Z')
};
function decor(par, col, dense, base, big) {
  const cx = cam.x * par, a = Math.floor((cx - 400) / dense), b = Math.ceil((cx + W + 400) / dense);
  for (let i = a; i <= b; i++) {
    const h1 = hash(i + par * 90), h2 = hash(i * 3.7 + par * 50), x = i * dense + h1 * dense * .6 - cx, wx = (i * dense - W / 2 + W / 2 * par) / par, z = wild() ? 4 : Math.min(3, zoneAt(wx + 0)), y = base - (cam.y - 345) * par, s = big * (.7 + h2 * .6);
    g.fillStyle = g.strokeStyle = col; g.lineCap = 'round';
    if (z === 1) { g.beginPath(); g.moveTo(x - 26 * s, y + 200); g.quadraticCurveTo(x - 4 * s, y - 120 * s, x - 14 * s, y - 330 * s); g.lineTo(x + 16 * s, y - 330 * s); g.quadraticCurveTo(x + 10 * s, y - 120 * s, x + 34 * s, y + 200); g.fill(); g.beginPath(); g.moveTo(x - 150 * s, y - 300 * s); g.quadraticCurveTo(x - 120 * s, y - 450 * s, x, y - 455 * s); g.quadraticCurveTo(x + 125 * s, y - 450 * s, x + 150 * s, y - 300 * s); g.quadraticCurveTo(x, y - 345 * s, x - 150 * s, y - 300 * s); g.fill(); }
    else if (z === 2) { g.lineWidth = 17 * s; g.beginPath(); g.moveTo(x - 130 * s, y + 200); g.bezierCurveTo(x - 170 * s, y - 480 * s, x + 150 * s, y - 520 * s, x + 120 * s, y - 180 * s); g.stroke(); g.beginPath(); for (let k = 0; k < 5; k++) { const q = k / 5 * TAU; g.moveTo(x + 120 * s, y - 180 * s); g.ellipse(x + 120 * s + Math.cos(q) * 22 * s, y - 180 * s + Math.sin(q) * 22 * s, 25 * s, 25 * s, 0, 0, TAU); } for (let k = 0; k < 5; k++) { const yy = y - k * 72 * s, xx = x - 134 * s + k * 7 * s; g.moveTo(xx, yy); g.lineTo(xx - 34 * s, yy - 18 * s); g.lineTo(xx, yy - 26 * s); } g.fill(); }
    else if (z === 3) { const w = 74 * s, t = y - 330 * s; g.beginPath(); g.moveTo(x - w, y + 200); g.lineTo(x - w, t); g.quadraticCurveTo(x - w * .3, t - 60 * s, x, t - 190 * s); g.quadraticCurveTo(x + w * .3, t - 60 * s, x + w, t); g.lineTo(x + w, y + 200); g.fill(); g.fillRect(x + w, y - 150 * s, 160 * s, 360); g.globalAlpha *= .22; g.fillStyle = '#ffe2a0'; for (const k of [0, 1]) { g.beginPath(); g.ellipse(x, t + (60 + k * 110) * s, 13 * s, 27 * s, 0, 0, TAU); g.fill(); } g.globalAlpha /= .22; }
    else { g.beginPath(); g.moveTo(x - 90 * s, -10); g.quadraticCurveTo(x, 40, x + 10 * s, 330 * s); g.quadraticCurveTo(x + 40 * s, 60, x + 110 * s, -10); g.moveTo(x - 140 * s, y + 200); g.quadraticCurveTo(x - 20 * s, y, x, y - 230 * s); g.quadraticCurveTo(x + 40 * s, y, x + 130 * s, y + 200); g.fill(); }
  }
}
function terrain(c) {
  for (const s of SOLID) {
    const [x, y, w, h] = s; if (x > cam.x + W + 40 || x + w < cam.x - 40) continue; const thin = h < 60;
    g.beginPath();
    if (thin) { g.moveTo(x, y); g.lineTo(x + w, y); g.quadraticCurveTo(x + w - 6, y + 32, x + w * .68, y + 30); g.quadraticCurveTo(x + w * .5, y + 58, x + w * .32, y + 30); g.quadraticCurveTo(x + 6, y + 32, x, y); } else g.rect(x, y, w, h);
    g.fillStyle = INK; g.fill();
    if (y < 0 || s[4]) continue; g.strokeStyle = c[5]; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + 2, y + 1); g.lineTo(x + w - 2, y + 1); g.stroke();
    const z = zoneAt(x + w / 2); g.lineWidth = 3; g.beginPath(); const a = Math.max(0, Math.floor((cam.x - x) / 17)), b = Math.min(w / 17, (cam.x + W - x) / 17);
    for (let i = a; i < b; i++) { const q = hash(x + i), px = x + i * 17 + 6; if (z === 3) { if (i % 6 === 0 && !thin) { g.moveTo(px, y + 14); g.lineTo(px + 70, y + 14); } continue; } const l = 6 + q * 15, sway = Math.sin(T * 1.6 + px * .02) * 3; g.moveTo(px, y); g.quadraticCurveTo(px, y - l * .6, px + (q - .5) * 12 + sway, y - l); }
    g.stroke();
  }
  for (const s of SPIKE) { if (s[0] > cam.x + W || s[0] + s[2] < cam.x) continue; g.fillStyle = c[3]; g.strokeStyle = c[5]; g.lineWidth = 2.5; g.beginPath(); for (let x = s[0]; x < s[0] + s[2] - 4; x += 26) { g.moveTo(x, s[1] + s[3]); g.quadraticCurveTo(x + 12, s[1] + 20, x + 13, s[1] - hash(x) * 14); g.quadraticCurveTo(x + 15, s[1] + 20, x + 28, s[1] + s[3]); } g.fill(); g.stroke(); }
  g.fillStyle = INK; g.fillRect(-1120, 1358, 590, 500); g.fillRect(2000, 1048, 700, 500); g.fillRect(3300, 1048, 400, 500); g.fillRect(WX + 1600, 1048, 500, 590);
  for (const f of FLOWER) { const q = clamp(1 - (T - (f[2] || -9)) * 3, 0, 1), y = f[1] + 12 + Math.sin(q * 9) * 10 * q; g.strokeStyle = '#4b7a5c'; g.lineWidth = 8; g.beginPath(); g.moveTo(f[0], 1050); g.quadraticCurveTo(f[0] + 20, 950, f[0], y); g.stroke(); for (let i = 0; i < 5; i++) el(f[0] + (i - 2) * 20, y - Math.abs(i - 2) * -4, 17, 13, '#f294ab', INK, 3); el(f[0], y - 4, 21, 9, '#ffe08a', INK, 3); }
}
function granny(x, y) { g.save(); g.translate(x, y + Math.sin(T * 2) * 1.5); pf(path('M-26 -50Q-38 0 0 0Q38 0 26 -50Z'), '#d9b28c', INK, 4); pf(path('M-38 -62L-38 -92L-14 -80ZM38 -62L38 -92L14 -80Z'), '#d9b28c', INK, 4); pf(path('M-48 -46Q-42 -88 0 -89Q42 -88 48 -46Q0 -34 -48 -46Z'), '#c95a72', INK, 4); el(-20, -66, 7, 5, '#efe0c8'); el(12, -74, 8, 5, '#efe0c8'); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(-10, -24, 5, Math.PI, 0); g.moveTo(5, -24); g.arc(10, -24, 5, Math.PI, 0); g.moveTo(-3, -15); g.quadraticCurveTo(0, -12, 3, -15); g.moveTo(-26, -20); g.lineTo(-40, -23); g.moveTo(26, -20); g.lineTo(40, -23); g.stroke(); g.restore(); }
function props() {
  // 蘑菇小屋
  g.save(); g.translate(96, 900); pf(path('M-46 0Q-32 -60 -42 -104H44Q34 -60 52 0Z'), '#e8dcc4', INK, 5); pf(path('M-17 0V-42Q0 -68 17 -42V0Z'), '#ffcf72', INK, 4); pf(path('M-108 -96Q-90 -212 0 -214Q88 -210 102 -98Q-2 -70 -108 -96Z'), '#c95a72', INK, 5); for (const q of [[-46, -146, 17, 13], [18, -174, 20, 14], [60, -122, 14, 11]]) el(...q, '#efe0c8'); g.restore();
  // 婆婆
  granny(520, 900);
  // 皇城拱门、路灯、大门
  g.save(); g.translate(4520, 900); g.strokeStyle = '#171520'; g.lineWidth = 46; g.beginPath(); g.moveTo(-60, 0); g.lineTo(-60, -230); g.quadraticCurveTo(20, -400, 100, -230); g.lineTo(100, 0); g.stroke(); g.strokeStyle = '#a98a4c'; g.lineWidth = 4; g.beginPath(); g.moveTo(-36, 0); g.lineTo(-36, -226); g.quadraticCurveTo(20, -340, 76, -226); g.lineTo(76, 0); g.stroke(); g.restore();
  altar('hut', 270, 900); altar('lamp', 4680, 900, 'gold');
  g.save(); g.translate(6110, 900); pf(path('M-86 0V-250Q0 -350 90 -250V0Z'), '#3a3036', '#a98a4c', 7); g.strokeStyle = '#a98a4c'; g.lineWidth = 5; g.beginPath(); g.moveTo(2, 0); g.lineTo(2, -296); g.stroke(); g.strokeStyle = '#8d7780'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 13; i++) { const x = -70 + (i * 37) % 140, y = -30 - (i * 23) % 100; for (const k of [0, 8, 16]) { g.moveTo(x + k, y); g.lineTo(x + k - 7, y + 26); } } g.stroke(); g.restore();
  // 裂口里的眼睛
  g.save(); g.translate(-1390, 900); pf(path('M-96 0Q-104 -210 0 -226Q106 -206 98 0Z'), '#05040c', '#6e5cad', 5); const bl = Math.sin(T * .9) > .97 ? .1 : 1; el(-24, -112, 15, 11 * bl, '#ffe07a'); el(24, -112, 15, 11 * bl, '#ffe07a'); el(-24, -112, 4, 10 * bl, '#05040c'); el(24, -112, 4, 10 * bl, '#05040c'); g.restore();
  // 斗技场的门
  if (doors === 1) for (const x of [AL - 40, AR]) { g.fillStyle = '#171520'; g.fillRect(x, 500, 40, 400); g.strokeStyle = '#e8c26a'; g.lineWidth = 4; for (const k of [8, 20, 32]) { g.beginPath(); g.moveTo(x + k, 500); g.lineTo(x + k, 900); g.stroke(); } }
}
