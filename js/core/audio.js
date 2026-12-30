// ---------- 声音 ----------
let AC = null, MASTER = null;
function sfx(f, f2, d, type = 'sine', v = .12, at = 0) { // at：晚几秒才响
  if (!AC || !opt.vol) return; const o = AC.createOscillator(), a = AC.createGain(), t = AC.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d);
  a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(a).connect(MASTER); o.start(t); o.stop(t + d);
}

let NOISE = null;
function crack(f, d, v, type = 'bandpass') {
  if (!AC || !opt.vol) return; if (!NOISE) { NOISE = AC.createBuffer(1, AC.sampleRate * .4, AC.sampleRate); const q = NOISE.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; }
  const s = AC.createBufferSource(), b = AC.createBiquadFilter(), a = AC.createGain(), t = AC.currentTime; s.buffer = NOISE; b.type = type; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f * .3, t + d); b.Q.value = .8;
  a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b).connect(a).connect(MASTER); s.start(t); s.stop(t + d);
}

// 打击声：只留低频的闷响，每次音高略有不同，连打时才不刺耳
const thud = (f, d, v, lp) => { const k = rnd(.93, 1.07); sfx(f * k, f * .3, d, 'sine', v); sfx(f * 1.9 * k, f * .8, d * .35, 'triangle', v * .3); crack(lp * k, d * .7, v * 1.1, 'lowpass'); };

// 回血蓄力时持续升高的嗡鸣
let HUM = null;
function hum(on) {
  if (on && !HUM && AC && opt.vol) { const o = AC.createOscillator(), a = AC.createGain(), t = AC.currentTime; o.type = 'triangle'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(390, t + .85); a.gain.setValueAtTime(.001, t); a.gain.exponentialRampToValueAtTime(.13, t + .8); o.connect(a).connect(MASTER); o.start(t); HUM = { o, a }; }
  else if (!on && HUM) { const t = AC.currentTime; HUM.a.gain.cancelScheduledValues(t); HUM.a.gain.setTargetAtTime(.0001, t, .03); HUM.o.stop(t + .2); HUM = null; }
}

