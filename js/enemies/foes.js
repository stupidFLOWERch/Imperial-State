// ---------- 小怪 ----------
const unseen = () => p.hid > 0 || doors > 0; // 小怪看不到你：正在休息，或正在打 boss
function shoo(x0, x1) { // boss 关的门一关：跟进来的小怪回自己的地方，飞在半空的枪和箭也清掉
  shots = []; volley = [];
  for (const e of foes) { if (e.k === 'jar' || e.hx === undefined) continue; e.mad = 0; e.on = false; if (e.x + e.w > x0 - 60 && e.x < x1 + 60) { puff(e.x + e.w / 2, e.y + e.h / 2, 12, '#c5d6cf', 180, .6); Object.assign(e, { x: e.hx, y: e.hy, vx: 0, vy: 0, kb: 0, s: 'walk', t: 0 }); } }
}
function enemies(dt) {
  backStep();
  const hid = unseen(); // 不追、不打
  for (const e of foes) {
    if (hid) { e.mad = 0; if (['wind', 'aim', 'call', 'throw'].includes(e.s)) { e.s = 'walk'; e.t = 0; } } // 正要出手的也停下来
    e.t += dt; e.fl = Math.max(0, e.fl - dt); e.kb = lerp(e.kb, 0, 1 - Math.exp(-9 * dt));
    const dx = p.x + 17 - (e.x + e.w / 2), dy = p.y + 30 - (e.y + e.h / 2);
    if (CKIND[e.k]) { if (camp()) campFoe(e, dt); } else if (e.k !== 'crawl' && e.k !== 'fly') wildFoe(e, dt);
    else if (e.k === 'crawl') {
      if (e.s === 'walk') { e.vx = e.dir * 62; if (!hid && Math.abs(dx) < 260 && Math.abs(dy) < 70 && e.t > 1) { e.s = 'wind'; e.t = 0; e.dir = Math.sign(dx) || 1; } }
      else if (e.s === 'wind') { e.vx = 0; if (e.t > .45) { e.s = 'roll'; e.t = 0; } }
      else { e.vx = e.dir * 330; if (e.t > .85) { e.s = 'walk'; e.t = 0; } }
      e.x += (e.vx + e.kb) * dt; if (e.x < e.a) { e.x = e.a; e.dir = 1; } if (e.x + e.w > e.b) { e.x = e.b - e.w; e.dir = -1; }
    } else {
      const on = !hid && Math.hypot(dx, dy) < 370; const tx = on ? dx : e.hx - e.x, ty = on ? dy : e.hy - e.y, d = Math.hypot(tx, ty) || 1, sp = on ? 150 : Math.min(90, d);
      e.vx = lerp(e.vx, tx / d * sp, 2.5 * dt); e.vy = lerp(e.vy, ty / d * sp, 2.5 * dt); if (dx) e.dir = Math.sign(dx);
      e.x += (e.vx + e.kb) * dt; e.y += (e.vy + Math.sin(e.t * 4) * 34) * dt;
    }
    if (e.k !== 'jar' && !doors && hitR(p, { x: e.x + 6, y: e.y + 6, w: e.w - 12, h: e.h - 8 })) { if (hid) p.hid = Math.max(p.hid, .3); hurt(e.x + e.w / 2); } // 保护快结束时怪还贴在身上：等它离开
  }
}

