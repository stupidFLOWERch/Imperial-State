// ---------- 基础 ----------
const $ = (i) => document.getElementById(i), cv = $('c'); let g = cv.getContext('2d', { alpha: false }); // 画贴图时会临时换成别的画布
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a), hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const KAI = "'Noto Serif SC','Songti SC','SimSun',serif", INK = '#1E2428', H = 720;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let W = 1280, S = 1;
function fit() {
  const w = innerWidth, h = innerHeight; W = clamp(Math.round(H * w / h), 960, 1600);
  const s = Math.min(w / W, h / H), d = Math.min(devicePixelRatio || 1, 1.5);
  S = s * d; cv.width = Math.round(W * S); cv.height = Math.round(H * S); cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px';
}
addEventListener('resize', fit); fit();

