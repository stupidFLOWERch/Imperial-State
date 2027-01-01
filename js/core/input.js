// ---------- 输入 ----------
const K = {}, P = {};
const press = (k) => { if (!K[k]) P[k] = true; K[k] = true; }, lift = (k) => { K[k] = false; };
addEventListener('keydown', (e) => { const k = BIND[e.code]; if (!k || mode === 'menu' || e.code === 'Tab' && e.altKey) return; e.preventDefault(); if (!e.repeat) press(k); });
addEventListener('keyup', (e) => { const k = BIND[e.code]; if (k) lift(k); });
// 鼠标键和键盘一样查 BIND。用 mousedown：按着左键再按右键时，pointerdown 不会再来一次。攻击方向只看角色朝向和 W / S，不看鼠标位置
let ptr = 'mouse'; addEventListener('pointerdown', (e) => { ptr = e.pointerType; }, true);
cv.addEventListener('mousedown', (e) => { if (ptr !== 'mouse') return; e.preventDefault(); const k = BIND['Mouse' + e.button]; if (!k || mode === 'menu' || mode === 'map' && !e.button) return; lift(k); press(k); }); // 看地图时左键用来点区域（render/world-map.js）
addEventListener('mouseup', (e) => { const k = BIND['Mouse' + e.button]; if (k) lift(k); if (e.button > 2) e.preventDefault(); }); // 侧键不要让浏览器翻页
addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('blur', () => { for (const k in K) K[k] = false; if (mode === 'play') openMenu(); });
for (const b of document.querySelectorAll('#pad button')) {
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(b.dataset.k); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => lift(b.dataset.k));
}

