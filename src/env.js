// Procedural sky-box → PMREM reflections. (three-playground ka trick: env map se
// metal, glass aur paani asli lagte hain — bina kisi image file ke.)
import * as THREE from 'three';

const pmremCache = new WeakMap();
const rtCache = new WeakMap();

function generator(renderer) {
  let g = pmremCache.get(renderer);
  if (!g) {
    g = new THREE.PMREMGenerator(renderer);
    if (typeof g.compileEquirectangularShader === 'function') g.compileEquirectangularShader();
    pmremCache.set(renderer, g);
  }
  return g;
}

const hex = (c) => '#' + (c >>> 0).toString(16).padStart(6, '0');

function rgba(color, a) {
  const r = (color >> 16) & 255;
  const g = (color >> 8) & 255;
  const b = color & 255;
  return `rgba(${r},${g},${b},${a})`;
}

// o: { top, horizon, ground, sun, sunX, sunY, strength }
export function makeSkyEnv(renderer, o) {
  if (!renderer || !o) return null;
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d');

  const grad = g.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, hex(o.top));
  grad.addColorStop(0.46, hex(o.horizon));
  grad.addColorStop(0.53, hex(o.horizon));
  grad.addColorStop(1, hex(o.ground));
  g.fillStyle = grad;
  g.fillRect(0, 0, w, h);

  // sooraj / chaand ka dhundhla nuqta — reflections mein kaam aata hai
  const sx = (o.sunX == null ? 0.26 : o.sunX) * w;
  const sy = (o.sunY == null ? 0.34 : o.sunY) * h;
  const rad = h * 0.45;
  const glow = g.createRadialGradient(sx, sy, 0, sx, sy, rad);
  glow.addColorStop(0, rgba(o.sun || 0xffffff, 0.9));
  glow.addColorStop(0.32, rgba(o.sun || 0xffffff, 0.38));
  glow.addColorStop(1, rgba(o.sun || 0xffffff, 0));
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;

  const pmrem = generator(renderer);
  const rt = pmrem.fromEquirectangular(tex);
  tex.dispose();

  const prev = rtCache.get(renderer);
  if (prev && prev !== rt) prev.dispose();
  rtCache.set(renderer, rt);
  return rt.texture;
}
