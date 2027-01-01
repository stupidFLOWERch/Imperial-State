// ---------- 主角动画：图片版 ----------
// assets/hero/hero.webp 是切好的图集，贴图 2 像素 = 游戏 1 单位。每帧：[x, y, 宽, 高, 锚点x, 锚点y, 头比锚点偏右多少, 头顶比脚高多少（负数），有伸手的帧再加：拳头x, 拳头y]，锚点在脚底
// 图没载入时 heroOn() 是 false，自动用回 hero-art.js 里代码画的主角
const HF = {id0:[1237,1,155,193,80.9,184.0,0.0,-89.0,28,-14.5],id1:[1394,1,158,193,82.5,184.0,0.0,-89.0,28,-14.5],id2:[1554,1,159,193,82.9,184.0,0.0,-89.0,28,-14.5],id3:[621,225,156,192,79.7,184.0,0.0,-89.5,28,-14.5],id4:[1094,225,163,191,85.3,182.0,0.0,-88.5,28,-14.5],id5:[779,225,162,192,85.2,183.0,0.0,-88.5,28,-14.5],id6:[1715,1,156,193,79.4,184.0,0.0,-89.0,28,-14.5],id7:[1873,1,158,193,80.3,184.0,0.0,-89.0,28,-14.5],run2:[896,1,187,194,105.4,185.0,8.0,-89.5,20.6,-27.2],turnL0:[148,420,161,190,89.3,182.0,0.0,-88.0,15.6,-19.0],turnL1:[1259,225,152,191,80.2,183.0,0.0,-89.0],turnL2:[1413,225,148,191,76.5,182.0,0.0,-88.0],turnR3:[1563,225,145,191,78.7,182.0,0.0,-88.0,18.6,-19.0],turnR0:[311,420,142,190,67.9,181.0,0.0,-87.5,-23.1,-19.5],turnR1:[1710,225,150,191,72.3,183.0,0.0,-88.5],turnR2:[455,420,151,190,75.1,182.0,0.0,-88.0],turnL3:[1862,225,155,191,70.0,182.0,0.0,-88.5,-23.7,-18.1],atk1:[943,225,149,192,78.9,182.0,-2.0,-87.5,22.5,-22.8],atk2:[608,420,150,190,83.4,180.0,-0.6,-86.0,21.7,-22.1],atk3:[760,420,159,190,80.4,180.0,-1.2,-86.0,29.4,-28.2],atk4:[1082,613,153,186,81.4,176.0,-1.5,-84.5,27.1,-25.2],atk5:[921,420,152,190,81.3,180.0,-1.9,-87.0,20,-14.5],up1:[341,803,160,182,86.2,172.0,-4.6,-82.0,27.9,-42.9],up2:[1237,613,158,184,85.9,174.0,-4.7,-83.5,27.3,-46.1],up3:[1397,613,152,184,83.5,175.0,-5.3,-84.5,25.0,-50.1],up4:[503,803,149,182,82.2,171.0,-3.9,-82.0,23.6,-36.7],up5:[1,225,150,193,84.6,182.0,-4.2,-87.5,23,-14.5],dn2:[654,803,179,182,105.3,172.0,0.0,-82.5,3.7,-14.7],dn3:[1551,613,182,184,107.5,169.3,0.0,-81.2,5.4,-3.3],dn4:[1381,420,182,189,107.4,167.8,0.0,-80.4,-5.3,0.3],dn5:[1735,613,178,184,103.7,174.0,0.0,-83.5,4.5,-16.4],hurt1:[1565,420,149,189,80.6,178.0,-2.9,-85.5,21.8,-23.9],hurt2:[1846,803,161,178,93.6,168.0,-8.6,-80.5,23.1,-34.4],hurt3:[1075,420,155,190,84.6,180.0,-3.7,-86.0,24,-14],heal1:[1,420,145,191,73.0,182.0,0.0,-88.0],heal2:[153,225,151,193,75.9,183.0,0.0,-88.5],heal4:[306,225,148,193,74.2,183.0,0.0,-88.5],heal5:[1085,1,150,194,76.3,183.0,0.0,-88.0,24,-13.5],heal3:[318,1,243,211,122.5,200.0,0.0,-87.5],jump0:[1232,420,147,190,76.6,182.0,-1.3,-88.5,17.8,-19.0],jump1:[1566,803,137,179,71.0,171.0,0.5,-83.0,20.9,-22.7],jump2:[979,803,136,181,70.6,173.0,0.7,-84.0,20.6,-22.6],jump3:[1705,803,139,179,75.2,171.0,0.1,-83.0,21.0,-21.7],jump4:[1,989,137,177,73.1,169.0,-1.1,-82.0,18.9,-18.0],jump5:[1117,803,149,181,83.1,173.0,-0.9,-84.0,16.9,-19.6],jump6:[194,803,145,183,78.5,175.0,-1.2,-85.0,17.5,-18.6],jump7:[1716,420,148,188,78.1,180.0,-1.4,-87.0,18.1,-11.2],rest0:[1866,420,147,188,72.6,180.0,0.0,-87.5,21.8,-12.3],rest1:[628,613,149,187,74.3,179.0,0.0,-87.0,24.2,-11.8],sitC:[1268,803,147,180,73.9,173.0,0.0,-84.5,28.6,-9.2],nap3:[1201,989,207,111,103.0,102.0,-13.6,-47.5],nap4:[1621,989,215,99,106.5,89.0,-15.9,-41.5],nap5:[1410,989,209,107,104.5,98.0,-14.7,-45.0],rest6:[779,613,150,187,74.7,179.0,0.0,-87.0,22.7,-9.5],rest7:[931,613,149,187,74.5,180.0,0.0,-88.0,22.1,-10.7],sitO:[1417,803,147,180,73.8,173.0,0.0,-84.5,28.6,-9.2],die0:[1,613,147,188,73.3,181.0,0.0,-88.5],die1:[835,803,142,182,70.4,175.0,0.0,-85.0],die2:[291,989,143,170,70.3,163.0,0.0,-79.0],die3:[563,1,160,209,76.2,191.4,0.0,-78.5],die4:[158,1,158,215,73.7,196.8,0.0,-63.5],die5:[1,1,155,222,60.8,203.6,0.0,-53.5],die6:[456,225,163,193,78.8,179.2,0.0,-38.5],die7:[140,989,149,174,75.0,157.4,0.0,-23.5],emo0:[725,1,169,205,71.9,198.0,0.0,-89.5,23.2,-14.3],emo2:[150,613,159,188,74.5,181.0,0.0,-87.5,23.9,-13.2],emo3:[1,803,191,184,89.8,177.0,0.0,-86.5,25.4,-12.6],emo4:[311,613,143,188,72.2,181.0,0.0,-88.0,25.7,-13.2],emo5:[456,613,170,188,71.7,181.0,0.0,-87.5,24.7,-13.2],q:[1838,989,48,65,24.0,32.5,0.1,-14.2],runU1:[628,989,193,166,111.2,186.0,8.0,-90.0,18.7,-26.1],runU2:[823,989,187,165,105.4,185.0,8.0,-89.5,20.6,-27.2],runU4:[1012,989,187,163,106.4,183.0,8.0,-88.5,20.1,-26.2],runU5:[436,989,190,167,107.9,187.0,8.0,-90.0,16.2,-24.5]};
let heroImg = null; loadPic('assets/hero/hero.webp', (m) => { heroImg = m; });
const heroOn = () => !!heroImg;
const HP = { run: 120, idle: 5, sitAfter: 9, turn: .18, land: .2, seat: 66, seatY: 43, seatOld: 36, needle: true }; // run：跑一步（换一次脚）要走多远，越大脚步越慢；idle：站着时每秒几帧，IDLE 是播放顺序（id4、id5 闭眼，大约四秒眨一次）；sitAfter：站多少秒会原地坐下；turn、land：转身和落地的秒数；seat、seatY：坐在祭坛石阶上的位置，seatOld 是老灯盏的长椅
const IDLE = [0, 1, 2, 3, 6, 7, 0, 1, 2, 3, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7];
const newSeat = () => heroOn() && (wild() || p.x < 2500) && pic('altar'); // 皇城那盏金色灯盏还是代码画的，长椅位置不同
const seatX = () => newSeat() ? HP.seat : ALTAR.seat, seatH = () => newSeat() ? HP.seatY : heroOn() ? HP.seatOld : ALTAR.seatY;
const HB = document.createElement('canvas'); HB.width = HB.height = 440;
function frame(n, dim = 0) { // 把一帧的锚点对准原点；dim 是变暗多少（血少时火会暗下去）
  const [x, y, w, h, ax, ay] = HF[n]; let s = heroImg, sx = x, sy = y;
  if (dim > .02) { const q = HB.getContext('2d'); q.globalCompositeOperation = 'copy'; q.globalAlpha = 1; q.drawImage(heroImg, x, y, w, h, 0, 0, w, h); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(48,38,58,${dim})`; q.fillRect(0, 0, w, h); s = HB; sx = sy = 0; }
  g.drawImage(s, sx, sy, w, h, -ax / 2, -ay / 2, w / 2, h / 2);
}
const GRIP = { id: [19.5, -10.6], jump7: [20.5, -12], atk5: [21, -12], up5: [23, -12.4], hurt3: [22.8, -12.8], heal5: [23.4, -11], rest0: [22, -12], rest1: [22, -11], rest6: [23, -7.6], rest7: [22.6, -8.6], sit: [22.6, -7.2], emo: [23.6, -11.6] }, gripOf = (n) => GRIP[n] || GRIP[n.slice(0, n.startsWith('id') ? 2 : 3)]; // 原图里这些帧的手只在斗篷边缘下露出一点点，位置记在这里；用代码把拳头画大一些，握住剑柄
// 跑步：上半身用图（runU 四帧，斗篷和手臂在摆），两条腿用代码画，左右交替，每一刻的位置都是连续的
const RUN = [4, 2, 1, 5], HIP = { runU1: [-16.1, 8.4], runU2: [-15.7, 7.8], runU4: [-16.7, 9.3], runU5: [-18, 7.5] }; // HIP：每帧身体左右边缘在哪，屁股要接得上
const runT = () => { const t = (p.walk / Math.PI - .5) / 2; return t - Math.floor(t); }; // 两步一圈，0 是近的脚落地，.5 是远的脚落地，和 hero.js 里的脚步声同时
const runHop = (n) => HF[n][7] + 86.6 + .7 * (1 - Math.cos((runT() - .19) * Math.PI * 4)); // 上半身抬高多少（负数是压低）：头顶保持在 86.6–88，比站着的 89 略低，跑起来才不会显得变高；踩实时最低，两脚离地时最高
function runFoot(t) { // 脚在一圈里的位置：[x, y, 抬起多少, 脚掌的角度]。前 38% 踩在地上往后走，剩下的时间抬起来收到前面
  t -= Math.floor(t); if (t < .38) { const q = t / .38; return [lerp(12, -13, q), -4.2, 0, lerp(-.12, 0, q) + clamp((q - .6) / .4, 0, 1) * .4]; }
  const u = (t - .38) / .62, e = u * u * (3 - 2 * u); return [lerp(-13, 12, e) - Math.sin(u * Math.PI * 2) * 2.5, -4.2 - Math.sin(Math.PI * u ** .8) * 5, Math.sin(Math.PI * u), lerp(.4, -.12, e) + Math.sin(Math.PI * Math.min(1, u * 1.5)) * .4];
}
function runLegs(n, dim) { // 腿型照着原图：大腿融进身体，往下收窄到脚踝，再接一个朝前的圆脚掌
  const mix = (c) => { if (dim < .02) return c; const v = parseInt(c.slice(1), 16), q = (a, b) => Math.round(lerp(a, b, dim)); return `rgb(${q(v >> 16, 48)},${q(v >> 8 & 255, 38)},${q(v & 255, 58)})`; };
  const t = runT(), hop = runHop(n), [l, r] = HIP[n], ink = mix('#48290e'), leg = (t, hx, w0, w1) => {
    const [x, y, b, tilt] = runFoot(t), fx = x - 3, fy = y + hop, ax = fx - .5 * Math.cos(tilt) + 1.4 * Math.sin(tilt), ay = fy - 1.4 * Math.cos(tilt) - .5 * Math.sin(tilt), kx = (hx + ax) / 2 + 1.6 + b * 3.4, ky = (ay - 17) / 2 - b * .6, A = [], B = [];
    for (let i = 0; i <= 10; i++) { const s = i / 10, m = 1 - s, X = m * m * hx + 2 * m * s * kx + s * s * ax, Y = m * m * -17 + 2 * m * s * ky + s * s * ay, dx = 2 * m * (kx - hx) + 2 * s * (ax - kx), dy = 2 * m * (ky + 17) + 2 * s * (ay - ky), d = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, s ** .8); A.push([X - dy / d * w, Y + dx / d * w]); B.unshift([X + dy / d * w, Y - dx / d * w]); }
    const at = (u, v) => [fx + u * Math.cos(tilt) - v * Math.sin(tilt), fy + u * Math.sin(tilt) + v * Math.cos(tilt)], P = new Path2D(); [...A, ...B].forEach(([X, Y], i) => i ? P.lineTo(X, Y) : P.moveTo(X, Y)); P.closePath(); const Q = new Path2D(); Q.moveTo(...at(-3.6, -2.6)); Q.quadraticCurveTo(...at(-4.6, 3), ...at(-1.6, 3.1)); Q.lineTo(...at(2.4, 3.1)); Q.quadraticCurveTo(...at(5.6, 2.9), ...at(5, .2)); Q.quadraticCurveTo(...at(4.4, -2.2), ...at(2.4, -3)); Q.closePath(); return [P, Q];
  };
  const far = leg(t + .5, 0, 5.4, 3), near = leg(t, -4, 6.8, 3.4), hip = P2(`M${l} -21C${l + .4} -15 -11.5 -12.6 -5 -12.2C2 -12 ${r - 1} -15 ${r} -21Z`), line = (S) => { g.strokeStyle = ink; g.lineWidth = 5.1; for (const s of S) g.stroke(s); }, fill = (S, c) => { g.fillStyle = g.strokeStyle = c; g.lineWidth = .9; for (const s of S) { g.fill(s); g.stroke(s); } };
  const skin = (a, b) => { const d = g.createLinearGradient(0, -14, 0, -1.5); d.addColorStop(0, mix(a)); d.addColorStop(.25, mix(a)); d.addColorStop(1, mix(b)); return d; };
  g.save(); g.lineCap = g.lineJoin = 'round'; line(far); fill(far, skin('#efbd78', '#e09a50')); line([hip, ...near]); fill([hip], mix('#fbe8ab')); fill(near, skin('#fbe8ab', '#f5b970')); g.restore();
}
function heldNeedle(n, F, k, dim) { // 残针画在身前，再把拳头盖回剑柄上，看起来才是握着的
  const u = .31 - p.cd, hem = gripOf(n), left = n === 'turnR0' || n === 'turnL3', x = hem ? hem[0] : F[8], y = hem ? hem[1] : F[9]; let a = hem ? .16 : .42, z = 1;
  if (p.ign && !p.ign.done) a = -.9;
  else if (p.cd > 0 && !hem) { const q = 1 - (1 - clamp(u / .05, 0, 1)) ** 3, back = clamp((u - .15) / .1, 0, 1), base = p.aim === 'up' ? -Math.PI / 2 : p.aim === 'down' ? Math.PI / 2 : 0; a = base + lerp(-1.15, .22, q) * (p.sw ? -1 : 1) + back * (p.aim === 'up' ? .5 : p.aim === 'down' ? -.5 : .3); z = 1.12; }
  if (p.np && p.np.hang) z = clamp(1 - (p.sy || 0) * 1.9, .02, 1); /* 坐上去时顺手把针收起来 */ else if (/^run/.test(n)) a = -.035; /* 跑步和冲刺：剑水平朝前（抵消身体前倾） */ else if (/^jump/.test(n)) a = p.vy < 0 ? .1 : .5;
  g.save(); g.translate(x, y); if (left) g.scale(-1, 1); g.rotate(a); g.scale(z, z); if (hem) g.translate(6, 0); needle(k); g.restore();
  if (hem) { // 拳头的上缘压在斗篷下面，看起来是从斗篷里伸出来的
    g.save(); g.translate(x, y); g.rotate(.25); g.lineCap = g.lineJoin = 'round'; el(0, 0, 4.7, 4.3, '#fbe3a6', '#48290e', 2.2); el(-.6, -1.2, 2.6, 1.6, '#fff2c8'); g.strokeStyle = '#c98f48'; g.lineWidth = .9; g.stroke(P2('M1.4 -1.1L3.3 -.9M1.2 1.2L2.9 1.3')); if (dim > .02) el(0, 0, 5.8, 5.4, `rgba(48,38,58,${dim})`); g.restore();
    g.save(); g.beginPath(); g.moveTo(x - 12, y - 11.5); g.lineTo(x + 9, y + 2.6); g.lineTo(x + 16, y - 14); g.lineTo(x - 12, y - 22); g.closePath(); g.clip(); frame(n, dim); g.restore();
    g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.rect(3.4, -12, 60, 24); g.clip(); g.translate(6, 0); needle(k); g.restore(); // 护手和剑身再画一次，压在斗篷角前面
  }
  else { g.save(); g.beginPath(); g.arc(x, y, 6, 0, TAU); g.clip(); frame(n, dim); g.restore(); }
}
function emote() { // 站着时的表情，-1 是照常待机：0 吃惊、2 开心、3 得到东西、4 疑问、5 沉默
  if (mode === 'talk' && talk) { const s = lineOf(talk).s; return talk.who === '？？？' || /[？?]/.test(s) ? 4 : /…/.test(s) || talk.who === '皇宫大门' ? 5 : -1; }
  if (T - gaspT < STARE.face) return 0; if (p.ign && p.ign.done) return 2; if (banner && banner.t > 3.2) return 3; if (mutter && !mutter.i && mutter.t < .9) return 0; return -1;
}
function heroFrame(run) { // 现在该用哪一帧；第二项 true 表示不跟着 dir 翻面
  const at = (u, ...a) => { for (let i = 0; i < a.length; i += 2) if (u < a[i + 1]) return a[i]; return a[a.length - 2]; }, np = p.np, still = p.ground && Math.abs(p.vx) < 40;
  if (mode === 'dead') return ['die' + Math.min(7, Math.floor(deadT / .14))];
  if (np && p.faint) { if (np.lie > .5) return ['nap' + [3, 4, 5, 4][Math.floor(T * 1.6) % 4], false, true]; if (np.lie > .1) return ['sitC']; if (np.sit > .5) return np.e === 'sleep' ? ['sitC'] : ['sitO', false, np.look < -.4]; if (np.sit > .05) return [np.sit > .25 ? 'rest6' : 'rest7']; return ['id0']; }
  if (np && np.hang) return seatFrame(at);
  if (p.inv > .92 && p.inv <= 1.3 && mode === 'play') return [at(1.3 - p.inv, 'hurt1', .1, 'hurt2', .26, 'hurt3', 1)];
  const u = .31 - p.cd; if (p.cd > 0 && (p.atk > 0 || !run && p.ground === (p.aim !== 'down'))) return [p.aim === 'up' ? at(u, 'up1', .035, 'up3', .14, 'up2', .19, 'up4', .25, 'up5', 1) : p.aim === 'down' ? at(u, 'dn2', .025, 'dn3', .055, 'dn4', .2, 'dn5', 1) : at(u, 'atk1', .035, 'atk3', .14, 'atk4', .19, 'atk2', .25, 'atk5', 1)];
  if (p.heal) return [p.heal < .4 ? 'heal1' : 'heal2']; const h = T - p.hl; if (h < 1 && still) return [at(h, 'heal3', .45, 'heal4', .7, 'heal5', 1)];
  if (p.dash > 0) return ['run2'];
  if (!p.ground) return ['jump' + (p.wind > 0 ? 3 : p.vy < -560 ? 1 : p.vy < -170 ? 2 : p.vy < 200 ? 3 : 4)];
  if (T - p.tt < HP.turn) return ['turn' + (p.dir < 0 ? 'L' : 'R') + Math.min(3, Math.floor((T - p.tt) / HP.turn * 4)), true];
  if (run) return ['runU' + RUN[Math.floor(runT() * 4)]];
  if (T - p.ld < HP.land) return ['jump' + (5 + Math.min(2, Math.floor((T - p.ld) / HP.land * 3)))]; if (p.ign && !p.ign.done) return ['atk3'];
  const e = emote(); if (e >= 0) return ['emo' + e]; const w = T - (p.still || T); if (w > HP.sitAfter) return [w % 4 < 3.82 ? 'sitO' : 'sitC'];
  return ['id' + IDLE[Math.floor((T - (p.still || 0)) * HP.idle) % IDLE.length]];
}
function seatFrame(at) { // 坐上长椅：微蹲 → 起跳 → 落下 → 坐好；起身：滑下来 → 站稳。进度在 altar.js 的 seatStep
  const z = p.dz || 0, y = p.sy || 0, u = p.sp || 0; if (z >= .5) return ['nap' + [3, 4, 5, 4][Math.floor(T * 1.6) % 4]]; if (z > 0) return ['sitC'];
  if (!p.sit) return [y > .8 ? 'sitO' : y > .3 ? 'jump3' : y > .08 ? 'jump4' : 'jump6'];
  if (u < SEAT.crouch) return T - p.tt < HP.turn ? ['turnR' + Math.min(3, Math.floor((T - p.tt) / HP.turn * 4)), true] : ['jump7'];
  if (u < SEAT.land) return [y < .45 ? 'jump1' : y < .8 ? 'jump3' : 'jump4']; if (u < SEAT.land + .3) return ['sitO'];
  return [p.rest || T - (p.fin ?? -9) < 1.4 || T % 3.4 < .16 ? 'sitC' : 'sitO'];
}
function heroWatch() { // 记下转身、落地、站定的时刻，给上面挑帧用
  if (p.pd !== p.dir) { if (p.pd && p.ground && p.pg && !p.sit && !p.faint && !p.ign && mode === 'play') p.tt = T; p.pd = p.dir; }
  if (p.ground && !p.pg && p.pv > 300) p.ld = T; p.pg = p.ground; p.pv = p.vy;
  if (!(p.ground && Math.abs(p.vx) < 5 && !p.cd && !p.heal && !p.sit && !p.ign && !p.faint && p.inv <= 0 && mode === 'play')) p.still = 0; else if (!p.still) p.still = T;
  p.tt ??= -9; p.ld ??= -9; if (p.tt > T) p.tt = -9; if (p.ld > T) p.ld = -9;
}
function heroPic(run) { // 原点在脚底中间，已经按 dir 翻好面
  p.ck = save.crack ? 1 : (p.ck || 0) < .01 ? 0 : lerp(p.ck, 0, .07); const cl = p.cl = lerp(p.cl || 0, Math.min(900, Math.abs(p.vx)), .14), op = p.op = lerp(p.op || 0, p.bloom > 0 && T - p.hl > 1 ? 1 : 0, .16), k = p.k = lerp(p.k ?? 1, lightK(), .08), np = p.np, dead = mode === 'dead';
  const w = p.fw = lerp(p.fw || 0, p.wind > 0 && !p.ground ? 1 : 0, .1); if (mode === 'play') heroBits(cl, p.wind > 0 && w > .4); heroWatch();
  const [n, abs, back] = heroFrame(run), lying = /^nap[345]$/.test(n), F = HF[n], hx = F[6] * (back ? -1 : 1), hy = F[7] + 34;
  if (!dead) { glow(hx, hy, 86 + op * 30, '#ffb95a', (.2 + op * .2) * k + .05); glow(hx, hy, 46, '#ffe2a0', .36 * k); if (p.ground && !(p.sy > .01)) { g.save(); g.scale(1, .24); glow(2, 0, 34, '#ffc45e', .5 * k); g.restore(); } }
  if (!dead && !p.ground) flyWings(-9, -33, (T - (p.wg ?? -9)) / .5);
  const sword = HP.needle && !dead && F[8] !== undefined && !(np && (np.blade || np.hang && p.faint)) && !p.heal && !/^heal[1-4]/.test(n), dim = dead ? 0 : (1 - k) * .55;
  g.save(); if (np && np.hang && !p.faint) g.rotate(np.rot * (p.dz > 0 ? -.5 : .3)); if (abs) g.scale(p.dir, 1); if (back) g.scale(-1, 1); if (!run && p.ground && !lying && !dead) { const b = Math.sin(T * 2.2) * .008; g.scale(1 - b, 1 + b); } if (w > .05) g.rotate(Math.sin(T * 2.4) * .07 * w);
  if (lying && !p.faint) { g.translate(-12, 0); g.scale(.88, .88); } if (/^runU/.test(n)) { g.translate(0, -runHop(n)); runLegs(n, dim); } frame(n, dim); if (sword) heldNeedle(n, F, k, dim);
  if (p.ck > .02 && !lying && !dead && !/^(turn|up[1-4])/.test(n)) { g.translate(F[6], F[7] + 57); g.globalAlpha *= p.ck; for (const [lw, c] of [[3.6, 'rgba(255,214,120,.6)'], [1.5, '#4d2a12']]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.stroke(P2('M13 -36L10.6 -31.6L15.6 -28.4L13 -24M15.6 -28.4L20.6 -27M16.8 -15.6L13.4 -17L14.6 -19.6')); } }
  g.restore(); if (n === 'emo4') { const q = HF.q; g.save(); g.translate(30, -84 + Math.sin(T * 4) * 1.5); g.scale(p.dir, 1); g.drawImage(heroImg, q[0], q[1], q[2], q[3], -q[2] / 4, -q[3] / 4, q[2] / 2, q[3] / 2); g.restore(); } // 问号不能跟着翻面
  if (lying && !p.faint) for (let i = 0; i < 2; i++) { const q = (T * .3 + i / 2) % 1; g.save(); g.globalAlpha = Math.sin(q * Math.PI) * .8; g.scale(p.dir, 1); text('z', p.dir * (-30 - q * 12), -48 - q * 26, 12 + q * 6, '#ffe6a6'); g.restore(); }
  if (p.faint && np && np.lie > .5) { const u = p.wake, f = clamp((u - .3) / .48, 0, 1) ** 2, X = lerp(26 + Math.sin(T * 1.1) * 3, hx, f), Y = lerp(-74 + Math.sin(T * 1.9) * 3, hy + 6, f); glow(X, Y, 30, '#ffb84e', .6); flame(X, Y, .62 * (1 - clamp((u - .78) / .2, 0, 1))); if (u > .5) glow(hx, hy, 74, '#fff0c0', clamp((u - .5) / .3, 0, 1) * .85); } // 开场：火种飘在外面，醒来才落回头里
  if (np && np.e && np.lie > 0 && np.lie <= .5) glow(0, -40, 90, '#fff0c0', np.lie * 1.5); windLights(w);
}
