// ---------- 选项、语言、按键 ----------
let opt = { lang: 'zh', vol: 80, shake: 100, speed: 1, keys: {} };
try { opt = { ...opt, ...JSON.parse(localStorage.getItem('forest-sprite-opt') || '{}') }; } catch (e) {}
const saveOpt = () => { try { localStorage.setItem('forest-sprite-opt', JSON.stringify(opt)); } catch (e) {} };
const TOUCH = matchMedia('(pointer: coarse)').matches;
// 每个动作有一个能改的主键，也可以是鼠标键（Mouse0 左键、1 中键、2 右键、3 和 4 侧键）；方向键、K、Z 这些备用键固定不变，除非被主键占用
const KEY0 = { left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS', jump: 'Space', atk: 'Mouse0', heal: 'KeyF', dash: 'Mouse2', use: 'KeyE', map: 'KeyM' };
const ALT = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyK: 'jump', KeyZ: 'jump', KeyX: 'atk', KeyJ: 'atk', Mouse0: 'atk', KeyL: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', KeyC: 'dash', Enter: 'use', Tab: 'peek', Escape: 'pause' };
const BIND = {}, keyOf = (a) => opt.keys[a] || KEY0[a];
function rebind() { for (const c in BIND) delete BIND[c]; Object.assign(BIND, ALT); for (const a in KEY0) BIND[keyOf(a)] = a; }
rebind();
const ACTN = { left: '向左', right: '向右', up: '向上看 / 向上砍', down: '向下看 / 空中下劈', jump: '跳跃', atk: '攻击', heal: '聚光', dash: '流光', use: '互动', map: '地图', peek: '按住看地图', pause: '暂停' };
function keyName(c) {
  const zh = opt.lang === 'zh', N = { Space: zh ? '空格' : 'Space', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ShiftLeft: zh ? '左 Shift' : 'L-Shift', ShiftRight: zh ? '右 Shift' : 'R-Shift', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', AltRight: 'Alt', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', Escape: 'Esc' };
  if (c.startsWith('Mouse')) return base(['鼠标左键', '鼠标中键', '鼠标右键'][c[5]] || '鼠标侧键') + (c[5] > 2 ? ' ' + (c[5] - 2) : '');
  return N[c] || c.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ');
}
