// ---------- 菜单与循环 ----------
// ---------- 主页面与暂停 ----------
const HOST = globalThis.chrome?.webview; // 有值代表在 exe 里运行，由外壳负责全屏和退出
const isFull = () => HOST ? !!opt.full : !!document.fullscreenElement;
globalThis.saveNow = () => { if (!title) store(); }; // exe 关窗前会叫这个
let title = true, view = 'root', waitKey = null, enter = true, busy = false; // enter：下一次 show 要不要播进场动画；busy：选中后的闪光还没播完，先不接受操作
const UP = { keys: 'set', del: 'slots' }, up = (v) => UP[v] || 'root'; // 每一页按返回会回到哪里
const hasSave = () => !!readSlot(slot); let delN = 1, gone = 0, calmT = 0; // delN：正要删哪一个存档；gone：刚删掉哪一个，用来显示提示；calmT：在这个时间以前不接受确定，免得连按或双击的第二下点到新一页的按钮
const slotInfo = (s) => { const m = Math.floor((s.sec || 0) / 60); return tr(ZONES[zoneAt(BENCH[s.bench][0])].n) + ' · ' + tr('光屑') + ' ' + s.coins + (m ? ' · ' + tr('玩了') + ' ' + Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') : ''); };
const ico = (k) => { const [c, r] = ICON[k]; return `<i class="ic ${k}" style="--c:${c};--r:${r}"></i>`; };
const btn = (a, s, o = {}) => `<button data-a="${a}"${o.v !== undefined ? ` data-v="${o.v}"` : ''}${o.off ? ' disabled' : ''}${o.on !== undefined ? ` aria-pressed="${o.on}"` : ''} class="${o.c || 'item'}">${o.i ? ico(o.i) : ''}<span>${tr(s)}${o.sub ? `<small>${o.sub}</small>` : ''}</span></button>`;
const VIEWS = {
  root: () => title
    ? btn('go', '继续游戏', { i: 'bulb', off: !hasSave(), sub: hasSave() ? tr('存档') + ' ' + slot + ' · ' + slotInfo(save) : tr('还没有存档') }) + btn('new', '开始新游戏', { i: 'lotus' }) + btn('to', '选择存档', { v: 'slots', i: 'book' }) + btn('to', '设置', { v: 'set', i: 'gear' }) + btn('to', '语言', { v: 'lang', i: 'globe' }) + (HOST ? btn('exit', '退出游戏', { i: 'exit' }) : '')
    : btn('go', '继续游戏', { i: 'bulb' }) + btn('to', '设置', { v: 'set', i: 'gear' }) + btn('to', '语言', { v: 'lang', i: 'globe' }) + btn('to', '回主页面', { v: 'quit', i: 'exit' }),
  slots: () => (gone ? `<p class="ask" role="status">${tr('存档')} ${gone} ${tr('已经删掉了。')}</p>` : freeSlot() ? '' : `<p class="ask">${tr('三个存档都满了。想开始新游戏，先删掉一个。')}</p>`) + SLOTS.map((n) => { const s = readSlot(n), t = tr('存档') + ' ' + n; // 空的选了就在那里开始新游戏
    return `<div class="slot"><button data-a="${s ? 'load' : 'fresh'}" data-v="${n}" class="item">${ico(s ? 'bulb' : 'lotus')}<span>${s ? t : tr('空的存档位')}<small>${s ? slotInfo(s) : tr('从这里开始新游戏')}</small></span></button>${s ? `<button data-a="del" data-v="${n}" class="chip" aria-label="${tr('删除')} ${t}">${tr('删除')}</button>` : ''}</div>`; }).join('') + btn('to', '返回', { v: 'root', i: 'wing' }),
  del: () => { const s = readSlot(delN); return `<p class="ask">${tr('存档')} ${delN}${s ? ' · ' + slotInfo(s) : ''}<br>${tr('删掉以后找不回来。')}</p>` + btn('wipe', '确定删除', { i: 'exit' }) + btn('to', '取消', { v: 'slots', i: 'wing' }); },
  quit: () => `<p class="ask">${tr('下次会从上一个休息的地方继续。')}</p>` + btn('home', '回主页面', { i: 'exit' }) + btn('to', '取消', { v: 'root', i: 'wing' }),
  bye: () => `<p class="ask">${tr('下次会从上一个休息的地方继续。')}</p>` + btn('to', '取消', { v: 'root', i: 'wing' }) + btn('exit', '退出游戏', { i: 'exit' }),
  set: () => { const full = HOST || document.fullscreenEnabled, seg = (a, now, L) => `<span class="seg">${L.map(([v, s]) => btn(a, s, { v, on: String(v) === String(now), c: 'chip' })).join('')}</span>`, bar = (k, s) => `<label class="row"><span>${tr(s)}</span><input type="range" min="0" max="100" step="10" value="${opt[k]}" style="--v:${opt[k]}%" data-r="${k}"><output>${opt[k]}</output></label>`;
    return bar('vol', '音量') + bar('shake', '画面震动') + `<div class="row"><span>${tr('对话速度')}</span>${seg('speed', opt.speed, [[.6, '慢'], [1, '正常'], [1.8, '快'], [99, '立刻']])}</div>` + (full ? `<div class="row"><span>${tr('全屏')}</span>${seg('full', isFull() ? 1 : 0, [[1, '开'], [0, '关']])}</div>` : '') + btn('to', '操控', { v: 'keys', i: 'sword' }) + btn('to', '返回', { v: 'root', i: 'wing' }); },
  lang: () => btn('lang', '简体中文', { v: 'zh', i: 'star', on: opt.lang === 'zh' }) + btn('lang', 'English', { v: 'en', i: 'star', on: opt.lang === 'en' }) + btn('to', '返回', { v: 'root', i: 'wing' }),
  keys: () => `<p class="ask" aria-live="polite">${tr(waitKey ? '请按新的按键或鼠标键……（Esc 取消）' : '点一个按键，再按你想换的键盘键或鼠标键。')}</p><div class="keys">` + Object.keys(KEY0).map((a) => `<div class="row"><span>${tr(a === 'heal' ? '聚光（回血）' : a === 'dash' ? '流光（冲刺，之后获得）' : ACTN[a])}</span><button class="cap" data-a="key" data-v="${a}" aria-label="${tr(ACTN[a])}: ${keyName(keyOf(a))}">${waitKey === a ? '…' : keyName(keyOf(a))}</button></div>`).join('') + `<div class="row"><span>${tr('按住看地图')}</span><span class="cap fixed">Tab</span></div><div class="row"><span>${tr('暂停')}</span><span class="cap fixed">Esc</span></div></div><p class="ask">${tr('J、L、方向键、Shift 是备用键，也能用。')}</p>` + btn('keys0', '恢复默认', { i: 'swirl' }) + btn('to', '返回', { v: 'set', i: 'wing' }),
};
const HEAD = { set: '设置', lang: '语言', keys: '操控', slots: '选择存档', del: '删除这个存档？', quit: '回到主页面？', bye: '退出游戏？' };
const cap = (s) => `<kbd>${s}</kbd>`, hint = (k, s) => `<span>${k.map(cap).join('')}${tr(s)}</span>`;
function tips(v) { // 右下角的按键提示，跟着页面变
  const root = v === 'root'; return hint(['↑', '↓'], '选择') + (v === 'set' ? hint(['←', '→'], '调整') : '') + hint(['Z'], '确定') + (root ? title ? HOST ? hint(['Esc'], '退出') : '' : hint(['Esc'], '继续') : hint(['X'], '返回'));
}
function show(v = view, focus) { document.title = tr('皇国 万古帝域');
  const from = view, fresh = enter || from !== v; view = v; if (v !== 'slots') gone = 0; if (v === 'del' || from === 'del') calmT = performance.now() + 350; enter = false; const root = v === 'root'; $('menu').className = (title ? 'title ' : 'pause ') + (root ? 'root' : 'sub'); $('ttl').textContent = root ? title ? tr('皇国 万古帝域').split(':')[0] : tr('暂停') : tr(HEAD[v]); $('sub').textContent = root ? title ? opt.lang === 'zh' ? 'THE ETERNAL IMPERIUM' : 'THE ETERNAL REALM' : tr('森林会等你。') : ''; $('view').className = fresh ? 'in' : ''; $('view').innerHTML = VIEWS[v](); $('tip').innerHTML = TOUCH ? '' : tips(v); $('tip').hidden = TOUCH;
  document.documentElement.lang = opt.lang === 'zh' ? 'zh-CN' : 'en'; for (const b of document.querySelectorAll('#pad button')) b.textContent = base(PADN[b.dataset.k]);
  const q = (s) => $('view').querySelector?.(s), t = (focus && q(focus)) || (from !== v && up(from) === v && q(from === 'del' ? `[data-v="${delN}"]` : `[data-v="${from}"]`)) || v === 'lang' && q('[aria-pressed="true"]') || q('button:not([disabled]),input'); if (t) t.focus({ preventScroll: true });
}
function audio() { try { if (!AC) { AC = new AudioContext(); MASTER = AC.createGain(); MASTER.connect(AC.destination); } MASTER.gain.value = (opt.vol / 100) ** 1.6 * 1.25; AC.resume(); } catch (e) {} }
// 菜单的声音：钟声和铃声，音量都很轻。第一次按键或点击以前浏览器不准出声
const awake = () => AC && AC.state === 'running', chime = (L, v = .05, gap = .07, d = .5) => L.forEach((f, i) => { sfx(f, f, d, 'sine', v, i * gap); sfx(f * 2.01, f * 2, d * .5, 'sine', v * .28, i * gap); });
const UI = {
  move: () => { if (!awake()) return; const k = rnd(.98, 1.02); sfx(1046 * k, 1046 * k, .16, 'sine', .022); sfx(2100 * k, 2090 * k, .07, 'sine', .009); },
  ok: () => { audio(); chime([523, 784], .05, .06, .42); crack(2600, .06, .02); },
  back: () => { audio(); chime([587, 392], .04, .07, .34); },
  slide: () => { audio(); sfx(620, 700, .07, 'sine', .05); },
  open: () => { audio(); crack(700, .3, .05, 'lowpass'); chime([392, 294], .045, .09, .6); },
  start: () => { audio(); crack(900, .4, .07, 'lowpass'); chime([392, 523, 659, 784, 1046], .05, .085, .9); },
};
function openMenu() { mode = 'menu'; enter = true; if (awake()) UI.open(); hum(false); waitKey = null; view = 'root'; $('menu').hidden = false; $('pad').hidden = true; show('root'); } // 游戏中按 Esc
function openTitle() { title = true; enter = true; mode = 'menu'; hum(false); banner = note = talk = null; zone = -1; p.en = 0; spawn(); foes = []; p.x = WX + 1190; p.y = 740; // 主页面固定用这一景
  view = 'root'; $('menu').hidden = false; $('pad').hidden = true; show('root'); }
function begin() { audio(); if (title) { spawn(); fade = 1; } title = false; mode = talk ? 'talk' : 'play'; $('menu').hidden = true; $('pad').hidden = !TOUCH; if (document.activeElement) document.activeElement.blur?.(); for (const k in K) K[k] = false; clear(); }
function play(n, s) { useSlot(n); save = s; store(); p.en = 0; zone = -1; banner = note = talk = null; spawn(); begin(); }
const ACT = {
  go: () => { if (title) useSlot(slot); begin(); }, new: () => { const n = freeSlot(); if (n) play(n, fresh()); else show('slots'); }, fresh: (v) => play(+v, fresh()), load: (v) => play(+v, readSlot(+v) || fresh()),
  del: (v) => { delN = +v; show('del'); }, wipe: () => { wipeSlot(delN); if (delN === slot) { slot = lastSlot() || 1; save = readSlot(slot) || fresh(); } gone = delN; show('slots', '[data-v="root"]'); }, to: (v) => { waitKey = null; show(v); }, home: () => { store(); openTitle(); },
  speed: (v) => { opt.speed = +v; saveOpt(); show('set', `[data-a="speed"][data-v="${v}"]`); }, lang: (v) => { opt.lang = v; saveOpt(); show('lang'); },
  exit: () => HOST.postMessage('quit'),
  full: (v) => { if (HOST) { opt.full = +v; saveOpt(); HOST.postMessage('full' + v); show('set', `[data-a="full"][data-v="${v}"]`); return; } (+v ? document.documentElement.requestFullscreen() : document.fullscreenElement ? document.exitFullscreen() : Promise.resolve()).catch(() => {}).then(() => show('set', `[data-a="full"][data-v="${v}"]`)); },
  key: (a) => { waitKey = a; show('keys', `[data-v="${a}"]`); }, keys0: () => { opt.keys = {}; saveOpt(); rebind(); show('keys', '[data-a="keys0"]'); },
};
function pick(b) { // 选中：先闪一下、出声，再换页或进游戏
  if (busy || !b || b.disabled || performance.now() < calmT) return; const a = b.dataset.a, v = b.dataset.v, go = a === 'go' && title || a === 'new' && !!freeSlot() || a === 'load' || a === 'fresh', back = a === 'to' && v === up(view) && view !== 'root';
  (go ? UI.start : back ? UI.back : UI.ok)(); if (!b.classList.contains('item') || a === 'lang' || a === 'keys0') { ACT[a](v); return; }
  busy = true; b.classList.add('hit'); if (go) $('menu').classList.add('leave'); setTimeout(() => { busy = false; if (mode === 'menu') ACT[a](v); $('menu').classList.remove('leave'); }, go ? 480 : 130);
}
const goBack = () => { if (busy) return; if (view !== 'root') { UI.back(); show(up(view)); } else if (!title) { UI.back(); begin(); } else if (HOST) { UI.ok(); show('bye'); } };
function setKey(c) { const a = waitKey; waitKey = null; if (c && c !== 'Escape') { const old = keyOf(a), other = Object.keys(KEY0).find((k) => k !== a && keyOf(k) === c); if (other) opt.keys[other] = old; opt.keys[a] = c; saveOpt(); rebind(); } show('keys', `[data-v="${a}"]`); } // 新键被别的动作用着，就两个对调
// 同时开着两个分页时：另一边删掉了正在玩的存档，这边就回主页面，不再写回去；停在主页面时，列表跟着更新
addEventListener('storage', (e) => { const k = e.key; if (k !== null && !SLOTS.some((n) => slotKey(n) === k)) return; if (!title && (k === null || k === slotKey(slot)) && !readSlot(slot)) openTitle(); if (!title) return; slot = lastSlot() || 1; save = readSlot(slot) || fresh(); if (mode === 'menu' && ['root', 'slots'].includes(view) && !busy) show(view); });
let eat = false; // 设成鼠标键的那一下，不算点按钮
$('menu').addEventListener('mousedown', (e) => { if (waitKey && ptr === 'mouse') { e.preventDefault(); eat = true; setKey('Mouse' + e.button); } else if (e.button) e.preventDefault(); });
addEventListener('mouseup', () => { if (eat) setTimeout(() => { eat = false; }); });
$('menu').onclick = (e) => eat || pick(e.target.closest('button[data-a]'));
$('menu').onmouseover = (e) => { const b = e.target.closest('button.item:not([disabled])'); if (b && !waitKey && !busy && b !== document.activeElement) { b.focus({ preventScroll: true }); UI.move(); } };
$('menu').oninput = (e) => { const k = e.target.dataset.r; if (!k) return; opt[k] = +e.target.value; e.target.style.setProperty('--v', opt[k] + '%'); e.target.nextElementSibling.textContent = opt[k]; saveOpt(); UI.slide(); };
addEventListener('keydown', (e) => {
  if (mode !== 'menu' || e.defaultPrevented) return;
  if (waitKey) { e.preventDefault(); e.stopPropagation(); setKey(e.code); return; }
  if (busy) { e.preventDefault(); return; }
  if (e.code === 'Escape' || e.code === 'KeyX') { e.preventDefault(); if (!e.repeat && !(e.code === 'KeyX' && view === 'root')) goBack(); return; }
  const now = document.activeElement; if (e.code === 'KeyZ') { e.preventDefault(); if (!e.repeat && now?.matches?.('#view button')) pick(now); return; } if (e.code === 'Enter' && e.repeat) { e.preventDefault(); return; }
  const dy = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 }[e.code] || 0, dx = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code] || 0; if (!dy && !dx || dx && now?.type === 'range' && e.code.startsWith('Arrow')) return; e.preventDefault();
  // 按画面上的位置找下一个：上下换行，左右在同一行里移动
  const L = [...$('view').querySelectorAll('button:not([disabled]),input')].map((b) => { const q = b.getBoundingClientRect(); return { b, x: q.left + q.width / 2, y: q.top + q.height / 2 }; }), me = L.find((q) => q.b === now); if (!me) { L[0]?.b.focus(); return; }
  let to; if (dx) to = L.filter((q) => Math.abs(q.y - me.y) < 12 && (q.x - me.x) * dx > 4).sort((a, b) => (a.x - b.x) * dx)[0];
  else { const M = L.filter((q) => (q.y - me.y) * dy > 12), R = M.length ? M : L.filter((q) => Math.abs(q.y - me.y) > 12), y = R.sort((a, b) => (a.y - b.y) * dy)[0]?.y, row = R.filter((q) => Math.abs(q.y - y) < 12); to = row.find((q) => q.b.matches('.chip[aria-pressed="true"]')) || row.sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x))[0]; }
  if (to) { audio(); to.b.focus(); UI.move(); }
});
