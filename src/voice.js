// Poori story bolti hai: jo bhi text screen pe aata hai, wahi awaaz mein bhi aata hai.
// Device ki apni voice (speechSynthesis) — koi API key nahi, koi audio file nahi.
// Hindi voice ho to Devanagari bolta hai, warna Hinglish ko en-IN voice se bolta hai.
// Lamba text chhote tukdon mein toड़ ke bolta hai, isliye iOS beech mein nahi kaatta.

const DICT = {
  meera: 'मीरा', dadaji: 'दादाजी', lighthouse: 'लाइटहाउस', roshni: 'रोशनी',
  roshniyan: 'रोशनियाँ', aur: 'और', ab: 'अब', abhi: 'अभी', kya: 'क्या', kuch: 'कुछ',
  koi: 'कोई', ka: 'का', ki: 'की', ke: 'के', ko: 'को', se: 'से', mein: 'में', main: 'मैं',
  hai: 'है', hain: 'हैं', tha: 'था', the: 'थे', thi: 'थी', nahi: 'नहीं', nahin: 'नहीं',
  ye: 'ये', yeh: 'ये', woh: 'वो', wo: 'वो', par: 'पर', bas: 'बस', sab: 'सब',
  sabke: 'सबके', sabko: 'सबको', karo: 'करो', karna: 'करना', karte: 'करते', kiya: 'किया',
  kar: 'कर', raha: 'रहा', rahi: 'रही', rahe: 'रहे', gaya: 'गया', gayi: 'गयी', gaye: 'गए',
  jao: 'जाओ', jaa: 'जा', aao: 'आओ', aaya: 'आया', aayi: 'आयी', aaj: 'आज', kal: 'कल',
  raat: 'रात', din: 'दिन', subah: 'सुबह', shaam: 'शाम', samundar: 'समुंदर',
  gaon: 'गाँव', gaaon: 'गाँव', barish: 'बारिश', baarish: 'बारिश', dhundh: 'धुंध',
  toofan: 'तूफ़ान', tofan: 'तूफ़ान', bijli: 'बिजली', chitthi: 'चिट्ठी',
  chitthiyan: 'चिट्ठियाँ', chitthiyon: 'चिट्ठियों', patthar: 'पत्थर', pattharon: 'पत्थरों',
  boat: 'बोट', jahaz: 'जहाज़', jahaaj: 'जहाज़', malabar: 'मालाबार', sundar: 'सुंदर',
  raghav: 'राघव', lakshmi: 'लक्ष्मी', baban: 'बाबन', arun: 'अरुण', generator: 'जनरेटर',
  spark: 'स्पार्क', plug: 'प्लग', tower: 'टावर', museum: 'म्यूज़ियम', diary: 'डायरी',
  ghanti: 'घंटी', darwaza: 'दरवाज़ा', darwaze: 'दरवाज़े', kamra: 'कमरा', kamre: 'कमरे',
  andar: 'अंदर', bahar: 'बाहर', upar: 'ऊपर', neeche: 'नीचे', saamne: 'सामने',
  door: 'दूर', paas: 'पास', jaldi: 'जल्दी', dheere: 'धीरे', sahi: 'सही', galat: 'गलत',
  sach: 'सच', jhooth: 'झूठ', dhokha: 'धोखा', raaz: 'राज़', saazish: 'साज़िश',
  chaalis: 'चालीस', chalis: 'चालीस', pachaas: 'पचास', paanch: 'पाँच', teen: 'तीन',
  do: 'दो', ek: 'एक', log: 'लोग', zindagi: 'ज़िंदगी', zindagiyan: 'ज़िंदगियाँ',
  maaf: 'माफ़', badla: 'बदला', chup: 'चुप', yaad: 'याद', yaadein: 'यादें', dil: 'दिल',
  aankh: 'आँख', aankhein: 'आँखें', lahar: 'लहर', machhli: 'मछली', langar: 'लंगर',
  chidiya: 'चिड़िया', chaand: 'चाँद', naksha: 'नक्शा', kram: 'क्रम', taala: 'ताला',
  saal: 'साल', saalon: 'सालों', barah: 'बारह', puraana: 'पुराना', purana: 'पुराना',
  naya: 'नया', nayi: 'नई', buzurg: 'बुज़ुर्ग', buzurgon: 'बुज़ुर्गों', keepers: 'कीपर्स',
  smuggler: 'स्मगलर', smugglers: 'स्मगलर्स', island: 'आइलैंड', dock: 'डॉक',
  shed: 'शेड', crate: 'क्रेट', pipe: 'पाइप', oil: 'तेल', lamp: 'लैंप', lantern: 'लालटेन',
  lever: 'लीवर', seedhi: 'सीढ़ी', hawa: 'हवा', baadal: 'बादल', durgapur: 'दुर्गापुर',
  konkan: 'कोंकण', theek: 'ठीक', hoga: 'होगा', hui: 'हुई', hua: 'हुआ', mile: 'मिले',
  mila: 'मिला', mili: 'मिली', dekho: 'देखो', dekha: 'देखा', dekhi: 'देखी',
  suno: 'सुनो', suna: 'सुना', batao: 'बताओ', bataya: 'बताया', raasta: 'रास्ता',
  raaste: 'रास्ते', kaam: 'काम', shuru: 'शुरू', khel: 'खेल', khelna: 'खेलना',
  khelo: 'खेलो', chalo: 'चलो', chalna: 'चलना', chalta: 'चलता', chalti: 'चलती',
  madad: 'मदद', baith: 'बैठ', soch: 'सोच', kaise: 'कैसे', kabhi: 'कभी', phir: 'फिर',
  ekdam: 'एकदम', saaf: 'साफ़', aawaz: 'आवाज़', awaaz: 'आवाज़', sunna: 'सुनना',
  mausam: 'मौसम', mission: 'मिशन', chapter: 'चैप्टर', ending: 'एंडिंग',
};

const CONS = [
  ['chh', 'छ'], ['kh', 'ख'], ['gh', 'घ'], ['ch', 'च'], ['jh', 'झ'], ['th', 'थ'],
  ['dh', 'ध'], ['ph', 'फ'], ['bh', 'भ'], ['sh', 'श'], ['k', 'क'], ['g', 'ग'],
  ['j', 'ज'], ['t', 'ट'], ['d', 'ड'], ['n', 'न'], ['p', 'प'], ['b', 'ब'], ['m', 'म'],
  ['y', 'य'], ['r', 'र'], ['l', 'ल'], ['v', 'व'], ['w', 'व'], ['s', 'स'], ['h', 'ह'],
  ['f', 'फ़'], ['z', 'ज़'], ['q', 'क'], ['x', 'क्स'],
];

const VOW = [
  ['aa', 'आ', 'ा'], ['ai', 'ऐ', 'ै'], ['au', 'औ', 'ौ'], ['ee', 'ई', 'ी'],
  ['ii', 'ई', 'ी'], ['oo', 'ऊ', 'ू'], ['uu', 'ऊ', 'ू'], ['ay', 'ए', 'े'],
  ['oy', 'ओ', 'ो'], ['a', 'अ', ''], ['i', 'इ', 'ि'], ['u', 'उ', 'ु'],
  ['e', 'ए', 'े'], ['o', 'ओ', 'ो'],
];

function wordToDev(raw) {
  const m = raw.match(/^([^A-Za-z]*)([A-Za-z]+)([^A-Za-z]*)$/);
  if (!m) return raw.replace(/\./g, '।');
  const pre = m[1];
  const word = m[2];
  const post = m[3].replace(/\./g, '।');
  const low = word.toLowerCase();
  if (DICT[low]) return pre + DICT[low] + post;
  const s = low;
  let out = '';
  let i = 0;
  let lastCons = false;
  while (i < s.length) {
    let hit = false;
    for (const [lat, dev] of CONS) {
      if (s.startsWith(lat, i)) {
        if (lastCons) out += '्';
        out += dev;
        i += lat.length;
        lastCons = true;
        hit = true;
        break;
      }
    }
    if (hit) continue;
    for (const v of VOW) {
      if (s.startsWith(v[0], i)) {
        out += lastCons ? v[2] : v[1];
        i += v[0].length;
        lastCons = false;
        hit = true;
        break;
      }
    }
    if (hit) continue;
    out += s[i];
    i += 1;
    lastCons = false;
  }
  return pre + out + post;
}

export function toDevanagari(text) {
  if (!text) return '';
  if (/[\u0900-\u097F]/.test(text)) return text;
  return String(text)
    .split(/\s+/)
    .filter(Boolean)
    .map(wordToDev)
    .join(' ');
}

// Lamba text chhote tukdon mein — iOS beech mein speech nahi kaatta.
function chunk(text, max) {
  const parts = [];
  let rest = String(text).trim();
  while (rest.length) {
    if (rest.length <= max) { parts.push(rest); break; }
    let cut = -1;
    for (let i = max; i > 40; i--) {
      const ch = rest[i - 1];
      if (ch === ' ' || ch === '।' || ch === '.' || ch === '!' || ch === '?' || ch === ',' || ch === ';') {
        cut = i;
        break;
      }
    }
    if (cut < 0) cut = max;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  return parts.filter(Boolean);
}

export class Narrator {
  constructor() {
    this.supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    this.on = false;
    this.voice = null;
    this.hindi = false;
    this.onState = null;
    this.queue = [];
    this.speaking = false;
    this.watchdog = null;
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
      this.hindi = !!(this.voice && /^hi/i.test(this.voice.lang));
    };
    pick();
    try { window.speechSynthesis.onvoiceschanged = pick; } catch (err) { /* ignore */ }
    if (!this.watchdog) {
      this.watchdog = setInterval(() => {
        if (!this.supported || !this.on) return;
        try {
          if (window.speechSynthesis.paused) window.speechSynthesis.resume();
        } catch (err) { /* ignore */ }
      }, 3500);
    }
  }

  /* mode 'flush' = naya card khula (purani baat khatam), 'append' = line jodo */
  speak(text, mode = 'append') {
    if (!this.on || !this.supported || !text) return;
    if (mode === 'flush') this.stop();
    const script = this.hindi ? toDevanagari(text) : String(text);
    const parts = chunk(script, this.hindi ? 150 : 190);
    for (const part of parts) {
      if (this.queue.length < 24) this.queue.push(part);
    }
    this._pump();
  }

  stop() {
    this.queue.length = 0;
    this.speaking = false;
    if (!this.supported) return;
    try { window.speechSynthesis.cancel(); } catch (err) { /* ignore */ }
    if (this.onState) this.onState(false);
  }

  _pump() {
    if (!this.supported || this.speaking || !this.queue.length) return;
    const text = this.queue.shift();
    this.speaking = true;
    let u = null;
    try {
      u = new SpeechSynthesisUtterance(text);
    } catch (err) {
      this.speaking = false;
      return;
    }
    if (this.voice) u.voice = this.voice;
    u.lang = this.voice ? this.voice.lang : 'hi-IN';
    u.rate = 0.94;
    u.pitch = 1;
    u.volume = 1;
    u.onstart = () => { if (this.onState) this.onState(true); };
    u.onend = () => {
      this.speaking = false;
      if (this.onState) this.onState(false);
      setTimeout(() => this._pump(), 90);
    };
    u.onerror = () => {
      this.speaking = false;
      if (this.onState) this.onState(false);
      setTimeout(() => this._pump(), 140);
    };
    try { window.speechSynthesis.speak(u); } catch (err) {
      this.speaking = false;
    }
  }

  setOn(on) {
    this.on = !!on;
    if (!this.on) this.stop();
  }
}
