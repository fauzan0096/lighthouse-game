// Roshni — procedural audio engine.
// Sab kuch code se bana hai: ambient, barish, hawa, samundar, aur ek chhota score.
// Koi file nahi. Master pe softener + compressor hai, isliye aawaaz kabhi "phati" nahi lagti.
export class AmbientAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.music = null;
    this.reverbSend = null;
    this.noiseBuf = null;
    this.muted = false;
    this.volume = 0.85;
    this.rainLevel = 0.5;
    this.intensity = 0.5;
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

    // ---- master: gain -> gentle lowpass -> compressor -> speakers ----
    // compressor = "phata speaker" ka ilaaj: loud peaks dab jaate hain
    const master = ctx.createGain();
    master.gain.value = 0.9;
    const softener = ctx.createBiquadFilter();
    softener.type = 'lowpass';
    softener.frequency.value = 9000;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 26;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.3;
    master.connect(softener);
    softener.connect(comp);
    comp.connect(ctx.destination);
    this.master = master;
    this.softener = softener;

    // ---- reverb (impulse code se bana hai) ----
    const conv = ctx.createConvolver();
    conv.buffer = this._impulse(ctx, 2.2, 2.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.32;
    conv.connect(wet);
    wet.connect(master);
    const send = ctx.createGain();
    send.gain.value = 0.45;
    send.connect(conv);
    this.reverbSend = send;

    // ---- music bus (dry + reverb) ----
    const music = ctx.createGain();
    music.gain.value = 0.75;
    music.connect(master);
    music.connect(send);
    this.music = music;

    this.noiseBuf = this._noise(ctx, 4);
    this._ambience();
    this._scoreStart();
    setTimeout(() => this._dropsLoop(), 2600);
  }

  _noise(ctx, seconds) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    return buf;
  }

  _impulse(ctx, seconds, decay) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
    }
    return buf;
  }

  /* ---------------- ambience: hawa, barish, samundar ---------------- */
  _ambience() {
    const ctx = this.ctx;

    // hawa — dheemi, gehra
    const wind = ctx.createBufferSource();
    wind.buffer = this.noiseBuf;
    wind.loop = true;
    const wf = ctx.createBiquadFilter();
    wf.type = 'lowpass';
    wf.frequency.value = 240;
    wf.Q.value = 0.6;
    const wg = ctx.createGain();
    wg.gain.value = 0.05;
    wind.connect(wf);
    wf.connect(wg);
    wg.connect(this.master);
    wg.connect(this.reverbSend);
    wind.start();
    const wl = ctx.createOscillator();
    wl.frequency.value = 0.05;
    const wlg = ctx.createGain();
    wlg.gain.value = 80;
    wl.connect(wlg);
    wlg.connect(wf.frequency);
    wl.start();
    this.windGain = wg;

    // barish — patli, narm; kaan mein chubhe bina
    const rain = ctx.createBufferSource();
    rain.buffer = this.noiseBuf;
    rain.loop = true;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 700;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3000;
    const rg = ctx.createGain();
    rg.gain.value = 0.006;
    rain.connect(hp);
    hp.connect(lp);
    lp.connect(rg);
    rg.connect(this.master);
    rain.start();
    const rl = ctx.createOscillator();
    rl.frequency.value = 0.08;
    const rlg = ctx.createGain();
    rlg.gain.value = 0.0024;
    rl.connect(rlg);
    rlg.connect(rg.gain);
    rl.start();
    this.rainGain = rg;

    // samundar — dheere swell
    const sea = ctx.createBufferSource();
    sea.buffer = this.noiseBuf;
    sea.loop = true;
    const sf = ctx.createBiquadFilter();
    sf.type = 'lowpass';
    sf.frequency.value = 400;
    sf.Q.value = 0.9;
    const sg = ctx.createGain();
    sg.gain.value = 0.045;
    sea.connect(sf);
    sf.connect(sg);
    sg.connect(this.master);
    sg.connect(this.reverbSend);
    sea.start();
    const sl = ctx.createOscillator();
    sl.type = 'sine';
    sl.frequency.value = 0.11;
    const slg = ctx.createGain();
    slg.gain.value = 0.03;
    sl.connect(slg);
    slg.connect(sg.gain);
    sl.start();
    this.seaGain = sg;
  }

  /* ---------------- score: pad + bass + dhun (game ka theme) ---------------- */
  _tone(freq, at, dur, vol, type, cutoff) {
    if (!this.ctx || !this.music) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = type || 'triangle';
    o.frequency.value = freq;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = cutoff || 1800;
    const g = ctx.createGain();
    const attack = Math.min(0.55, dur * 0.3);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(f);
    f.connect(g);
    g.connect(this.music);
    g.connect(this.reverbSend);
    o.start(at);
    o.stop(at + dur + 0.08);
  }

  _pad(freqs, at, dur, level, cutoff) {
    if (!this.ctx || !this.music) return;
    const ctx = this.ctx;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, at);
    bus.gain.linearRampToValueAtTime(level, at + 1.9);
    bus.gain.setValueAtTime(level, at + dur - 1.6);
    bus.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    const filt = ctx.createBiquadFilter();
    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(cutoff * 0.55, at);
    filt.frequency.linearRampToValueAtTime(cutoff, at + dur * 0.55);
    filt.Q.value = 0.7;
    bus.connect(filt);
    filt.connect(this.music);
    filt.connect(this.reverbSend);
    freqs.forEach((f) => {
      for (const det of [-7, 7]) {
        const o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.value = f * (1 + det / 1400);
        o.connect(bus);
        o.start(at);
        o.stop(at + dur + 0.1);
      }
    });
  }

  _scoreStart() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const bar = 6.4;
    const beat = bar / 4;

    // D minor: ghar → yaad → umeed → lautna
    const prog = [
      { chord: [146.83, 174.61, 220.0, 293.66], bass: 73.42 },
      { chord: [116.54, 146.83, 174.61, 233.08], bass: 58.27 },
      { chord: [87.31, 130.81, 174.61, 220.0], bass: 87.31 },
      { chord: [130.81, 164.81, 196.0, 261.63], bass: 65.41 },
    ];

    // 4-bar dhun — yaad reh jaane wala motif
    const tune = [
      [[0.0, 440.0, 2.1], [1.55, 392.0, 1.5], [2.85, 349.23, 2.3]],
      [[0.25, 349.23, 1.9], [1.75, 440.0, 1.4], [3.0, 466.16, 2.4]],
      [[0.15, 523.25, 1.7], [1.65, 440.0, 1.6], [2.9, 392.0, 2.2]],
      [[0.35, 392.0, 1.5], [1.8, 329.63, 2.2], [3.15, 293.66, 2.6]],
    ];
    const sparkle = [587.33, 659.25, 523.25, 698.46];
    let step = 0;

    const playBar = () => {
      if (!this.ctx) return;
      if (!this.muted) {
        const t0 = ctx.currentTime + 0.06;
        const inten = this.intensity;
        const ch = prog[step % prog.length];
        this._pad(ch.chord, t0, bar, 0.05 + inten * 0.035, 520 + inten * 1500);
        this._tone(ch.bass, t0, bar * 0.92, 0.052, 'sine', 260);
        this._tone(ch.bass * 2, t0 + beat * 2, bar * 0.45, 0.024, 'sine', 300);

        // halki arpeggio — jaise chalti hui roshni
        ch.chord.forEach((f, i) => {
          if (i > 2 && Math.random() < 0.3) return;
          this._tone(f * 2, t0 + beat * (0.5 + i * 0.25), 1.5, 0.019 + inten * 0.011, 'triangle', 2600);
        });

        // dhun
        tune[step % tune.length].forEach(([bt, f, d]) => {
          this._tone(f, t0 + bt * beat, d, 0.045 + inten * 0.02, 'triangle', 1500 + inten * 900);
        });

        // kabhi kabhi ek chhoti bell — umeed
        if (Math.random() < 0.34 + inten * 0.3) {
          const f = sparkle[Math.floor(Math.random() * sparkle.length)];
          this._tone(f, t0 + beat * (2.4 + Math.random() * 1.2), 2.6, 0.025, 'sine', 3200);
        }

        step += 1;
      }
      setTimeout(playBar, bar * 1000);
    };
    setTimeout(playBar, 1600);
  }

  /* ---------------- barish ki boondein (chhat pe) ---------------- */
  _dropsLoop() {
    if (!this.ctx) return;
    if (this.rainLevel > 0.2 && !this.muted) {
      const ctx = this.ctx;
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 1200 + Math.random() * 2400;
      f.Q.value = 2.1;
      const g = ctx.createGain();
      const vol = 0.0042 * this.rainLevel;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      src.connect(f);
      f.connect(g);
      g.connect(this.master);
      g.connect(this.reverbSend);
      src.start(t);
      src.stop(t + 0.12);
    }
    const next = 200 + Math.random() * 480;
    setTimeout(() => this._dropsLoop(), next);
  }

  /* ---------------- control ---------------- */
  toggleMute() {
    if (!this.ctx) return false;
    this.muted = !this.muted;
    this.master.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.12);
    return this.muted;
  }

  setVolume(v) {
    this.volume = v;
    if (!this.ctx) return;
    const target = this.muted ? 0 : Math.max(0, Math.min(1, v)) * 0.95;
    this.master.gain.setTargetAtTime(target, this.ctx.currentTime, 0.1);
  }

  setRain(level) {
    this.rainLevel = Math.max(0, Math.min(1, level));
    if (!this.rainGain || !this.ctx) return;
    const ct = this.ctx.currentTime;
    const v = this.rainLevel;
    this.rainGain.gain.setTargetAtTime(0.002 + v * 0.021, ct, 0.9);
    if (this.seaGain) this.seaGain.gain.setTargetAtTime(0.03 + v * 0.028, ct, 1.0);
    if (this.windGain) this.windGain.gain.setTargetAtTime(0.032 + v * 0.042, ct, 1.0);
  }

  /* 0 = shaant, 1 = tense (stealth, climax) */
  setIntensity(v) {
    this.intensity = Math.max(0, Math.min(1, v));
  }

  /* voice bol rahi ho to music dheema */
  duck(active) {
    if (!this.ctx || !this.music) return;
    this.music.gain.setTargetAtTime(active ? 0.26 : 0.75, this.ctx.currentTime, 0.3);
  }

  /* ---------------- instruments ---------------- */
  note(freq, dur = 2.6, vol = 0.13, bus = null) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2200;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(filter);
    const dest = bus === 'music' && this.music ? this.music : this.master;
    filter.connect(dest);
    filter.connect(this.reverbSend);
    osc.start(t);
    osc.stop(t + dur + 0.1);
  }

  chord(freqs) {
    if (!freqs || !freqs.length) return;
    freqs.forEach((f, i) => setTimeout(() => this.note(f, 3.6, 0.085, 'music'), i * 140));
  }

  heartbeat(times = 4) {
    if (!this.ctx) return;
    for (let i = 0; i < times; i++) {
      const t0 = i * 0.85;
      setTimeout(() => this._thump(60, 0.2), t0 * 1000);
      setTimeout(() => this._thump(50, 0.16), t0 * 1000 + 250);
    }
  }

  _thump(freq, vol) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.62, t + 0.22);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.35);
  }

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
    gain.connect(this.reverbSend);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  signalPattern(good) {
    const seq = good ? [660, 660, 880] : [660, 520, 380];
    seq.forEach((f, i) => this.beep(f, 0.16, 0.13, i * 0.24));
  }

  foghorn() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(84, t);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, t);
    filter.frequency.linearRampToValueAtTime(170, t + 2.4);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.12, t + 0.4);
    gain.gain.setValueAtTime(0.12, t + 1.7);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverbSend);
    osc.start(t);
    osc.stop(t + 2.9);
  }

  thunder() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, t);
    filter.frequency.exponentialRampToValueAtTime(80, t + 3.0);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.34, t + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverbSend);
    src.start(t);
    src.stop(t + 3.5);
  }

  creak() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(130, t);
    osc.frequency.linearRampToValueAtTime(85, t + 0.7);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 640;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.06, t + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.9);
  }

  step() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 400 + Math.random() * 160;
    f.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.05, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + 0.2);
  }

  page() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2600;
    filter.Q.value = 1.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.1, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(t);
    src.stop(t + 0.4);
  }

  clunk() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(110, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.18);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.12, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    osc.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverbSend);
    osc.start(t);
    osc.stop(t + 0.35);
  }

  shimmer() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      setTimeout(() => this.note(f, 2.4, 0.075, 'music'), i * 140)
    );
  }

  click() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 620;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.04, t + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  buzz() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 92;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 700;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.075, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    osc.start(t);
    osc.stop(t + 0.7);
  }

  whisper() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1300, t);
    filter.frequency.linearRampToValueAtTime(650, t + 2.2);
    filter.Q.value = 2.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(0.1, t + 0.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    gain.connect(this.reverbSend);
    src.start(t);
    src.stop(t + 2.7);
  }
}
