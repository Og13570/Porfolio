// Generated soundscape: filtered-noise wind plus glassy chimes through a
// synthetic reverb. No audio files. Silent until the visitor turns it on.
import { getState } from "./store";

let ctx, master, wet;

function impulse(seconds = 3.2) {
  const rate = ctx.sampleRate;
  const len = rate * seconds;
  const buf = ctx.createBuffer(2, len, rate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  }
  return buf;
}

function init() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);

  const reverb = ctx.createConvolver();
  reverb.buffer = impulse();
  wet = ctx.createGain();
  wet.gain.value = 0.55;
  wet.connect(reverb).connect(master);

  // wind: looping noise through a slowly sweeping band-pass
  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = noise;
  src.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.frequency.value = 420;
  band.Q.value = 0.8;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.06;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 260;
  lfo.connect(lfoGain).connect(band.frequency);
  const windGain = ctx.createGain();
  windGain.gain.value = 0.09;
  src.connect(band).connect(windGain);
  windGain.connect(master);
  windGain.connect(wet);
  src.start();
  lfo.start();
}

export function setSound(on) {
  if (on && !ctx) init();
  if (!ctx) return;
  if (on) ctx.resume();
  const g = master.gain;
  g.cancelScheduledValues(ctx.currentTime);
  g.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.4);
}

let last = 0;
export function chime(freq = 880, vel = 0.5) {
  if (!ctx || !getState().sound) return;
  const t = ctx.currentTime;
  if (t - last < 0.06) return; // avoid pile-ups on fast hovers
  last = t;
  const out = ctx.createGain();
  out.gain.value = 0;
  out.gain.setValueAtTime(0, t);
  out.gain.linearRampToValueAtTime(0.18 * vel, t + 0.006);
  out.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
  out.connect(master);
  out.connect(wet);
  // a bell-like inharmonic stack
  [1, 2.76, 5.4].forEach((m, i) => {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = freq * m;
    const g = ctx.createGain();
    g.gain.value = [1, 0.35, 0.12][i];
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + 3);
  });
}

// E minor pentatonic, high register — sounds like ice.
export const NOTES = [659.25, 783.99, 880, 987.77, 1174.66, 1318.51, 1567.98];
export const LOW = [329.63, 392, 440, 493.88];
