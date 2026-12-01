// Procedural canvas textures — no image files, so the whole game stays one small folder.
import * as THREE from 'three';

function seeded(seed) {
  let s = Math.floor(seed) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function canvas2d(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { c, g: c.getContext('2d') };
}

function tex(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 2;
  return t;
}

function texClamp(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.ClampToEdgeWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.anisotropy = 2;
  return t;
}

/* soft round glow — halos, beam cores, moon path, lamp light */
export function softGlow(size = 128, stops) {
  const { c, g } = canvas2d(size, size);
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  const list = stops || [
    [0.0, 'rgba(255,255,255,1)'],
    [0.22, 'rgba(255,255,255,0.62)'],
    [0.55, 'rgba(255,255,255,0.16)'],
    [1.0, 'rgba(255,255,255,0)'],
  ];
  for (const [p, col] of list) grad.addColorStop(p, col);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return texClamp(c);
}

/* thin light ring — used for splash / ripple / beacon ring */
export function ringGlow(size = 128) {
  const { c, g } = canvas2d(size, size);
  const mid = size / 2;
  for (let i = 0; i < 10; i++) {
    const r = mid * (0.62 - i * 0.012);
    g.beginPath();
    g.arc(mid, mid, r, 0, Math.PI * 2);
    g.strokeStyle = `rgba(255,255,255,${0.05 + i * 0.02})`;
    g.lineWidth = 1.6 + i * 0.9;
    g.stroke();
  }
  return texClamp(c);
}

/* drifting low mist / fog bank */
export function mistTexture(seed = 3, size = 256) {
  const { c, g } = canvas2d(size, size);
  const r = seeded(seed);
  for (let i = 0; i < 26; i++) {
    const x = r() * size;
    const y = r() * size;
    const rad = size * (0.08 + r() * 0.24);
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, 'rgba(255,255,255,0.16)');
    grad.addColorStop(0.6, 'rgba(255,255,255,0.05)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
  }
  return tex(c);
}

/* night cloud bank for the sky */
export function cloudTexture(seed = 7) {
  const w = 512;
  const h = 256;
  const { c, g } = canvas2d(w, h);
  const r = seeded(seed);
  for (let i = 0; i < 30; i++) {
    const x = r() * w;
    const y = h * 0.2 + r() * h * 0.6;
    const rad = 30 + r() * 110;
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, 'rgba(255,255,255,0.13)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.05)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(x, y, rad * 1.5, rad * 0.62, 0, 0, Math.PI * 2);
    g.fill();
  }
  return tex(c);
}

/* breaking surf along the shore */
export function foamTexture(seed = 11) {
  const w = 512;
  const h = 96;
  const { c, g } = canvas2d(w, h);
  const r = seeded(seed);
  for (let i = 0; i < 90; i++) {
    const x = r() * w;
    const y = h * 0.4 + r() * h * 0.5;
    const rad = 8 + r() * 34;
    const grad = g.createRadialGradient(x, y, 0, x, y, rad);
    grad.addColorStop(0, 'rgba(255,255,255,0.34)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(x, y, rad * 1.6, rad * 0.45, 0, 0, Math.PI * 2);
    g.fill();
  }
  return tex(c);
}

/* stone / plaster grain for the tower */
export function stoneTexture(seed = 21) {
  const s = 256;
  const { c, g } = canvas2d(s, s);
  const r = seeded(seed);
  g.fillStyle = '#c7ccd2';
  g.fillRect(0, 0, s, s);
  for (let i = 0; i < 900; i++) {
    const x = r() * s;
    const y = r() * s;
    const a = 0.02 + r() * 0.08;
    g.fillStyle = r() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(30,36,44,${a})`;
    g.fillRect(x, y, 1 + r() * 3, 1 + r() * 3);
  }
  // damp streaks
  for (let i = 0; i < 22; i++) {
    const x = r() * s;
    const y = r() * s * 0.5;
    const len = 20 + r() * 120;
    const grad = g.createLinearGradient(x, y, x, y + len);
    grad.addColorStop(0, 'rgba(58,66,58,0.22)');
    grad.addColorStop(1, 'rgba(58,66,58,0)');
    g.fillStyle = grad;
    g.fillRect(x, y, 2 + r() * 6, len);
  }
  return tex(c);
}

/* a plaque / signboard with engraved text */
export function plateTexture(text, opts = {}) {
  const w = opts.w || 512;
  const h = opts.h || 256;
  const { c, g } = canvas2d(w, h);
  g.fillStyle = opts.bg || '#141d22';
  g.fillRect(0, 0, w, h);

  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, 'rgba(255,255,255,0.07)');
  grd.addColorStop(1, 'rgba(0,0,0,0.35)');
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);

  g.strokeStyle = opts.border || 'rgba(226,196,140,0.55)';
  g.lineWidth = Math.max(3, w * 0.012);
  g.strokeRect(g.lineWidth, g.lineWidth, w - g.lineWidth * 2, h - g.lineWidth * 2);

  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = opts.fg || '#e8d3a2';
  const lines = String(text).split('\n');
  const size = opts.size || Math.floor(h / (lines.length + 1.1));
  g.font = `${opts.weight || 'bold'} ${size}px "Iowan Old Style", Georgia, serif`;
  const start = h / 2 - ((lines.length - 1) * size * 1.2) / 2;
  lines.forEach((line, i) => {
    g.fillText(line, w / 2, start + i * size * 1.2);
  });
  return texClamp(c);
}

/* the memorial wall: forty names on wet stone */
export function namesTexture(names) {
  const w = 1024;
  const h = 768;
  const { c, g } = canvas2d(w, h);
  g.fillStyle = '#1b242b';
  g.fillRect(0, 0, w, h);
  const grd = g.createLinearGradient(0, 0, w, h);
  grd.addColorStop(0, 'rgba(90,116,132,0.18)');
  grd.addColorStop(0.5, 'rgba(0,0,0,0.25)');
  grd.addColorStop(1, 'rgba(120,96,64,0.16)');
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);

  g.strokeStyle = 'rgba(218,190,140,0.35)';
  g.lineWidth = 6;
  g.strokeRect(14, 14, w - 28, h - 28);

  g.textAlign = 'center';
  g.fillStyle = '#e3cfa4';
  g.font = 'bold 42px "Iowan Old Style", Georgia, serif';
  g.fillText('S.S. MALABAR · 1971', w / 2, 78);
  g.font = '22px "Iowan Old Style", Georgia, serif';
  g.fillStyle = 'rgba(226,196,140,0.7)';
  g.fillText('chalees naam · chalees zindagiyan', w / 2, 112);

  const cols = 4;
  const perCol = Math.ceil(names.length / cols);
  g.textAlign = 'left';
  g.font = '20px "Iowan Old Style", Georgia, serif';
  for (let i = 0; i < names.length; i++) {
    const col = Math.floor(i / perCol);
    const row = i % perCol;
    const x = 70 + col * ((w - 140) / cols);
    const y = 176 + row * 33;
    g.fillStyle = names[i].highlight ? '#ffdca0' : 'rgba(226,214,190,0.82)';
    g.fillText(names[i].name || names[i], x, y);
  }
  return texClamp(c);
}
