// 必须等所有地图都登记好 BENCH 以后才读存档（readSlot 在 core/state.js），不然荒原的休息处会被当成无效
slot = lastSlot() || 1; save = readSlot(slot) || fresh(); // 接着上次玩的那一个
if (HOST) { if (opt.full) HOST.postMessage('full1'); addEventListener('keydown', (e) => { if (e.code === 'F11' && !e.repeat) { opt.full = opt.full ? 0 : 1; saveOpt(); HOST.postMessage('full' + opt.full); if (mode === 'menu' && view === 'set') show('set'); } }); }
openTitle();
// 测试存档：打开 index.html?test=knight 就直接从那里开始。存在第 9 格，不碰玩家的三个存档；每次打开或刷新都重新来过
const TEST = { knight: { bench: 'camp3', lit: true, beast: true, dash: true, gate: true, lamps: ['wake', 'home', 'camp1', 'camp2', 'camp3'], seen: ZONES.map(() => true), tipMove: true, tipJump: true, tipAtk: true } }[new URLSearchParams(globalThis.location ? location.search : '').get('test')];
if (TEST) { play(9, { ...fresh(), ...TEST }); p.en = 6; for (const k of ['pointerdown', 'keydown']) addEventListener(k, audio, { once: true }); } // 浏览器要等第一次按键才准出声
let last = performance.now(), acc = 0;
function loop(t) { requestAnimationFrame(loop); /* 先排下一帧：万一某一帧画错，游戏也不会停住 */ acc += Math.min(.1, (t - last) / 1000); last = t; while (acc >= 1 / 120) { if (mode !== 'menu') step(1 / 120); else T += 1 / 120; acc -= 1 / 120; } if (mode === 'menu' && title) { zoom = calm.matches ? 1 : 1.45; cam.x = p.x + 17 - W * (innerWidth > 760 ? .7 : .5); cam.y = p.y - 410; } draw(); }
requestAnimationFrame(loop);
