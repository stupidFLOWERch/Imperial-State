// 必须等所有地图都登记好 BENCH 以后才读存档，不然荒原的休息处会被当成无效
try { const o = JSON.parse(localStorage.getItem(SAVE)); if (o && BENCH[o.bench]) { save = { ...save, ...o, mv: 2 }; if (!o.lamps) save.lamps = o.bench === 'wake' ? [] : [o.bench]; // 旧存档：上次休息的那盏灯算点亮过
  if (!o.mv && o.lost && o.lost.x > WX + 6700) save.lost = { ...o.lost, x: o.lost.x + 4200 }; } } catch (e) {}
if (HOST) { if (opt.full) HOST.postMessage('full1'); addEventListener('keydown', (e) => { if (e.code === 'F11' && !e.repeat) { opt.full = opt.full ? 0 : 1; saveOpt(); HOST.postMessage('full' + opt.full); if (mode === 'menu' && view === 'set') show('set'); } }); }
openTitle();
let last = performance.now(), acc = 0;
function loop(t) { requestAnimationFrame(loop); /* 先排下一帧：万一某一帧画错，游戏也不会停住 */ acc += Math.min(.1, (t - last) / 1000); last = t; while (acc >= 1 / 120) { if (mode !== 'menu') step(1 / 120); else T += 1 / 120; acc -= 1 / 120; } if (mode === 'menu' && title) { zoom = calm.matches ? 1 : 1.45; cam.x = p.x + 17 - W * (innerWidth > 760 ? .7 : .5); cam.y = p.y - 410; } draw(); }
requestAnimationFrame(loop);
