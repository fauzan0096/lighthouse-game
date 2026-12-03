// Device ki apni aawaaz se narration — koi API key nahi, koi file nahi.
// speechSynthesis (Hindi voice agar ho) se chitthiyan aur mission sunayi dete hain.
export class Narrator {
  constructor() {
    this.supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    this.on = false;
    this.voice = null;
    this.onState = null;
  }

  init() {
    if (!this.supported) return;
    const pick = () => {
      let voices = [];
      try { voices = window.speechSynthesis.getVoices() || []; } catch (err) { voices = []; }
      this.voice =
        voices.find((v) => /hi[-_]IN/i.test(v.lang)) ||
        voices.find((v) => /^hi/i.test(v.lang)) ||
        voices.find((v) => /en[-_]IN/i.test(v.lang)) ||
        voices.find((v) => /en[-_]GB/i.test(v.lang)) ||
        voices[0] || null;
    };
    pick();
    try { window.speechSynthesis.onvoiceschanged = pick; } catch (err) { /* ignore */ }
  }

  speak(text, interrupt = true) {
    if (!this.on || !this.supported || !text) return;
    try {
      if (interrupt) window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      if (this.voice) u.voice = this.voice;
      u.lang = this.voice ? this.voice.lang : 'hi-IN';
      u.rate = 0.94;
      u.pitch = 0.96;
      u.volume = 1;
      u.onstart = () => { if (this.onState) this.onState(true); };
      u.onend = () => { if (this.onState) this.onState(false); };
      u.onerror = () => { if (this.onState) this.onState(false); };
      window.speechSynthesis.speak(u);
    } catch (err) {
      // device pe voice nahi — chup reh jao, game chalta rahe
    }
  }

  stop() {
    if (!this.supported) return;
    try { window.speechSynthesis.cancel(); } catch (err) { /* ignore */ }
  }

  setOn(on) {
    this.on = !!on;
    if (!this.on) this.stop();
  }
}
