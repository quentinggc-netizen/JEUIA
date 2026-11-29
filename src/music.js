const CHORDS = [
  [110.0, 164.81, 196.0],
  [87.31, 130.81, 174.61],
  [130.81, 164.81, 220.0],
  [98.0, 146.83, 196.0],
];
const STEP_MS = 4200;

export class MusicBox {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.playing = false;
    this.timer = null;
    this.step = 0;
  }

  available() {
    return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext);
  }

  start() {
    if (this.playing || !this.available()) return;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0;
      this.master.connect(this.ctx.destination);
      const delay = this.ctx.createDelay(1.0);
      delay.delayTime.value = 0.45;
      const fb = this.ctx.createGain();
      fb.gain.value = 0.35;
      const wet = this.ctx.createGain();
      wet.gain.value = 0.3;
      this.master.connect(delay);
      delay.connect(fb);
      fb.connect(delay);
      delay.connect(wet);
      wet.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    this.playing = true;
    this.master.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 2.5);
    this._schedule();
  }

  stop() {
    this.playing = false;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    if (this.ctx && this.master) {
      this.master.gain.cancelScheduledValues(this.ctx.currentTime);
      this.master.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.8);
    }
  }

  _schedule() {
    if (!this.playing || !this.ctx) return;
    const chord = CHORDS[this.step % CHORDS.length];
    const t = this.ctx.currentTime + 0.05;
    chord.forEach((f, i) => this._pad(f, t, STEP_MS / 1000 + 0.4, i * 3));
    for (let i = 0; i < 4; i++) this._pluck(chord[i % chord.length] * 2, t + i * (STEP_MS / 4000), 0.045);
    this.step++;
    this.timer = setTimeout(() => this._schedule(), STEP_MS);
  }

  _pad(freq, t, dur, detune) {
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    osc.detune.value = detune;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.05, t + 1.6);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.1);
  }

  _pluck(freq, t, vol) {
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + 1.2);
  }
}
