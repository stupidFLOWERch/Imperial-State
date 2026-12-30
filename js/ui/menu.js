// ---------- 菜单与循环 ----------
// ---------- 主页面与暂停 ----------
const HOST = globalThis.chrome?.webview; // 有值代表在 exe 里运行，由外壳负责全屏和退出
const isFull = () => HOST ? !!opt.full : !!document.fullscreenElement;
globalThis.saveNow = () => { if (!title) store(); }; // exe 关窗前会叫这个
let title = true, view = 'root', waitKey = null;
const hasSave = () => save.lit || save.seen.some(Boolean);
const btn = (a, s, o = {}) => `<button data-a="${a}"${o.v !== undefined ? ` data-v="${o.v}"` : ''}${o.off ? ' disabled' : ''}${o.on !== undefined ? ` aria-pressed="${o.on}"` : ''} class="${o.c || 'item'}">${tr(s)}${o.sub ? `<small>${o.sub}</small>` : ''}</button>`;
const VIEWS = {
  root: () => title
    ? btn('go', '继续游戏', { off: !hasSave(), sub: hasSave() ? tr(ZONES[zoneAt(BENCH[save.bench][0])].n) + ' · ' + tr('光屑') + ' ' + save.coins : tr('还没有存档') }) + btn('new', '开始游戏') + btn('to', '设置', { v: 'set' }) + btn('to', '语言', { v: 'lang' }) + btn('to', '操控', { v: 'keys' }) + (HOST ? btn('exit', '退出游戏') : '')
    : btn('go', '继续游戏') + btn('to', '设置', { v: 'set' }) + btn('to', '语言', { v: 'lang' }) + btn('to', '操控', { v: 'keys' }) + btn('to', '回主页面', { v: 'quit' }),
  sure: () => `<p class="ask">${tr('现在的进度会被盖掉，找不回来。')}</p>` + btn('to', '取消', { v: 'root' }) + btn('wipe', '从头开始'),
  quit: () => `<p class="ask">${tr('下次会从上一个休息的地方继续。')}</p>` + btn('home', '回主页面') + btn('to', '取消', { v: 'root' }),
  set: () => { const full = HOST || document.fullscreenEnabled, seg = (a, now, L) => `<span class="seg">${L.map(([v, s]) => btn(a, s, { v, on: String(v) === String(now), c: 'chip' })).join('')}</span>`, bar = (k, s) => `<label class="row"><span>${tr(s)}</span><input type="range" min="0" max="100" step="10" value="${opt[k]}" data-r="${k}"><output>${opt[k]}</output></label>`;
    return bar('vol', '音量') + bar('shake', '画面震动') + `<div class="row"><span>${tr('对话速度')}</span>${seg('speed', opt.speed, [[.6, '慢'], [1, '正常'], [1.8, '快'], [99, '立刻']])}</div>` + (full ? `<div class="row"><span>${tr('全屏')}</span>${seg('full', isFull() ? 1 : 0, [[1, '开'], [0, '关']])}</div>` : '') + btn('to', '返回', { v: 'root' }); },
  lang: () => btn('lang', '简体中文', { v: 'zh', on: opt.lang === 'zh' }) + btn('lang', 'English', { v: 'en', on: opt.lang === 'en' }) + btn('to', '返回', { v: 'root' }),
  keys: () => `<p class="ask" aria-live="polite">${tr(waitKey ? '请按新的按键……（Esc 取消）' : '点一个按键，再按你想换的新键。')}</p><div class="keys">` + Object.keys(KEY0).map((a) => `<div class="row"><span>${tr(a === 'heal' ? '聚光（回血）' : a === 'dash' ? '流光（冲刺，之后获得）' : ACTN[a])}</span><button class="cap" data-a="key" data-v="${a}" aria-label="${tr(ACTN[a])}: ${keyName(keyOf(a))}">${waitKey === a ? '…' : keyName(keyOf(a))}</button></div>`).join('') + `<div class="row"><span>${tr('暂停')}</span><span class="cap fixed">Esc</span></div></div><p class="ask">${tr('鼠标左键也能攻击。方向键、Shift 也能用。')}</p>` + btn('keys0', '恢复默认') + btn('to', '返回', { v: 'root' }),
};
const HEAD = { set: '设置', lang: '语言', keys: '操控', sure: '从头开始吗？', quit: '回到主页面？' };
function show(v = view, focus) { document.title = tr('皇国 万古帝域');
  const from = view; view = v; const root = v === 'root'; $('menu').className = (title ? 'title ' : 'pause ') + (root ? 'root' : 'sub'); $('ttl').textContent = tr(root ? title ? '皇国 万古帝域' : '暂停' : HEAD[v]); $('sub').textContent = root ? tr(title ? '灯灭了，小精灵在荒原上醒来。' : '森林会等你。') : ''; $('view').innerHTML = VIEWS[v](); $('tip').textContent = TOUCH ? '' : tr('↑ ↓ 选择    回车 确定');
  document.documentElement.lang = opt.lang === 'zh' ? 'zh-CN' : 'en'; for (const b of document.querySelectorAll('#pad button')) b.textContent = base(PADN[b.dataset.k]);
  const q = (s) => $('view').querySelector?.(s), t = (focus && q(focus)) || (root && from !== 'root' && q(`[data-v="${from === 'sure' ? '-' : from}"]`)) || q('[aria-pressed="true"]') || q('button:not([disabled]),input'); if (t) t.focus({ preventScroll: true });
}
function audio() { try { if (!AC) { AC = new AudioContext(); MASTER = AC.createGain(); MASTER.connect(AC.destination); } MASTER.gain.value = (opt.vol / 100) ** 1.6 * 1.25; AC.resume(); } catch (e) {} }
const tick = () => { audio(); sfx(620, 700, .07, 'sine', .05); };
function openMenu() { mode = 'menu'; hum(false); waitKey = null; view = 'root'; $('menu').hidden = false; $('pad').hidden = true; show('root'); } // 游戏中按 Esc
function openTitle() { title = true; mode = 'menu'; hum(false); banner = note = talk = null; zone = -1; p.en = 0; spawn(); foes = []; p.x = WX + 1190; p.y = 740; // 主页面固定用这一景
  view = 'root'; $('menu').hidden = false; $('pad').hidden = true; show('root'); }
function begin() { audio(); if (title) { spawn(); fade = 1; } title = false; mode = talk ? 'talk' : 'play'; $('menu').hidden = true; $('pad').hidden = !TOUCH; if (document.activeElement) document.activeElement.blur?.(); for (const k in K) K[k] = false; clear(); }
function newGame() { save = fresh(); store(); p.en = 0; zone = -1; banner = note = talk = null; spawn(); begin(); }
const ACT = {
  go: begin, wipe: newGame, new: () => hasSave() ? show('sure') : newGame(), to: (v) => { waitKey = null; show(v); }, home: () => { store(); openTitle(); },
  speed: (v) => { opt.speed = +v; saveOpt(); show('set', `[data-a="speed"][data-v="${v}"]`); }, lang: (v) => { opt.lang = v; saveOpt(); show('lang'); },
  exit: () => HOST.postMessage('quit'),
  full: (v) => { if (HOST) { opt.full = +v; saveOpt(); HOST.postMessage('full' + v); show('set', `[data-a="full"][data-v="${v}"]`); return; } (+v ? document.documentElement.requestFullscreen() : document.fullscreenElement ? document.exitFullscreen() : Promise.resolve()).catch(() => {}).then(() => show('set', `[data-a="full"][data-v="${v}"]`)); },
  key: (a) => { waitKey = a; show('keys', `[data-v="${a}"]`); }, keys0: () => { opt.keys = {}; saveOpt(); rebind(); show('keys', '[data-a="keys0"]'); },
};
$('menu').onclick = (e) => { const b = e.target.closest('button[data-a]'); if (b && !b.disabled) { tick(); ACT[b.dataset.a](b.dataset.v); } };
$('menu').onmouseover = (e) => { const b = e.target.closest('button.item:not([disabled])'); if (b && !waitKey) b.focus({ preventScroll: true }); };
$('menu').oninput = (e) => { const k = e.target.dataset.r; if (!k) return; opt[k] = +e.target.value; e.target.nextElementSibling.textContent = opt[k]; saveOpt(); tick(); };
addEventListener('keydown', (e) => {
  if (mode !== 'menu' || e.defaultPrevented) return;
  if (waitKey) { e.preventDefault(); e.stopPropagation(); const a = waitKey, c = e.code; waitKey = null; if (c && c !== 'Escape') { const old = keyOf(a), other = Object.keys(KEY0).find((k) => k !== a && keyOf(k) === c); if (other) opt.keys[other] = old; opt.keys[a] = c; saveOpt(); rebind(); } show('keys', `[data-v="${a}"]`); return; }
  if (e.code === 'Escape') { e.preventDefault(); if (e.repeat) return; if (view !== 'root') show('root'); else if (!title) begin(); return; }
  const d = { ArrowUp: -1, KeyW: -1, ArrowDown: 1, KeyS: 1 }[e.code]; if (!d) return; e.preventDefault(); const L = [...$('view').querySelectorAll('button:not([disabled]),input')], i = L.indexOf(document.activeElement); L[(i + d + L.length) % L.length]?.focus(); sfx(520, 560, .04, 'sine', .03);
});
