// Saara DOM UI — HUD, cards, map, journal, quests, settings, endings.
const $ = (id) => document.getElementById(id);

export class UI {
  constructor() {
    this.el = {
      hud: $('hud'),
      chapterTag: $('chapterTag'),
      weatherChip: $('weatherChip'),
      objective: $('objective'),
      waypoint: $('waypoint'),
      waypointArrow: $('waypointArrow'),
      waypointLabel: $('waypointLabel'),
      waypointDist: $('waypointDist'),
      riskWrap: $('riskWrap'),
      riskBar: $('riskBar'),
      prompt: $('prompt'),
      promptLabel: $('promptLabel'),
      subtitle: $('subtitle'),
      toasts: $('toasts'),
      mapPanel: $('mapPanel'),
      mapCanvas: $('mapCanvas'),
      mapTitle: $('mapTitle'),
      mapFooter: $('mapFooter'),
      overlay: $('overlay'),
      card: $('card'),
      cardTitle: $('cardTitle'),
      cardBody: $('cardBody'),
      cardActions: $('cardActions'),
      titleCard: $('titleCard'),
      tcTitle: $('tcTitle'),
      tcSub: $('tcSub'),
      tcEyebrow: $('tcEyebrow'),
      ending: $('endingScreen'),
      endTitle: $('endTitle'),
      endBody: $('endBody'),
      endActions: $('endActions'),
      minimapWrap: $('minimapWrap'),
      minimap: $('minimap'),
      minimapZone: $('minimapZone'),
      minimapDist: $('minimapDist'),
    };
    this._open = false;
    this._onClose = null;
    this._promptText = '';
    this._subTimer = null;
    this._tcTimer = null;
    this._narrator = null;
  }

  attachVoice(narrator) { this._narrator = narrator; }

  _speak(text, mode = 'append') {
    if (!this._narrator || !text) return;
    try { this._narrator.speak(text, mode); } catch (err) { /* voice band — game chalta rahe */ }
  }

  get open() { return this._open; }
  isOpen() {
    return this._open
      || this.el.mapPanel.classList.contains('open')
      || !this.el.ending.classList.contains('hidden');
  }

  /* ---------------- basic text ---------------- */
  say(text, ms = 4200) {
    const s = this.el.subtitle;
    s.textContent = text;
    s.classList.remove('hidden');
    s.classList.remove('pop');
    void s.offsetWidth;
    s.classList.add('pop');
    if (this._subTimer) clearTimeout(this._subTimer);
    this._subTimer = setTimeout(() => s.classList.add('hidden'), ms);
  }

  toast(text) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = text;
    this.el.toasts.appendChild(t);
    setTimeout(() => {
      t.classList.add('out');
      setTimeout(() => t.remove(), 400);
    }, 2800);
  }

  objective(text) {
    this.el.objective.textContent = text;
  }

  chapter(tag) {
    this.el.chapterTag.textContent = tag;
  }

  weather(text) {
    if (!text) {
      this.el.weatherChip.classList.add('hidden');
      return;
    }
    this.el.weatherChip.textContent = text;
    this.el.weatherChip.classList.remove('hidden');
  }

  prompt(label) {
    if (!label) {
      if (this._promptText) {
        this.el.prompt.classList.add('hidden');
        this._promptText = '';
      }
      return;
    }
    if (label !== this._promptText) {
      this.el.promptLabel.textContent = label;
      this._promptText = label;
    }
    this.el.prompt.classList.remove('hidden');
  }

  risk(v) {
    if (v == null || v <= 0.001) {
      this.el.riskWrap.classList.add('hidden');
      return;
    }
    this.el.riskWrap.classList.remove('hidden');
    this.el.riskBar.style.width = `${Math.round(v * 100)}%`;
    this.el.riskWrap.classList.toggle('danger', v > 0.65);
  }

  waypoint(target, cameraPos, yaw) {
    if (!target) {
      this.el.waypoint.classList.add('hidden');
      return null;
    }
    const dx = target.pos.x - cameraPos.x;
    const dz = target.pos.z - cameraPos.z;
    const dist = Math.hypot(dx, dz);
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    const rx = Math.cos(yaw);
    const rz = -Math.sin(yaw);
    const dotF = (dx * fx + dz * fz) / (dist || 1);
    const dotR = (dx * rx + dz * rz) / (dist || 1);
    const deg = (Math.atan2(dotR, dotF) * 180) / Math.PI;
    this.el.waypointArrow.style.transform = `rotate(${deg}deg)`;
    this.el.waypointLabel.textContent = target.label;
    this.el.waypointDist.textContent = `${Math.round(dist)} m door`;
    this.el.waypoint.classList.remove('hidden');
    return dist;
  }

  /* ---------------- overlay card ---------------- */
  overlay(opts) {
    const el = this.el;
    el.cardTitle.textContent = opts.title || '';
    el.cardBody.innerHTML = '';
    if (opts.paragraphs) {
      for (const text of opts.paragraphs) {
        const p = document.createElement('p');
        p.className = 'letter';
        p.textContent = text;
        el.cardBody.appendChild(p);
      }
    }
    if (opts.node) el.cardBody.appendChild(opts.node);
    el.cardActions.innerHTML = '';
    for (const action of opts.actions || []) {
      const b = document.createElement('button');
      b.className = 'cardBtn' + (action.primary ? ' primary' : '');
      b.textContent = action.label;
      b.addEventListener('click', () => { if (action.onClick) action.onClick(); });
      el.cardActions.appendChild(b);
    }
    el.overlay.classList.remove('hidden');
    el.card.scrollTop = 0;
    this.el.prompt.classList.add('hidden');
    this._promptText = '';
    this._open = true;
    this._onClose = opts.onClose || null;
    if (opts.dialogue === true) {
      this._speak((opts.paragraphs || []).join(' '), 'flush');
    }
  }

  closeOverlay() {
    this.el.overlay.classList.add('hidden');
    this._open = false;
    if (this._onClose) {
      const fn = this._onClose;
      this._onClose = null;
      fn();
    }
  }

  /* ---------------- chapter title card ---------------- */
  titleCard(card, onDone) {
    const el = this.el;
    el.tcEyebrow.textContent = card.eyebrow || '';
    el.tcTitle.textContent = card.title || '';
    el.tcSub.textContent = card.sub || '';
    el.titleCard.classList.remove('hidden');
    el.titleCard.classList.add('show');
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      el.titleCard.classList.remove('show');
      setTimeout(() => {
        el.titleCard.classList.add('hidden');
        if (onDone) onDone();
      }, 520);
    };
    el.titleCard.onclick = finish;
    if (this._tcTimer) clearTimeout(this._tcTimer);
    this._tcTimer = setTimeout(finish, 2600);
  }

  showHud(v) {
    this.el.hud.classList.toggle('hidden', !v);
  }

  hidePrompt() {
    this.el.prompt.classList.add('hidden');
    this._promptText = '';
  }

  /* ---------------- map ---------------- */
  toggleMap(data) {
    const p = this.el.mapPanel;
    if (this._mapTimer) { clearTimeout(this._mapTimer); this._mapTimer = null; }
    if (p.classList.contains('open')) {
      p.classList.remove('open');
      this._mapTimer = setTimeout(() => p.classList.add('hidden'), 240);
      return false;
    }
    p.classList.remove('hidden');
    void p.offsetWidth;
    p.classList.add('open');
    this.drawMap(data);
    return true;
  }

  closeMap() {
    const p = this.el.mapPanel;
    if (this._mapTimer) { clearTimeout(this._mapTimer); this._mapTimer = null; }
    p.classList.remove('open');
    this._mapTimer = setTimeout(() => p.classList.add('hidden'), 240);
    this.hidePrompt();
  }

  drawMap(data) {
    const cv = this.el.mapCanvas;
    const rect = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(260, rect.width || 320);
    const h = Math.max(200, rect.height || 320);
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);

    this.el.mapTitle.textContent = data.zone || data.title || 'Naksha';
    this.el.mapFooter.textContent = data.footer || '';

    const pad = 18;
    const b = data.bounds;
    const availW = w - pad * 2;
    const availH = h - pad * 2;
    const spanX = Math.max(1, b.maxX - b.minX);
    const spanZ = Math.max(1, b.maxZ - b.minZ);
    const s = Math.min(availW / spanX, availH / spanZ);
    const cx = w / 2;
    const cy = h / 2;
    const midX = (b.minX + b.maxX) / 2;
    const midZ = (b.minZ + b.maxZ) / 2;
    const X = (x) => cx + (x - midX) * s;
    const Y = (z) => cy - (z - midZ) * s;

    // paper
    g.fillStyle = 'rgba(9,14,20,0.82)';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,206,138,0.22)';
    g.lineWidth = 1;
    for (let x = Math.ceil(b.minX / 10) * 10; x < b.maxX; x += 10) {
      g.beginPath();
      g.moveTo(X(x), pad);
      g.lineTo(X(x), h - pad);
      g.stroke();
    }
    for (let z = Math.ceil(b.minZ / 10) * 10; z < b.maxZ; z += 10) {
      g.beginPath();
      g.moveTo(pad, Y(z));
      g.lineTo(w - pad, Y(z));
      g.stroke();
    }

    for (const sh of data.shapes || []) {
      g.beginPath();
      if (sh.kind === 'circle' || sh.kind === 'dot' || sh.kind === 'ring') {
        g.arc(X(sh.x), Y(sh.z), Math.max(1.2, sh.r * s), 0, Math.PI * 2);
        if (sh.kind === 'circle' && sh.fill) {
          g.fillStyle = sh.color;
          g.fill();
        }
        g.strokeStyle = sh.color;
        g.lineWidth = sh.kind === 'dot' ? 0 : sh.kind === 'ring' ? 2 : 1.4;
        if (sh.kind === 'dot') { g.fillStyle = sh.color; g.fill(); }
        else g.stroke();
      } else if (sh.kind === 'rect') {
        const rw = Math.max(2, sh.w * s);
        const rh = Math.max(2, sh.d * s);
        g.rect(X(sh.x) - rw / 2, Y(sh.z) - rh / 2, rw, rh);
        g.fillStyle = sh.color;
        g.fill();
        g.strokeStyle = 'rgba(255,230,190,0.28)';
        g.lineWidth = 1;
        g.stroke();
      }
      if (sh.label) {
        g.fillStyle = 'rgba(240,232,218,0.86)';
        g.font = '10px "Iowan Old Style", Georgia, serif';
        g.fillText(sh.label, X(sh.x) + Math.max(4, sh.r ? sh.r * s : 4), Y(sh.z) - 4);
      }
    }

    for (const npc of data.npcs || []) {
      g.beginPath();
      g.arc(X(npc.x), Y(npc.z), 2.6, 0, Math.PI * 2);
      g.fillStyle = npc.color || '#9fd8ff';
      g.fill();
      g.fillStyle = 'rgba(220,232,245,0.8)';
      g.font = '9px "Iowan Old Style", Georgia, serif';
      g.fillText(npc.label, X(npc.x) + 5, Y(npc.z) + 3);
    }

    // player — canvas step for a world step is (dx, -dz), so forward is (fx, -fz)
    const p = data.player || { x: 0, z: 0, yaw: 0 };
    const px = X(p.x);
    const py = Y(p.z);
    const yaw = p.yaw || 0;
    const Fx = -Math.sin(yaw);
    const Fy = Math.cos(yaw);
    const Rx = -Fy;
    const Ry = Fx;
    const len = 9;
    g.beginPath();
    g.moveTo(px + Fx * len, py + Fy * len);
    g.lineTo(px - Fx * len * 0.35 + Rx * len * 0.5, py - Fy * len * 0.35 + Ry * len * 0.5);
    g.lineTo(px - Fx * len * 0.35 - Rx * len * 0.5, py - Fy * len * 0.35 - Ry * len * 0.5);
    g.closePath();
    g.fillStyle = '#ffd39a';
    g.fill();
    g.strokeStyle = 'rgba(20,16,10,0.7)';
    g.lineWidth = 1;
    g.stroke();
    g.beginPath();
    g.arc(px, py, 2.4, 0, Math.PI * 2);
    g.fillStyle = '#fff3dd';
    g.fill();

    // compass
    g.fillStyle = 'rgba(255,206,138,0.8)';
    g.font = '11px "Iowan Old Style", Georgia, serif';
    g.fillText('N', w - pad - 10, pad + 12);
    g.beginPath();
    g.moveTo(w - pad - 6, pad + 16);
    g.lineTo(w - pad - 10, pad + 26);
    g.lineTo(w - pad - 2, pad + 26);
    g.closePath();
    g.fill();
  }

  /* ---------------- minimap (GTA-style) ---------------- */
  minimap(data, target, hide) {
    const cv = this.el.minimap;
    if (!cv || !data) {
      if (this.el.minimapWrap) this.el.minimapWrap.style.visibility = 'hidden';
      return;
    }
    this.el.minimapWrap.style.visibility = hide ? 'hidden' : 'visible';
    if (hide) return;

    const rect = cv.getBoundingClientRect();
    const size = Math.max(100, Math.round(rect.width || 132));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(size * dpr)) {
      cv.width = Math.round(size * dpr);
      cv.height = Math.round(size * dpr);
    }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const R = size / 2 - 2;
    const zoom = size / 130;
    const p = data.player;
    const yaw = p.yaw || 0;

    g.save();
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.clip();

    g.fillStyle = '#0a151d';
    g.fillRect(0, 0, size, size);

    g.save();
    g.translate(cx, cy);
    g.rotate(yaw);
    g.scale(zoom, zoom);
    g.translate(-p.x, -p.z);

    for (const sh of data.shapes || []) {
      if (sh.kind === 'rect') {
        g.fillStyle = sh.color;
        g.fillRect(sh.x - sh.w / 2, sh.z - sh.d / 2, sh.w, sh.d);
        g.strokeStyle = 'rgba(255, 236, 205, 0.3)';
        g.lineWidth = 0.3;
        g.strokeRect(sh.x - sh.w / 2, sh.z - sh.d / 2, sh.w, sh.d);
      } else {
        g.beginPath();
        g.arc(sh.x, sh.z, Math.max(0.6, sh.r), 0, Math.PI * 2);
        if (sh.fill) { g.fillStyle = sh.color; g.fill(); }
        g.strokeStyle = sh.color;
        g.lineWidth = 0.9;
        g.stroke();
      }
    }

    for (const npc of data.npcs || []) {
      g.beginPath();
      g.arc(npc.x, npc.z, 1.7, 0, Math.PI * 2);
      g.fillStyle = npc.color || '#9fd8ff';
      g.fill();
    }
    g.restore();

    let dist = null;
    if (target) {
      const dx = target.pos.x - p.x;
      const dz = target.pos.z - p.z;
      const sx = dx * Math.cos(yaw) - dz * Math.sin(yaw);
      const sy = dx * Math.sin(yaw) + dz * Math.cos(yaw);
      let tx = cx + sx * zoom;
      let ty = cy + sy * zoom;
      const dd = Math.hypot(tx - cx, ty - cy);
      dist = dd / zoom;
      let clamped = false;
      if (dd > R - 12) {
        const k = (R - 12) / dd;
        tx = cx + (tx - cx) * k;
        ty = cy + (ty - cy) * k;
        clamped = true;
      }

      g.save();
      g.beginPath();
      g.setLineDash([3, 4]);
      g.strokeStyle = 'rgba(255, 206, 138, 0.5)';
      g.lineWidth = 1.1;
      g.moveTo(cx, cy);
      g.lineTo(tx, ty);
      g.stroke();
      g.restore();

      g.save();
      g.translate(tx, ty);
      g.rotate(Math.PI / 4);
      g.fillStyle = '#ffd39a';
      g.shadowColor = 'rgba(255, 200, 130, 0.9)';
      g.shadowBlur = 8;
      g.fillRect(-3.2, -3.2, 6.4, 6.4);
      g.restore();

      if (clamped) {
        const ang = Math.atan2(ty - cy, tx - cx);
        g.save();
        g.translate(tx, ty);
        g.rotate(ang);
        g.fillStyle = '#ffce8a';
        g.beginPath();
        g.moveTo(10, 0);
        g.lineTo(3, -4.4);
        g.lineTo(3, 4.4);
        g.closePath();
        g.fill();
        g.restore();
      }
      this.el.minimapDist.textContent = `${Math.round(dist)} m`;
    } else {
      this.el.minimapDist.textContent = '';
    }

    g.save();
    g.translate(cx, cy);
    g.fillStyle = '#fff6e6';
    g.shadowColor = 'rgba(255, 220, 170, 0.95)';
    g.shadowBlur = 7;
    g.beginPath();
    g.moveTo(0, -7);
    g.lineTo(5.4, 6);
    g.lineTo(0, 3);
    g.lineTo(-5.4, 6);
    g.closePath();
    g.fill();
    g.restore();

    const nx = cx + Math.sin(yaw) * (R - 9);
    const ny = cy - Math.cos(yaw) * (R - 9);
    g.fillStyle = 'rgba(255, 206, 138, 0.85)';
    g.font = '9px "Iowan Old Style", Georgia, serif';
    g.textAlign = 'center';
    g.fillText('N', nx, ny + 3);
    g.textAlign = 'left';

    g.beginPath();
    g.arc(cx, cy, R - 0.5, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(255, 206, 138, 0.32)';
    g.lineWidth = 1;
    g.stroke();

    this.el.minimapZone.textContent = data.zone || data.title || '';
  }

  /* ---------------- mission briefing ---------------- */
  mission(meta, onGo) {
    const wrap = document.createElement('div');
    wrap.className = 'mission';
    const head = document.createElement('div');
    head.className = 'missionHead';
    const a = document.createElement('span');
    a.className = 'mDay';
    a.textContent = meta.day;
    const b = document.createElement('span');
    b.className = 'mTime';
    b.textContent = meta.time;
    const c = document.createElement('span');
    c.className = 'mWeather';
    c.textContent = meta.weather;
    head.append(a, b, c);
    wrap.appendChild(head);
    for (const line of meta.brief) {
      const pr = document.createElement('p');
      pr.className = 'letter';
      pr.textContent = line;
      wrap.appendChild(pr);
    }
    if (meta.tip) {
      const tip = document.createElement('p');
      tip.className = 'hint';
      tip.textContent = meta.tip;
      wrap.appendChild(tip);
    }
    this.overlay({
      title: meta.tag,
      node: wrap,
      silent: true,
      actions: [{
        label: 'Chalo',
        onClick: () => { this.closeOverlay(); if (onGo) onGo(); },
      }],
    });
  }

  /* ---------------- journal + quests ---------------- */
  journal(letters, onPick) {
    if (!letters.length) {
      this.overlay({
        title: 'Chitthiyan',
        paragraphs: ['Abhi koi chitthi nahi mili. Lighthouse ke andar dekho.'],
        silent: true,
        actions: [{ label: 'Theek hai', onClick: () => this.closeOverlay() }],
      });
      return;
    }
    const wrap = document.createElement('div');
    wrap.className = 'listWrap';
    for (const l of letters) {
      const b = document.createElement('button');
      b.className = 'cardBtn wide';
      b.textContent = l.title;
      b.addEventListener('click', () => {
        this.closeOverlay();
        setTimeout(() => onPick(l.id), 120);
      });
      wrap.appendChild(b);
    }
    this.overlay({
      title: `Chitthiyan (${letters.length})`,
      node: wrap,
      silent: true,
      actions: [{ label: 'Band karo', onClick: () => this.closeOverlay() }],
    });
  }

  quests(list, trust) {
    const wrap = document.createElement('div');
    wrap.className = 'questWrap';
    for (const q of list) {
      const card = document.createElement('div');
      card.className = 'quest' + (q.done ? ' done' : q.found ? ' active' : '');
      const h = document.createElement('div');
      h.className = 'questHead';
      h.innerHTML = `<span>${q.title}</span><span class="qStatus">${q.status}</span>`;
      const p = document.createElement('p');
      p.textContent = q.done ? q.reward : q.desc;
      card.appendChild(h);
      card.appendChild(p);
      wrap.appendChild(card);
    }
    const note = document.createElement('p');
    note.className = 'hint';
    note.textContent = `Gaon ka bharosa: ${trust}/3. Do kaam poore karne par ek teesra ending khulta hai.`;
    wrap.appendChild(note);
    this.overlay({
      title: 'Kaam',
      node: wrap,
      silent: true,
      actions: [{ label: 'Band karo', onClick: () => this.closeOverlay() }],
    });
  }

  /* ---------------- settings ---------------- */
  settings(opts, onChange) {
    const wrap = document.createElement('div');
    wrap.className = 'settings';

    const volRow = document.createElement('label');
    volRow.className = 'setRow';
    volRow.innerHTML = '<span>Awaz</span>';
    const vol = document.createElement('input');
    vol.type = 'range';
    vol.min = '0';
    vol.max = '100';
    vol.value = String(Math.round(opts.volume * 100));
    vol.addEventListener('input', () => onChange({ volume: Number(vol.value) / 100 }));
    volRow.appendChild(vol);
    wrap.appendChild(volRow);

    const sensRow = document.createElement('label');
    sensRow.className = 'setRow';
    sensRow.innerHTML = '<span>Ghoomne ki raftar</span>';
    const sens = document.createElement('input');
    sens.type = 'range';
    sens.min = '40';
    sens.max = '200';
    sens.value = String(Math.round(opts.sensitivity * 100));
    sens.addEventListener('input', () => onChange({ sensitivity: Number(sens.value) / 100 }));
    sensRow.appendChild(sens);
    wrap.appendChild(sensRow);

    const invRow = document.createElement('label');
    invRow.className = 'setRow toggle';
    invRow.innerHTML = '<span>Ulta dekho (invert Y)</span>';
    const inv = document.createElement('input');
    inv.type = 'checkbox';
    inv.checked = !!opts.invertY;
    inv.addEventListener('change', () => onChange({ invertY: inv.checked }));
    invRow.appendChild(inv);
    wrap.appendChild(invRow);

    const voiceRow = document.createElement('label');
    voiceRow.className = 'setRow toggle';
    voiceRow.innerHTML = '<span>Bolne wala (awaaz)</span>';
    const voice = document.createElement('input');
    voice.type = 'checkbox';
    voice.checked = opts.voice !== false;
    voice.addEventListener('change', () => onChange({ voice: voice.checked }));
    voiceRow.appendChild(voice);
    wrap.appendChild(voiceRow);

    const qRow = document.createElement('div');
    qRow.className = 'setRow';
    qRow.innerHTML = '<span>Graphics</span>';
    const qWrap = document.createElement('div');
    qWrap.className = 'quality';
    ['Low', 'Medium', 'High'].forEach((label) => {
      const b = document.createElement('button');
      b.className = 'chipBtn' + (opts.quality === label.toLowerCase() ? ' on' : '');
      b.textContent = label;
      b.addEventListener('click', () => {
        qWrap.querySelectorAll('.chipBtn').forEach((x) => x.classList.remove('on'));
        b.classList.add('on');
        onChange({ quality: label.toLowerCase() });
      });
      qWrap.appendChild(b);
    });
    qRow.appendChild(qWrap);
    wrap.appendChild(qRow);

    const tip = document.createElement('p');
    tip.className = 'hint';
    tip.textContent = 'Phone garam ho to graphics Low karo. Landscape mein zyada dikhta hai.';
    wrap.appendChild(tip);

    this.overlay({
      title: 'Settings',
      node: wrap,
      silent: true,
      actions: [{ label: 'Band karo', onClick: () => this.closeOverlay() }],
    });
  }

  /* ---------------- guide ---------------- */
  guide(lines, firstTime, objective) {
    const wrap = document.createElement('div');
    wrap.className = 'guide';
    lines.forEach((line) => {
      const p = document.createElement('p');
      p.className = 'guideLine';
      p.textContent = line;
      wrap.appendChild(p);
    });
    const obj = document.createElement('p');
    obj.className = 'hint';
    obj.textContent = 'Abhi: ' + objective;
    wrap.appendChild(obj);
    this.overlay({
      title: firstTime ? 'Kaise khelna hai' : 'Madad',
      node: wrap,
      silent: true,
      actions: [{ label: firstTime ? 'Samajh gaya — chalo' : 'Band karo', onClick: () => this.closeOverlay() }],
    });
  }

  /* ---------------- level complete ---------------- */
  nextMission(label) {
    const b = $('btnNext');
    if (!b) return;
    if (!label) {
      b.classList.add('hidden');
      return;
    }
    b.textContent = 'Agla mission →';
    b.classList.remove('hidden');
  }

  levelComplete(data, onNext, onStay) {
    const wrap = document.createElement('div');
    wrap.className = 'levelDone';
    const badge = document.createElement('div');
    badge.className = 'ldBadge';
    badge.textContent = `Mission ${data.index || ''} poora`;
    wrap.appendChild(badge);
    const chips = document.createElement('div');
    chips.className = 'ldChips';
    (data.stats || []).forEach((s) => {
      const c = document.createElement('span');
      c.className = 'ldChip';
      c.textContent = s;
      chips.appendChild(c);
    });
    wrap.appendChild(chips);

    this.overlay({
      title: data.title || 'Mission poora',
      paragraphs: data.lines || [],
      node: wrap,
      silent: true,
      actions: [
        {
          label: data.nextLabel || 'Agla mission →',
          primary: true,
          onClick: () => { this.closeOverlay(); if (onNext) onNext(); },
        },
        {
          label: 'Yahin ruko',
          onClick: () => { this.closeOverlay(); if (onStay) onStay(); },
        },
      ],
    });
  }

  /* ---------------- ending ---------------- */
  ending(key, data, onReplay) {
    const el = this.el;
    this.closeOverlay();
    this._open = true;
    this.hidePrompt();
    el.endTitle.textContent = data.title;
    el.endBody.innerHTML = '';
    for (const text of data.paragraphs) {
      const p = document.createElement('p');
      p.className = 'letter';
      p.textContent = text;
      el.endBody.appendChild(p);
    }
    el.endActions.innerHTML = '';
    const again = document.createElement('button');
    again.className = 'bigBtn';
    again.textContent = 'Dobara khelo';
    again.addEventListener('click', onReplay);
    el.endActions.appendChild(again);
    const note = document.createElement('p');
    note.className = 'hint';
    const wrongs = { truth: ['silence', 'middle'], silence: ['truth', 'middle'], middle: ['truth', 'silence'] };
    const other = (wrongs[key] || ['silence'])[Math.floor(Math.random() * 2)];
    note.textContent = `Meera ne ye chuna. Kya doosra raasta behtar hota? ${other === 'truth' ? 'Shayad sach behtar hota… khel ke dekho.' : other === 'silence' ? 'Shayad chup rehna behtar hota… khel ke dekho.' : 'Shayad beech ka raasta behtar hota… khel ke dekho.'} Teen endings hain.`;
    el.endBody.appendChild(note);
    el.ending.classList.remove('hidden');
    el.ending.classList.add('show');
    el.ending.scrollTop = 0;
  }
}
