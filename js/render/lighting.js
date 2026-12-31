const FIRESPOT = [[WX + 640, 900, 'lamp1'], [WX + 3420, 560, 'ring'], [WX + 5080, 1960, 'deep'], [WX + 9900, 300, 'gate']];
const fireOn = (f) => lampOn(f[2]), onView = (x, m = 500) => x > cam.x - m && x < cam.x + W + m;
const pulse = (L, s = 0) => calm.matches ? 1 : L.speed > 8 ? 1 + L.breathe * Math.sin(T * L.speed + s) * Math.sin(T * L.speed * .67 + s * .7) : 1 + L.breathe * (Math.sin(T * L.speed + s) * .75 + Math.sin(T * L.speed * 2.7 + s) * .25);
function lights() { // 这一帧画面里的光源：[种类, x, y, 强度, 大小]
  const L = []; if (!(mode === 'menu' && title) && mode !== 'dead') L.push([LIGHT.hero, p.x + 17, p.y, .35 + .65 * (p.k ?? 1), 1]);
  if (wild()) { for (const f of FIRESPOT) if (fireOn(f) && onView(f[0])) L.push([LIGHT.fire, f[0], f[1], lampK(f[2]) * .85, 1]); for (const f of FIRES) if (save[f.k] && onView(f.x)) L.push([LIGHT.torch, f.x, f.y, 1, 1]); if (camp()) campLights(L); }
  if (save.lost && onView(save.lost.x, 100)) L.push([LIGHT.shard, save.lost.x, save.lost.y - 12, 1, 1.5]); for (const k of coins) if (onView(k.x, 60)) L.push([LIGHT.shard, k.x + 7, k.y + 17, .7, .6]); return L;
}
function lightLayer(world) { // 先盖一层冷色，再在光源处挖开，最后用 lighter 叠上暖光
  const L = lights(), z = 4;
  if (wild()) {
    const c = sprite('ambient' + W, Math.ceil(W / z), Math.ceil(H / z), () => {}), q = c.getContext('2d'), M = world(1 / z); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'copy'; q.globalAlpha = 1; q.fillStyle = LIGHT.ambient.color; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'destination-out'; q.setTransform(...M);
    glow(-1e5, -1e5, 1, '#ffffff', 0); for (const [l, x, y, a, s] of L) { const r = l.haloR * s * pulse(l, x) * 1.1; q.globalAlpha = l.hole * a; q.drawImage(SPR['#ffffff'], x - r, y + l.y * s - r, r * 2, r * 2); }
    g.globalAlpha = LIGHT.ambient.alpha; g.drawImage(c, 0, 0, W, H); g.globalAlpha = 1;
  }
  g.save(); g.setTransform(...world(S)); g.globalCompositeOperation = 'lighter';
  for (const [l, x, y, a, s] of L) { const k = pulse(l, x), f = l.speed > 8 ? k : 1; glow(x, y + l.y * s, l.haloR * s * k, l.halo, l.haloA * a * f); glow(x, y + l.y * s, l.coreR * s * k, l.core, l.coreA * a * f); }
  if (wild()) for (const [k, x, y, u, v] of DECO) if (k === 'gem' && onView(x, 260) && y > cam.y - 200 && y < cam.y + H + 200) { const b = 1 + Math.sin(T * 1.1 + x) * .06; glow(x, y - u * .5, u * PROP.gemR * b, v ? PROP.gemViolet : PROP.gemCold, PROP.gemA); glow(x, y - u * .5, u * .8, '#eefaff', PROP.gemA * .3); }
  if (wild()) { if (!save.dj) glow(SHRINE[0], SHRINE[1] - 20, 300, '#8f7a40', .5); } else { glow(270, 786, 190 * pulse(LIGHT.fire), '#a07a30', .5 * lampK('hut')); glow(4680, 786, 220 * pulse(LIGHT.fire, 2), '#a07a30', .6 * lampK('lamp')); } g.restore();
}
function rimLight(a, x, y) { // 靠近火的东西，朝火的那一边泛暖光。a 是以 (x, y) 为原点的形状
  if (!wild()) return; const f = FIRESPOT.find((f) => fireOn(f) && Math.hypot(f[0] - x, f[1] - y) < LIGHT.rim.range + 60); if (!f) return; const R = LIGHT.rim, k = pulse(LIGHT.fire, f[0]), fx = f[0] - x, fy = f[1] - y + LIGHT.fire.y, d = g.createRadialGradient(fx, fy, 20, fx, fy, R.range * k); d.addColorStop(0, `rgba(${R.color},1)`); d.addColorStop(.35, `rgba(${R.color},.7)`); d.addColorStop(1, `rgba(${R.color},0)`);
  g.save(); g.clip(a); g.globalCompositeOperation = 'lighter'; g.fillStyle = d; g.globalAlpha = R.fill; g.fill(a); g.globalAlpha = R.alpha; g.strokeStyle = d; g.lineWidth = R.width * 2; g.stroke(a); g.restore();
  // 背火的那一边压暗，暖边才显得有方向
  const w = g.createLinearGradient(fx > 0 ? -50 : 50, 0, fx > 0 ? 70 : -70, 0); w.addColorStop(0, 'rgba(14,24,30,.5)'); w.addColorStop(1, 'rgba(14,24,30,0)'); g.fillStyle = w; g.fill(a);
}
function fireGrass(x, y) { // 火堆旁的草叶尖泛暖光，只长在有地面的地方
  const R = LIGHT.rim.grassR; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = LIGHT.rim.grass * pulse(LIGHT.fire, x) * .9;
  g.drawImage(sprite('fgrass' + x, R * 4, 100, (q) => { q.scale(2, 2); q.translate(R, 34); q.lineCap = 'round'; const s = WSOLID.find((s) => s[1] === y && s[0] <= x && s[0] + s[2] >= x) || [x - R, y, R * 2]; for (let i = -Math.floor(R / 4); i < R / 4; i++) { const bx = i * 4 + hash(i * 2.9) * 4, wx0 = x + bx; if (wx0 < s[0] + 6 || wx0 > s[0] + s[2] - 6) continue; const f = (1 - Math.abs(bx) / R) ** 1.4, h = hash(i * 5.1 + 2), l = 5 + h * h * 19, t = (hash(i * 9.7) - .5) * 9; if (f <= 0) continue; ln(q, `rgba(255,176,80,${f * .55})`, 1.7, bx, 1, bx + t * .4, -l * .6, bx + t, -l); ln(q, `rgba(255,224,150,${f * .75})`, 1.1, bx + t * .5, -l * .65, bx + t, -l); ln(q, `rgba(255,160,70,${f * .4})`, 2, bx, -1, bx + (h - .5) * 5, 3 + h * 7); } }), x - R, y - 34, R * 2, 50); g.restore();
}
function signStep(dt) { for (const q of SIGN.list) { const d = Math.hypot(p.x + 17 - q.x, (p.y + 60 - q.y) * 1.2); q.on = d < (q.on ? SIGN.far : SIGN.near) && !p.faint; q.a = clamp((q.a || 0) + (q.on ? dt : -dt) / SIGN.fade, 0, 1); } }
function drawSigns() { // 风化石碑：平时只有刻痕里一点微光，走近才浮出文字
  for (const q of SIGN.list) { if (!onView(q.x, 260)) continue; const a = q.a * q.a * (3 - 2 * q.a);
    g.drawImage(sprite('sign', 240, 260, (c) => { c.scale(2, 2); c.translate(60, 116); c.lineCap = c.lineJoin = 'round'; const r = rng(34); c.save(); c.rotate(-.07); slab(c, -22, -84, 44, 88, r); slab(c, -27, -90, 50, 13, r); c.globalAlpha = .5; for (let i = 0; i < 9; i++) ln(c, i % 2 ? '#1E2428' : '#9aa39a', 1.1, -18 + r() * 34, -74 + r() * 66, -14 + r() * 32, -70 + r() * 66); c.globalAlpha = 1; for (const [o, w] of [['#1E2428', 4.4], ['#4b565b', 1.4]]) { ln(c, o, w, 0, -66, 0, -32); ln(c, o, w, -10, -43, 0, -31, 10, -43); } mossCap(c, -26, 22, -90, -60, 60, .5, DULL); c.restore(); slab(c, -34, -9, 22, 12, r); slab(c, 14, -7, 20, 10, r); mossCap(c, -36, 36, 2, -60, 60, .34, MOSS); }), q.x - 60, q.y - 116, 120, 130);
    const k = SIGN.glow * (.45 + .55 * a) * (.85 + Math.sin(T * 1.9) * .15); g.save(); g.globalCompositeOperation = 'lighter'; glow(q.x - 3, q.y - 48, 44, '#c98f3c', k * .55); g.globalAlpha = k; g.drawImage(sprite('signlit', 120, 140, (c) => { c.scale(2, 2); c.translate(30, 72); c.rotate(-.07); c.lineCap = c.lineJoin = 'round'; for (const [b, o, w] of [[5, '#ffb84e', 4], [0, '#ffe3a0', 1.5]]) { c.filter = b ? `blur(${b}px)` : 'none'; ln(c, o, w, 0, -66, 0, -32); ln(c, o, w, -10, -43, 0, -31, 10, -43); } }), q.x - 30, q.y - 72, 60, 70); g.restore();
    if (a > .01) tipBox(q.x, q.y - 128 - a * 8, q.s, a); }
}
