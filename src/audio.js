// Roshni — procedural audio: sur, samundar, barish + saare game SFX. No files.
export class AmbientAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.music = null;
    this.noiseBuf = null;
    this.muted = false;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0.85;
    master.connect(ctx.destination);
    this.master = master;

    // music bus (soft piano / drone) — alag se halka
    this.music = ctx.createGain();
    this.music.gain.value = 0.8;
    this.music.connect(master);

    this.noiseBuf = this._makeNoise(ctx, 4);

    // --- wind ---
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = this.noiseBuf;
    windSrc.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'lowpass';
    windFilter.frequency.value = 340;
    windFilter.Q.value = 0.8;
    const windGain = ctx.createGain();
    windGain.gain.value = 0.1;
    const windLfo = ctx.createOscillator();
    windLfo.frequency.value = 0.07;
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.value = 130;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    windSrc.start();
    windLfo.start();

    // --- rain hiss ---
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = this.noiseBuf;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = 'highpass';
    rainFilter.frequency.value = 1900;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0.055;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(master);
    rainSrc.start();

    // --- surf ---
    const seaSrc = ctx.createBufferSource();
    seaSrc.buffer = this.noiseBuf;
    seaSrc.loop = true;
    const seaFilter = ctx.createBiquadFilter();
    seaFilter.type = 'bandpass';
    seaFilter.frequency.value = 460;
    seaFilter.Q.value = 0.7;
    const seaGain = ctx.createGain();
    seaGain.gain.value = 0.06;
    const seaLfo = ctx.createOscillator();
    seaLfo.type = 'sine';
    seaLfo.frequency.value = 0.11;
    const seaLfoGain = ctx.createGain();
    seaLfoGain.gain.value = 0.045;
    seaLfo.connect(seaLfoGain);
    seaLfoGain.connect(seaGain.gain);
    seaSrc.connect(seaFilter);
    seaFilter.connect(seaGain);
    seaGain.connect(master);
    seaSrc.start();
    seaLfo.start();

    this.windGain = windGain;
    this.rainGain = rainGain;
    this.seaGain = seaGain;

    // halka piano loop — chitthi wali feeling
    this._pianoLoop();
  }

  _makeNoise(ctx, seconds) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  toggleMute() {
    if (!this.ctx) return false;
    this.muted = !this.muted;
    this.master.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime, 0.1);
    return this.muted;
  }

  /* soft generative piano — har thodi der mein ek chord */
  _pianoLoop() {
    const seq = [
      [196.0, 246.94, 293.66],
      [174.61, 220.0, 261.63],
      [146.83, 220.0, 293.66],
      [196.0, 246.94, 329.63],
    ];
    let i = 0;
    const play = () => {
      if (!this.ctx || this.muted) {
        setTimeout(play, 9000);
        return;
      }
      const ch = seq[i % seq.length];
      i += 1;
      ch.forEach((f, k) => setTimeout(() => this.note(f, 5.5, 0.045, 'music'), k * 260));
      setTimeout(play, 9500 + Math.random() * 5000);
    };
    setTimeout(play, 4000);
  }

  /* Chapter 3 stealth — dil ki dhadkan */
  heartbeat(times = 4) {
    if (!this.ctx) return;
    for (let i = 0; i < times; i++) {
      const t0 = i * 0.85;
      setTimeout(() => this._thump(62, 0.22), t0 * 1000);
      setTimeout(() => this._thump(52, 0.18), t0 * 1000 + 260);
    }
  }

  _thump(freq, vol) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.6, t + 0.22);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.35);
  }

  note(freq, dur = 2.6, vol = 0.13, bus = null) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2400;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(filter);
    filter.connect(bus === 'music' && this.music ? this.music : this.master);
    osc.start(t);
    osc.stop(t + dur + 0.1);
  }

  chord(freqs) {
    if (!freqs || !freqs.length) return;
    freqs.forEach((f, i) => setTimeout(() => this.note(f, 3.4, 0.1), i * 130));
  }

  /* decode puzzle — Morse jaisi beep */
  beep(freq = 880, dur = 0.14, vol = 0.12, when = 0) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  signalPattern(good) {
    // teen roshni — right pattern par meethi, galat par bhari
    const seq = good ? [660, 660, 880] : [660, 520, 380];
    seq.forEach((f, i) => this.beep(f, 0.16, 0.14, i * 0.24));
  }

  thunder() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, t);
    filter.frequency.exponentialRampToValueAtTime(90, t + 2.6);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.5, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
    src.stop(t + 3.3);
  }

  /* door creak */
  creak() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.linearRampToValueAtTime(90, t + 0.7);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 700;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.07, t + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.9);
  }

  setVolume(v) {
    this.volume = v;
    if (!this.ctx) return;
    const target = this.muted ? 0 : Math.max(0, Math.min(1, v)) * 0.9;
    this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
  }

  /* paon ki aahat */
  step() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 420 + Math.random() * 180;
    f.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + 0.2);
  }

  /* page turn */
  page() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2800;
    filter.Q.value = 1.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.12, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
    src.stop(t + 0.4);
  }

  /* lever clunk + lamp hum */
  clunk() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.18);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.16, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.35);
  }

  /* success shimmer */
  shimmer() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      setTimeout(() => this.note(f, 2.2, 0.09), i * 120)
    );
  }

  click() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.value = 620;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.045, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.12);
  }

  buzz() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 92;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.09, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.7);
  }

  /* gehra whisper sting */
  whisper() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, t);
    filter.frequency.linearRampToValueAtTime(700, t + 2.2);
    filter.Q.value = 2.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
    src.stop(t + 2.7);
  }

  /* foghorn — dhundh mein dur se aati aawaz */
  foghorn() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(88, t);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, t);
    filter.frequency.linearRampToValueAtTime(180, t + 2.4);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.35);
    gain.gain.setValueAtTime(0.14, t + 1.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.7);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 2.8);
  }

  /* mausam ke hisaab se barish, hawa aur samundar */
  setRain(level) {
    if (!this.rainGain || !this.ctx) return;
    const v = Math.max(0, Math.min(1, level));
    const ct = this.ctx.currentTime;
    this.rainGain.gain.setTargetAtTime(0.004 + v * 0.075, ct, 0.5);
    if (this.seaGain) this.seaGain.gain.setTargetAtTime(0.04 + v * 0.05, ct, 0.6);
    if (this.windGain) this.windGain.gain.setTargetAtTime(0.07 + v * 0.08, ct, 0.6);
  }
}
