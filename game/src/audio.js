// WebAudio oscillator sounds — no audio files, no network
let ctx = null;
let master = null;
let muted = false;

export function initAudio() {
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.3;
    master.connect(ctx.destination);
  } catch (e) {
    console.warn('Audio unavailable:', e);
  }
}

export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.3; }

export function beep(freq, dur, type = 'square', vol = 0.25) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(g);
  g.connect(master);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

export const SFX = {
  jump: () => beep(440, 0.08, 'square'),
  corn: () => { beep(660, 0.06, 'sine'); setTimeout(() => beep(880, 0.06, 'sine'), 60); },
  hit: () => { beep(220, 0.15, 'sawtooth'); beep(110, 0.2, 'sawtooth'); },
  spotted: () => beep(550, 0.12, 'triangle'),
  escape: () => { beep(523, 0.1, 'sine'); setTimeout(() => beep(659, 0.1, 'sine'), 100); setTimeout(() => beep(784, 0.15, 'sine'), 200); },
  caught: () => { beep(196, 0.2, 'sawtooth'); setTimeout(() => beep(147, 0.3, 'sawtooth'), 150); },
};