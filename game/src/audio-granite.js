// audio-granite.js — generated sound only: granite clack, brush hiss,
// crowd swell. No audio files, everything synthesized in WebAudio.

let ctx = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function graniteClack(strength = 0.6) {
  const ac = audio(); if (!ac) return;
  const t = ac.currentTime;
  [1180, 2140, 3370].forEach((freq, i) => {
    const osc = ac.createOscillator(), gain = ac.createGain();
    osc.type = 'sine'; osc.frequency.value = freq * (0.96 + strength * 0.08);
    gain.gain.setValueAtTime(strength * 0.22 / (i + 1), t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16 - i * 0.03);
    osc.connect(gain).connect(ac.destination);
    osc.start(t); osc.stop(t + 0.2);
  });
}
export function brushHiss(seconds = 0.4) {
  const ac = audio(); if (!ac) return;
  const t = ac.currentTime;
  const buffer = ac.createBuffer(1, ac.sampleRate * seconds, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * 0.5;
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = 3200; filter.Q.value = 0.7;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.10, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t);
}
export function crowdSwell(big = false) {
  const ac = audio(); if (!ac) return;
  const t = ac.currentTime, dur = big ? 1.6 : 0.8;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const env = Math.sin(Math.PI * i / data.length);
    data[i] = (Math.random() * 2 - 1) * env * 0.35;
  }
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 900;
  const gain = ac.createGain(); gain.gain.value = big ? 0.5 : 0.28;
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t);
}
export function skipCallBeep() {
  const ac = audio(); if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator(), gain = ac.createGain();
  osc.type = 'triangle'; osc.frequency.setValueAtTime(660, t);
  osc.frequency.setValueAtTime(880, t + 0.09);
  gain.gain.setValueAtTime(0.08, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  osc.connect(gain).connect(ac.destination);
  osc.start(t); osc.stop(t + 0.25);
}
