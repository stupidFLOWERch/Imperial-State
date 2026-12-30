// ---------- 输入 ----------
const K = {}, P = {};
const press = (k) => { if (!K[k]) P[k] = true; K[k] = true; }, lift = (k) => { K[k] = false; };
addEventListener('keydown', (e) => { const k = BIND[e.code]; if (!k || mode === 'menu' || e.code === 'Tab' && e.altKey) return; e.preventDefault(); if (!e.repeat) press(k); });
addEventListener('keyup', (e) => { const k = BIND[e.code]; if (k) lift(k); });
// 鼠标左键攻击：方向只看角色朝向和 W / S，不看鼠标位置
cv.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button !== 0 || mode === 'menu') return; e.preventDefault(); lift('atk'); press('atk'); });
addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse' && e.button === 0) lift('atk'); });
cv.addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('blur', () => { for (const k in K) K[k] = false; if (mode === 'play') openMenu(); });
for (const b of document.querySelectorAll('#pad button')) {
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); press(b.dataset.k); });
  for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => lift(b.dataset.k));
}

