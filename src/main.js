import * as THREE from 'three';
import { buildWorld, groundHeight } from './world.js';
import { buildAreas } from './areas.js';
import { AmbientAudio } from './audio.js';
import { UI } from './ui.js';
import { createGame } from './game.js';
import { Narrator } from './voice.js';
import { makeSkyEnv } from './env.js';

const EYE = 1.65;
const $ = (id) => document.getElementById(id);

/* ------------------------------------------------------------------ */
/* renderer / scene / camera                                           */
/* ------------------------------------------------------------------ */
const stageEl = $('stage');
const canvas = $('scene');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.14;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a121c, 0.0118);

const camera = new THREE.PerspectiveCamera(74, 1, 0.1, 900);
camera.rotation.order = 'YXZ';
scene.add(camera);

const world = buildWorld(scene);
const refs = world.refs;

/* environment reflections — har mausam ka apna sky-box (three-playground trick) */
function refreshEnv() {
  const c = refs.envColors;
  if (!c) return;
  try {
    const tex = makeSkyEnv(renderer, {
      top: c.top, horizon: c.horizon, ground: c.ground, sun: c.sun,
      sunX: 0.24, sunY: 0.33,
    });
    if (tex && refs.setEnv) refs.setEnv(tex);
  } catch (err) {
    console.warn('Environment map available nahi — simple lighting.', err);
  }
}
if (refs.setMood) {
  const baseSetMood = refs.setMood;
  refs.setMood = (name) => {
    baseSetMood(name);
    refreshEnv();
  };
}
refreshEnv();

const areas = buildAreas(scene);
const colliders = world.colliders.concat(areas.colliders);

const audio = new AmbientAudio();
const narrator = new Narrator();
narrator.init();
narrator.setOn(true);
narrator.onState = (active) => audio.duck(active);
const ui = new UI();
ui.attachVoice(narrator);

const player = {
  pos: new THREE.Vector3(2, groundHeight(2, 46) + EYE, 46),
  yaw: 0,
  pitch: 0,
  bob: 0,
  area: 'main',
  surface: 'ground',
  crouch: false,
};

camera.position.copy(player.pos);
camera.rotation.set(0, 0, 0);

/* ------------------------------------------------------------------ */
/* torch                                                               */
/* ------------------------------------------------------------------ */
const torch = new THREE.SpotLight(0xffe8c4, 0, 46, Math.PI / 6.5, 0.5, 1.5);
camera.add(torch);
torch.visible = false;
const torchTarget = new THREE.Object3D();
torchTarget.position.set(0, -0.02, -12);
camera.add(torchTarget);
torch.target = torchTarget;

const torchConeGeo = new THREE.CylinderGeometry(3.0, 0.02, 13, 16, 1, true);
torchConeGeo.rotateX(-Math.PI / 2);
torchConeGeo.translate(0, 0, -6.5);
const torchCone = new THREE.Mesh(torchConeGeo, new THREE.MeshBasicMaterial({
  color: 0xffdcae, transparent: true, opacity: 0.016,
  blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
}));
torchCone.position.set(0.15, -0.15, 0);
torchCone.visible = false;
camera.add(torchCone);

/* ------------------------------------------------------------------ */
/* post — bloom + colour grade                                         */
/* ------------------------------------------------------------------ */
const grade = {
  uniforms: {
    tDiffuse: { value: null },
    time: { value: 0 },
    vig: { value: 0.85 },
    grain: { value: 0.04 },
    warm: { value: 0.12 },
    hurt: { value: 0 },
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: [
    'uniform sampler2D tDiffuse;',
    'uniform float time; uniform float vig; uniform float grain; uniform float warm; uniform float hurt;',
    'varying vec2 vUv;',
    'float rand(vec2 co){ return fract(sin(dot(co, vec2(12.9898,78.233))) * 43758.5453); }',
    'void main(){',
    '  vec3 c = texture2D(tDiffuse, vUv).rgb;',
    '  c = mix(c, c * vec3(1.07, 1.0, 0.9), warm);',
    '  vec2 d = vUv - 0.5;',
    '  float v = 1.0 - dot(d, d) * (0.95 * vig);',
    '  c *= clamp(v, 0.0, 1.0);',
    '  c += (rand(vUv * 1024.0 + time) - 0.5) * grain;',
    '  c = mix(c, vec3(0.62, 0.09, 0.07), hurt * 0.32);',
    '  gl_FragColor = vec4(c, 1.0);',
    '}',
  ].join('\n'),
};

let composer = null;
let bloomPass = null;
let gradePass = null;
let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.35);

/* ------------------------------------------------------------------ */
/* viewport: landscape stage (portrait phones rotate 90°)              */
/* ------------------------------------------------------------------ */
const view = { w: 0, h: 0, rotated: false };

function syncViewport() {
  const W = window.innerWidth;
  const H = window.innerHeight;
  view.rotated = H > W * 1.03;
  if (view.rotated) {
    stageEl.style.width = `${H}px`;
    stageEl.style.height = `${W}px`;
    stageEl.style.transform = 'rotate(90deg) translateY(-100%)';
    view.w = H;
    view.h = W;
  } else {
    stageEl.style.width = `${W}px`;
    stageEl.style.height = `${H}px`;
    stageEl.style.transform = 'none';
    view.w = W;
    view.h = H;
  }
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(view.w, view.h, false);
  camera.aspect = view.w / view.h;
  camera.updateProjectionMatrix();
  if (composer) {
    composer.setPixelRatio(pixelRatio);
    composer.setSize(view.w, view.h);
  }
}

syncViewport();

(async function setupComposer() {
  try {
    const [composerMod, renderMod, bloomMod, outputMod, shaderMod] = await Promise.all([
      import('three/addons/postprocessing/EffectComposer.js'),
      import('three/addons/postprocessing/RenderPass.js'),
      import('three/addons/postprocessing/UnrealBloomPass.js'),
      import('three/addons/postprocessing/OutputPass.js'),
      import('three/addons/postprocessing/ShaderPass.js'),
    ]);
    const c = new composerMod.EffectComposer(renderer);
    c.setPixelRatio(pixelRatio);
    c.setSize(view.w, view.h);
    c.addPass(new renderMod.RenderPass(scene, camera));
    bloomPass = new bloomMod.UnrealBloomPass(new THREE.Vector2(view.w, view.h), 0.62, 0.6, 0.42);
    c.addPass(bloomPass);
    gradePass = new shaderMod.ShaderPass(grade);
    c.addPass(gradePass);
    c.addPass(new outputMod.OutputPass());
    composer = c;
    syncViewport();
  } catch (err) {
    console.warn('Post-processing unavailable — plain render.', err);
  }
})();

function localPoint(e) {
  const rect = stageEl.getBoundingClientRect();
  if (view.rotated) {
    return { x: e.clientY - rect.top, y: rect.width - (e.clientX - rect.left) };
  }
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

function localDelta(dx, dy) {
  return view.rotated ? { x: dy, y: -dx } : { x: dx, y: dy };
}

/* ------------------------------------------------------------------ */
/* game wiring helpers                                                 */
/* ------------------------------------------------------------------ */
let game = null;
let elapsed = 0;

function lightning() {
  const flash = $('flash');
  flash.style.opacity = '0.5';
  setTimeout(() => { flash.style.opacity = '0'; }, 90);
  setTimeout(() => {
    flash.style.opacity = '0.26';
    setTimeout(() => { flash.style.opacity = '0'; }, 120);
  }, 240);
  if (refs.moonLight) {
    const base = refs.moonLight.intensity;
    refs.moonLight.intensity = base + 5;
    setTimeout(() => { if (refs.moonLight) refs.moonLight.intensity = base; }, 300);
  }
  audio.thunder();
}

function fadeTo(fn, hold = 620) {
  const fade = $('fade');
  fade.style.opacity = '1';
  setTimeout(() => {
    if (fn) fn();
    setTimeout(() => { fade.style.opacity = '0'; }, 160);
  }, hold);
}

function placePlayer(area, pos, yaw, pitch) {
  player.area = area;
  player.surface = 'ground';
  const y = area === 'main' ? groundHeight(pos.x, pos.z) + EYE : (areas.floors[area] || 0) + EYE;
  player.pos.set(pos.x, y, pos.z);
  player.yaw = typeof yaw === 'number' ? yaw : 0;
  player.pitch = typeof pitch === 'number' ? pitch : 0;
  areas.setActive(area);
  refs.setIndoor(area !== 'main');
  camera.position.copy(player.pos);
  camera.rotation.set(player.pitch, player.yaw, 0);
}

function teleport(h) {
  fadeTo(() => placePlayer(h.area || 'main', h.pos, h.yaw, h.pitch));
}

function teleportToArea(area, pos, yaw) {
  audio.creak();
  fadeTo(() => placePlayer(area, pos, yaw, 0));
}

const ctx = {
  scene, camera, player, refs, areas, audio, ui, view,
  teleport, teleportToArea, fadeTo, lightning, groundHeight, EYE,
  speak: (text) => narrator.speak(text),
  stopVoice: () => narrator.stop(),
};

game = createGame(ctx);

/* ------------------------------------------------------------------ */
/* input                                                               */
/* ------------------------------------------------------------------ */
const keys = {};
const stick = { active: false, id: -1, ox: 0, oy: 0, ux: 0, uy: 0, mag: 0, t0: 0, moved: 0 };
const STICK_LIMIT = 58;
const STICK_DEAD = 0.12;
let look = null;
let sens = 1;

const settings = { volume: 0.85, sensitivity: 1, invertY: false, quality: 'medium' };

function clampPitch() {
  const lim = Math.PI / 2 - 0.08;
  player.pitch = Math.max(-lim, Math.min(lim, player.pitch));
}

function startStick(e) {
  const p = localPoint(e);
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  stick.active = true;
  stick.id = e.pointerId;
  stick.ox = e.clientX;
  stick.oy = e.clientY;
  stick.ux = 0;
  stick.uy = 0;
  stick.mag = 0;
  stick.moved = 0;
  stick.t0 = performance.now();
  const base = $('stickBase');
  base.classList.remove('hidden');
  base.style.left = `${p.x - 66}px`;
  base.style.top = `${p.y - 66}px`;
  $('stickKnob').style.transform = 'translate(0px, 0px)';
  $('stickKnob').classList.remove('on');
  $('walkHint').classList.add('hidden');
}

function moveStick(e) {
  // screen is rotated 90deg on phones — convert the drag into stage space first
  const d = localDelta(e.clientX - stick.ox, e.clientY - stick.oy);
  const dx = d.x;
  const dy = d.y;
  const len = Math.hypot(dx, dy);
  const k = len > STICK_LIMIT ? STICK_LIMIT / len : 1;
  const kx = dx * k;
  const ky = dy * k;
  stick.moved = Math.max(stick.moved, len);
  const raw = Math.min(1, len / STICK_LIMIT);
  stick.mag = raw <= STICK_DEAD ? 0 : (raw - STICK_DEAD) / (1 - STICK_DEAD);
  if (len > 0.001) {
    stick.ux = dx / len;
    stick.uy = dy / len;
  } else {
    stick.ux = 0;
    stick.uy = 0;
  }
  const knob = $('stickKnob');
  knob.style.transform = `translate(${kx}px, ${ky}px)`;
  knob.classList.toggle('on', stick.mag > 0.02);
}

function endStick(e) {
  if (stick.active && e.pointerId === stick.id) {
    const quickTap = performance.now() - stick.t0 < 260 && stick.moved < 20;
    stick.active = false;
    stick.mag = 0;
    stick.ux = 0;
    stick.uy = 0;
    $('stickBase').classList.add('hidden');
    if (quickTap && game.state.started && !ui.isOpen()) {
      ui.say('Chalne ke liye ungli dabaye rakho aur LEFT hisse pe drag karo.', 2800);
    }
  }
  if (look && e.pointerId === look.id) look = null;
}

canvas.addEventListener('pointerdown', (e) => {
  if (!game.state.started || ui.isOpen()) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  const p = localPoint(e);
  const touchLike = e.pointerType === 'touch' || e.pointerType === 'pen' || e.pointerType === '';
  const leftZone = touchLike
    ? p.x < view.w * 0.45
    : (p.x < view.w * 0.32 && p.y > view.h * 0.45);
  if (leftZone && !stick.active) {
    e.preventDefault();
    startStick(e);
  } else if (!look) {
    look = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }
});

window.addEventListener('pointermove', (e) => {
  if (!game.state.started || ui.isOpen()) return;
  if (stick.active && e.pointerId === stick.id) {
    e.preventDefault();
    moveStick(e);
    return;
  }
  if (look && e.pointerId === look.id) {
    const dx = e.clientX - look.x;
    const dy = e.clientY - look.y;
    look.x = e.clientX;
    look.y = e.clientY;
    const d = localDelta(dx, dy);
    player.yaw -= d.x * 0.0032 * sens;
    player.pitch -= d.y * 0.0032 * sens * (settings.invertY ? -1 : 1);
    clampPitch();
  }
}, { passive: false });

window.addEventListener('pointerup', endStick);
window.addEventListener('pointercancel', endStick);
window.addEventListener('blur', () => {
  if (stick.active) {
    stick.active = false;
    stick.mag = 0;
    $('stickBase').classList.add('hidden');
  }
  look = null;
});

/* ------------------------------------------------------------------ */
/* settings + buttons                                                  */
/* ------------------------------------------------------------------ */
function applyQuality(level) {
  settings.quality = level;
  const pr = level === 'low' ? 0.95 : level === 'high' ? 1.9 : 1.35;
  pixelRatio = Math.min(window.devicePixelRatio || 1, pr);
  if (bloomPass) bloomPass.strength = level === 'low' ? 0.34 : level === 'high' ? 0.8 : 0.62;
  refs.shadowsOn = level !== 'low';
  if (refs.moonLight) refs.moonLight.castShadow = refs.shadowsOn && !refs.indoor;
  renderer.shadowMap.enabled = level !== 'low';
  syncViewport();
}

/* phone garam ho to khud graphics neeche kar do */
let perfAccum = 0;
let perfFrames = 0;
let autoDropped = false;

function watchPerformance(dt) {
  if (ui.isOpen()) {
    perfAccum = 0;
    perfFrames = 0;
    return;
  }
  perfAccum += dt;
  perfFrames += 1;
  if (perfFrames < 90) return;
  const avg = perfAccum / perfFrames;
  perfAccum = 0;
  perfFrames = 0;
  if (!autoDropped && settings.quality !== 'low' && avg > 1 / 26) {
    autoDropped = true;
    applyQuality('low');
    ui.toast('Graphics Low kar diya — phone ko aaram, game smooth.');
  }
}

function toggleTorch() {
  const on = !torch.visible;
  torch.visible = on;
  torch.intensity = on ? 42 : 0;
  torchCone.visible = on;
  $('btnTorch').classList.toggle('active', on);
  audio.click();
}

function toggleCrouch() {
  player.crouch = !player.crouch;
  $('btnCrouch').classList.toggle('active', player.crouch);
  audio.click();
}

function openJournal() {
  if (ui.isOpen()) return;
  audio.click();
  ui.journal(game.lettersData(), (id) => game.openLetter(id));
}

function openQuests() {
  if (ui.isOpen()) return;
  audio.click();
  const f = game.state.flags;
  ui.quests(game.questData(), [f.arunDone, f.pipeDone, f.oilDone].filter(Boolean).length);
}

let mapOpen = false;
function toggleMap() {
  if (ui.open) return;
  audio.click();
  mapOpen = ui.toggleMap(game.mapData());
  if (mapOpen) ui.hidePrompt();
}

function openGuide() {
  if (ui.isOpen()) return;
  audio.click();
  ui.guide([
    'CHALNA — screen ke LEFT hisse pe ungli rakh ke drag karo.',
    'GHOOMNA — RIGHT hisse pe drag karo.',
    'DEKHO — paas jaake neeche bada button dabao.',
    'CHHUPO — Sundar ke ghar mein parde ke peeche chhupo.',
    'MAP (◎) har jagah ka naksha. Chitthiyan (J), kaam (Q).',
    'Andhera ho to TORCH dabao.',
  ], false, $('objective').textContent);
}

function openSettings() {
  if (ui.isOpen()) return;
  audio.click();
  ui.settings({ ...settings, voice: narrator.on }, (patch) => {
    if (patch.volume != null) {
      settings.volume = patch.volume;
      audio.setVolume(patch.volume);
    }
    if (patch.sensitivity != null) {
      settings.sensitivity = patch.sensitivity;
      sens = patch.sensitivity;
    }
    if ('invertY' in patch) settings.invertY = patch.invertY;
    if ('voice' in patch) narrator.setOn(patch.voice);
    if (patch.quality) applyQuality(patch.quality);
  });
}

$('btnTorch').addEventListener('click', toggleTorch);
$('btnNext').addEventListener('click', () => {
  if (ui.isOpen() || !game.state.started) return;
  audio.click();
  game.showNext();
});
$('btnCrouch').addEventListener('click', toggleCrouch);
$('btnInteract').addEventListener('click', () => {
  if (ui.isOpen()) return;
  audio.click();
  game.interact();
});
$('btnJournal').addEventListener('click', openJournal);
$('btnQuests').addEventListener('click', openQuests);
$('btnMap').addEventListener('click', toggleMap);
$('btnGuide').addEventListener('click', openGuide);
$('btnSettings').addEventListener('click', openSettings);
$('mapClose').addEventListener('click', () => { mapOpen = false; ui.closeMap(); });
$('mapPanel').addEventListener('click', (e) => {
  if (e.target === $('mapPanel')) { mapOpen = false; ui.closeMap(); }
});

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (!game.state.started) return;
  if (e.code === 'KeyE') { if (!ui.isOpen()) { audio.click(); game.interact(); } }
  if (e.code === 'KeyF') toggleTorch();
  if (e.code === 'KeyC') toggleCrouch();
  if (e.code === 'KeyJ') openJournal();
  if (e.code === 'KeyQ') openQuests();
  if (e.code === 'KeyM') toggleMap();
  if (e.code === 'Escape') {
    if (ui.open) ui.closeOverlay();
    if (mapOpen) { mapOpen = false; ui.closeMap(); }
  }
  if (e.code === 'Space') e.preventDefault();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

window.addEventListener('resize', () => setTimeout(syncViewport, 60));
window.addEventListener('orientationchange', () => setTimeout(syncViewport, 220));

/* ------------------------------------------------------------------ */
/* movement                                                            */
/* ------------------------------------------------------------------ */
function collide(p) {
  for (const c of colliders) {
    if ((c.area || 'main') !== player.area) continue;
    if (c.type === 'circle') {
      const dx = p.x - c.x;
      const dz = p.z - c.z;
      const d = Math.hypot(dx, dz);
      if (d < c.r) {
        const k = d < 0.0001 ? 1 : c.r / d;
        p.x = c.x + dx * k;
        p.z = c.z + dz * k;
      }
    } else {
      const pad = 0.32;
      const minX = c.minX - pad;
      const maxX = c.maxX + pad;
      const minZ = c.minZ - pad;
      const maxZ = c.maxZ + pad;
      if (p.x > minX && p.x < maxX && p.z > minZ && p.z < maxZ) {
        const dl = p.x - minX;
        const dr = maxX - p.x;
        const db = p.z - minZ;
        const df = maxZ - p.z;
        const m = Math.min(dl, dr, db, df);
        if (m === dl) p.x = minX;
        else if (m === dr) p.x = maxX;
        else if (m === db) p.z = minZ;
        else p.z = maxZ;
      }
    }
  }
}

function gatherInput() {
  let f = 0;
  let s = 0;
  if (keys['KeyW'] || keys['ArrowUp']) f += 1;
  if (keys['KeyS'] || keys['ArrowDown']) f -= 1;
  if (keys['KeyD'] || keys['ArrowRight']) s += 1;
  if (keys['KeyA'] || keys['ArrowLeft']) s -= 1;
  if (stick.active && stick.mag > 0) {
    f += -stick.uy * stick.mag;
    s += stick.ux * stick.mag;
  }
  const mag = Math.hypot(f, s);
  if (mag > 1) {
    f /= mag;
    s /= mag;
  }
  return { f, s, mag: Math.min(1, mag) };
}

let lastStep = 0;

function updatePlayer(dt) {
  const input = gatherInput();
  const blocked = ui.isOpen();
  const moving = input.mag > 0.06 && !blocked;

  if (moving) {
    const running = stick.active && stick.mag > 0.9 && !player.crouch;
    const speed = player.crouch ? 1.9 : running ? 5.4 : 3.5;
    const fx = -Math.sin(player.yaw);
    const fz = -Math.cos(player.yaw);
    const rx = Math.cos(player.yaw);
    const rz = -Math.sin(player.yaw);
    player.pos.x += (fx * input.f + rx * input.s) * speed * dt;
    player.pos.z += (fz * input.f + rz * input.s) * speed * dt;

    if (elapsed - lastStep > 0.42) {
      lastStep = elapsed;
      audio.step();
    }
  }

  if (player.surface === 'tower') {
    const r = Math.hypot(player.pos.x, player.pos.z);
    if (r > 3.55) {
      player.pos.x *= 3.55 / r;
      player.pos.z *= 3.55 / r;
    }
    if (r < 2.5 && r > 0.0001) {
      player.pos.x *= 2.5 / r;
      player.pos.z *= 2.5 / r;
    }
    player.pos.y = refs.deckY + EYE;
  } else if (player.area === 'main') {
    const d = Math.hypot(player.pos.x, player.pos.z);
    if (d > 80) {
      player.pos.x *= 80 / d;
      player.pos.z *= 80 / d;
    }
    collide(player.pos);
    const target = groundHeight(player.pos.x, player.pos.z) + (player.crouch ? EYE * 0.64 : EYE);
    player.pos.y += (target - player.pos.y) * Math.min(1, dt * 12);
  } else {
    if (player.area === 'island') {
      const dx = player.pos.x - 700;
      const dz = player.pos.z + 700;
      const r = Math.hypot(dx, dz);
      if (r > 53) {
        player.pos.x = 700 + (dx / r) * 53;
        player.pos.z = -700 + (dz / r) * 53;
      }
    }
    collide(player.pos);
    const base = (areas.floors[player.area] || 0) + (player.crouch ? EYE * 0.64 : EYE);
    player.pos.y += (base - player.pos.y) * Math.min(1, dt * 14);
  }

  if (moving) player.bob += dt * 7.5;
  else player.bob *= 0.94;

  camera.position.set(
    player.pos.x,
    player.pos.y + Math.sin(player.bob) * 0.035,
    player.pos.z
  );
  camera.rotation.x = player.pitch;
  camera.rotation.y = player.yaw;
  camera.rotation.z = 0;

  torch.intensity = torch.visible ? 42 * (0.9 + Math.random() * 0.12) : 0;
  torchCone.material.opacity = torch.visible ? 0.012 + Math.random() * 0.008 : 0;
}

/* ------------------------------------------------------------------ */
/* waypoint beacon in the world                                        */
/* ------------------------------------------------------------------ */
const beacon = new THREE.Group();
beacon.visible = false;
scene.add(beacon);

const beaconBeam = new THREE.Mesh(
  new THREE.CylinderGeometry(0.16, 0.72, 12, 10, 1, true),
  new THREE.MeshBasicMaterial({
    color: 0xffcf8a, transparent: true, opacity: 0.15,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
  })
);
beaconBeam.position.y = 6;
beacon.add(beaconBeam);

const beaconRing = new THREE.Mesh(
  new THREE.TorusGeometry(1.3, 0.07, 6, 28),
  new THREE.MeshBasicMaterial({
    color: 0xffcf8a, transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  })
);
beaconRing.rotation.x = Math.PI / 2;
beaconRing.position.y = 0.15;
beacon.add(beaconRing);

function updateWaypoint(t) {
  const target = game.state.started ? game.waypoint() : null;
  if (!target || ui.isOpen()) {
    ui.waypoint(null, camera.position, player.yaw);
    beacon.visible = false;
    return;
  }
  const dist = ui.waypoint(target, camera.position, player.yaw);
  if (dist > 4.5) {
    beacon.visible = true;
    beacon.position.set(target.pos.x, target.pos.y - 1.25, target.pos.z);
    beaconRing.scale.setScalar(1 + Math.sin(t * 3) * 0.12);
    beaconBeam.material.opacity = 0.11 + Math.sin(t * 2.4) * 0.04;
  } else {
    beacon.visible = false;
  }
}

/* ------------------------------------------------------------------ */
/* minimap (GTA-style)                                                 */
/* ------------------------------------------------------------------ */
let mmTick = 0;
function updateMinimap() {
  mmTick += 1;
  if (mmTick % 4 !== 0) return;
  if (ui.isOpen()) {
    ui.minimap(game.mapData(), null, true);
    return;
  }
  const wp = game.waypoint ? game.waypoint() : null;
  ui.minimap(game.mapData(), wp, false);
}

$('minimap').addEventListener('pointerdown', (e) => {
  e.stopPropagation();
  if (!game.state.started || ui.isOpen()) return;
  toggleMap();
});

/* ------------------------------------------------------------------ */
/* start screen                                                        */
/* ------------------------------------------------------------------ */
function startGame() {
  audio.init();
  audio.setVolume(settings.volume);
  ui.showHud(true);
  $('start').classList.add('hidden');
  $('walkHint').classList.remove('hidden');
  setTimeout(() => $('walkHint').classList.add('hidden'), 14000);
  game.start();
}

$('startBtn').addEventListener('click', () => {
  audio.init();
  audio.click();
  $('start').classList.add('hidden');
  ui.showHud(true);
  ui.guide([
    'CHALNA — screen ke LEFT hisse pe ungli rakh ke drag karo.',
    'GHOOMNA — RIGHT hisse pe drag karo.',
    'DEKHO — paas jaake neeche bada button dabao.',
    'TEER (▲) upar batata hai kahan jana hai. Andhera ho to TORCH.',
    'Map (◎) se poora gaon dekho. Chitthiyan (J) kabhi bhi padh sakte ho.',
  ], true, 'Lighthouse ke andar jao — Dadaji ki chitthi desk pe hai.');
  const firstBtn = ui.el.cardActions.querySelector('.cardBtn');
  if (firstBtn) firstBtn.addEventListener('click', startGame);
});

/* ------------------------------------------------------------------ */
/* loop                                                                */
/* ------------------------------------------------------------------ */
let last = performance.now();
let nextLightning = 9;
let nextFog = 22;

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  elapsed += dt;

  watchPerformance(dt);

  if (game.state.started) {
    updatePlayer(dt);
    game.update(dt, elapsed);
    updateWaypoint(elapsed);
    updateMinimap();

    if (elapsed > nextFog) {
      const foggy = refs.moodName === 'storm' || refs.moodName === 'dusk' || refs.moodName === 'day';
      if (foggy) audio.foghorn();
      nextFog = elapsed + 34 + Math.random() * 30;
    }

    const stormy = refs.moodName === 'storm' || refs.moodName === 'dusk';
    audio.setIntensity(Math.min(1, (game.state.risk || 0) * 1.4));
    if (elapsed > nextLightning) {
      if (stormy) lightning();
      nextLightning = elapsed + (stormy ? 7 + Math.random() * 9 : 42 + Math.random() * 30);
    }
  }

  if (refs.baseExposure) {
    renderer.toneMappingExposure += (refs.baseExposure - renderer.toneMappingExposure) * Math.min(1, dt * 2.2);
  }

  world.update(dt, elapsed, camera);
  areas.update(dt, elapsed);

  if (composer && gradePass) {
    gradePass.uniforms.time.value = elapsed;
    gradePass.uniforms.hurt.value = Math.min(1, game.state.risk || 0);
    composer.render();
  } else {
    renderer.render(scene, camera);
  }
}

requestAnimationFrame(frame);

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
});
