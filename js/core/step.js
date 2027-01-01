function step(dt) {
  for (const f of fx) f.t += dt; fx = fx.filter((f) => f.t < f.l); kx *= Math.exp(-16 * dt); ky *= Math.exp(-16 * dt); if (stop <= 0 && slow > 0) { slow -= dt; dt *= .3; }
  hum(mode === 'play' && p.heal > 0); zoom = lerp(zoom, mode === 'play' && p.heal && !calm.matches ? 1 + .07 * p.heal / .85 : 1, 1 - Math.exp(-9 * dt)); p.pop = Math.max(0, (p.pop || 0) - dt); p.bloom = Math.max(0, (p.bloom || 0) - dt);
  for (const m of motes) m.t += dt; motes = motes.filter((m) => m.t < .38);
  T += dt; if (wild()) liftStep(); fade = Math.max(0, fade - dt * 2.5); shake = Math.max(0, shake - dt * 50);
  if (banner && (banner.t -= dt) <= 0) banner = null; if (note && (note.t -= dt) <= 0) note = null;
  if (learn && mode === 'play') { mode = 'learn'; clear(); }
  if (mode === 'play') {
    save.sec += dt;
    if (P.pause) { openMenu(); clear(); return; } if (P.map) { openMap(); return; }
    if (stop > 0) { stop -= dt; if (P.jump) p.buf = .12; delete P.jump; return; }
    if (boss.s === 'intro' || beast.s === 'intro') { K.left = K.right = false; delete P.jump; delete P.atk; delete P.dash; }
    if (after > 0 && (after -= dt / .3 * (slow > 0 ? 1 : .3)) <= 0) { mode = 'talk'; clear(); return; }
    if (!p.faint) altarStep(dt); if (p.faint) faintStep(dt); else hero(dt); if (mode === 'play') { enemies(dt); if (camp()) { bossStep(dt); campStep(dt); } wildStep(dt); interact(); restStep(dt); mutterStep(dt); signStep(dt); lostStep(); atkTipStep(dt); onceStep(dt); }
    for (const w of waves) { w.x += w.d * 430 * dt; if (hitR(p, { x: w.x + 6, y: w.y + 14, w: 28, h: 36 })) hurt(w.x + 20); } waves = waves.filter((w) => w.x > AL && w.x + 40 < AR);
    for (const c of coins) { c.t += dt; c.vy += 1400 * dt; const d = Math.hypot(p.x - c.x, p.y + 30 - c.y); if (c.t > .5 && d < 130) { c.x += (p.x + 10 - c.x) * 9 * dt; c.y += (p.y + 30 - c.y) * 9 * dt; c.vy = 0; } else { const m = move(c, c.vx * dt, c.vy * dt); if (m.g) c.vx *= .8; } if (c.t > .3 && d < 40) { c.got = true; save.coins++; sfx(900, 1300, .07, 'sine', .05); } if (c.y > 2800) c.got = true; }
    coins = coins.filter((c) => !c.got);
    orb = save.dash || wild() ? null : DASHAT; // 冲刺的光团在光明皇城，拿过就没有了
    if (orb && Math.hypot(p.x + 17 - orb.x, p.y + 30 - orb.y) < 60) { puff(orb.x, orb.y, 40, '#ffe9b0', 380, 1); orb = null; save.dash = true; store(); banner = { n: '圣辉冲刺', s: '化成一道光向前冲。按 {dash}，空中也能用', t: 5 }; say('裂开的墙，现在也许撞得开了', 7); sfx(440, 1320, .8); }
    const z = zoneAt(p.x); if (z !== zone && !p.faint && !(haven() && p.y > 850)) { /* 开场地区的楼下不换地名，走回楼上才显示 */ zone = z; if (!save.seen[z]) { save.seen[z] = true; store(); } if (!banner) banner = { n: ZONES[z].n, s: ZONES[z].s, t: 3 }; }
  } else if (mode === 'learn') learnStep(dt);
  else if (mode === 'map') mapStep(dt);
  else if (mode === 'talk') { talk.wait -= dt; typeStep(dt); if (talk.wait <= 0 && (P.use || P.atk || P.jump)) { if (talk.n < lineOf(talk).s.length) { talk.n = 1e3; clear(); return; } talk.i++; talk.n = 0; sfx(500, 420, .06, 'sine', .05); if (talk.i >= talk.l.length) { const e = talk.end; talk = null; mode = e ? 'end' : 'play'; if (e) deadT = 0; } } }
  else if (mode === 'dead') { deadT += dt; if (heroOn() && !SPIKE.some((s) => hitR(p, R(s))) && p.y < (wild() ? 2800 : 1500)) { p.vy = Math.min(p.vy + 2400 * dt, 1000); move(p, 0, p.vy * dt); } if (deadT > 1.7) { spawn(); mode = 'play'; fade = 1; if (lostSay) say(lostSay, 5); } }
  else if (mode === 'end') { deadT += dt; if (deadT > 1.2 && (P.use || P.atk || P.jump)) { save.bench = 'hut'; store(); spawn(); mode = 'play'; fade = 1; } }
  if (mode !== 'map') { prints = prints.filter((q) => (q.t -= dt) > 0); for (const b of bits) { b.t -= dt; b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .96; b.vy *= .96; if (b.ay) b.vy += b.ay * dt; } bits = bits.filter((b) => b.t > 0); }
  let tx = p.x + 17 + p.dir * 70 - W / 2, ty = clamp(p.y - 440, -160, 345); if (K.down && p.ground && mode === 'play') ty += 90;
  if (wild()) ty = clamp(p.y - 440 + (K.down && p.ground && mode === 'play' ? 90 : 0), -1000, 1740);
  if (doors === 2) { const mid = (AL2 + AR2) / 2 - W / 2; tx = W > 1180 ? mid : clamp(tx, AL2 - 60, AR2 + 60 - W); }
  else if (doors) { const mid = (AL + AR) / 2 - W / 2; tx = W > 1080 ? mid : clamp(tx, AL - 60, AR + 60 - W); }
  tx = haven() ? clamp(tx, HX - 60, HX + HEND - W) : camp() ? clamp(tx, CX, CX + CEND - W) : wild() ? clamp(tx, WX - 160, WX + WEND - W) : clamp(tx, -1560, 6260 - W); cam.x = lerp(cam.x, tx, 1 - Math.exp(-5 * dt)); cam.y = lerp(cam.y, ty, 1 - Math.exp(-5 * dt)); clear();
}
const clear = () => { for (const k in P) delete P[k]; };

