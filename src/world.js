import * as THREE from 'three';
import * as M from './materials.js';

export const SEA_LEVEL = 0;

// The island: a flat-top plateau for the lighthouse, sloping down to the sea.
export function groundHeight(x, z) {
  const d = Math.hypot(x, z);
  const t = Math.min(1, Math.max(0, (d - 22) / 58));
  let h = 9 * (1 - t * t);
  const inland = Math.max(0, 1 - d / 70);
  h += (Math.sin(x * 0.14) * Math.cos(z * 0.11) * 0.75 + Math.sin((x + z) * 0.05) * 0.5) * inland;
  const flat = Math.max(0, 1 - d / 16);
  h = h * (1 - flat) + 9 * flat;
  if (d > 84) h -= (d - 84) * 0.9;
  return h;
}

export function buildWorld(scene) {
  const colliders = [];
  const refs = { lampPower: 0, positions: {}, indoor: false };
  const positions = refs.positions;
  const rand = (a, b) => a + Math.random() * (b - a);

  /* ------------------------------------------------------------------ */
  /* materials                                                           */
  /* ------------------------------------------------------------------ */
  const stoneMap = M.stoneTexture(7);
  stoneMap.repeat.set(3, 6);
  const matStone = new THREE.MeshStandardMaterial({ color: 0x9aa2ab, roughness: 0.92, map: stoneMap });
  const matWhite = new THREE.MeshStandardMaterial({ color: 0xd8dee6, roughness: 0.72, map: stoneMap });
  const matRed = new THREE.MeshStandardMaterial({ color: 0xa8443f, roughness: 0.86 });
  const matDark = new THREE.MeshStandardMaterial({ color: 0x1c222b, roughness: 0.95 });
  const matWood = new THREE.MeshStandardMaterial({ color: 0x5d4a3e, roughness: 1 });
  const matWoodDark = new THREE.MeshStandardMaterial({ color: 0x332922, roughness: 1 });
  const matRust = new THREE.MeshStandardMaterial({ color: 0x7a5138, roughness: 1 });
  const matBrass = new THREE.MeshStandardMaterial({ color: 0xb9904a, roughness: 0.4, metalness: 0.7 });
  const matGlass = new THREE.MeshStandardMaterial({
    color: 0xa8dcef, roughness: 0.1, metalness: 0.4,
    transparent: true, opacity: 0.2, side: THREE.DoubleSide,
  });
  const matWindowWarm = new THREE.MeshBasicMaterial({ color: 0xffc07a, transparent: true, opacity: 0.95 });
  const matWindowDark = new THREE.MeshBasicMaterial({ color: 0x2c3a47, transparent: true, opacity: 0.95 });
  const matGlow = new THREE.MeshBasicMaterial({ color: 0xffd9a0, transparent: true, opacity: 0.95 });
  const matHalo = (color, opacity) => new THREE.MeshBasicMaterial({
    color, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  });
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x464b53, roughness: 1, flatShading: true });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x4c7350, roughness: 1, flatShading: true });
  const netMat = new THREE.MeshStandardMaterial({ color: 0x6b6a52, roughness: 1, transparent: true, opacity: 0.85 });

  const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);

  /* ------------------------------------------------------------------ */
  /* lights                                                              */
  /* ------------------------------------------------------------------ */
  const hemi = new THREE.HemisphereLight(0x6b93c8, 0x1c232b, 2.9);
  scene.add(hemi);

  const ambient = new THREE.AmbientLight(0x2e4058, 1.25);
  scene.add(ambient);

  const moonLight = new THREE.DirectionalLight(0xc7dfff, 3.0);
  moonLight.position.set(-80, 100, -60);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.width = 1024;
  moonLight.shadow.mapSize.height = 1024;
  const shCam = moonLight.shadow.camera;
  shCam.left = -55; shCam.right = 55; shCam.top = 55; shCam.bottom = -55;
  shCam.near = 1; shCam.far = 320;
  shCam.updateProjectionMatrix();
  moonLight.shadow.bias = -0.0016;
  scene.add(moonLight);
  scene.add(moonLight.target);
  refs.hemi = hemi;
  refs.moonLight = moonLight;

  /* ------------------------------------------------------------------ */
  /* sky, stars, moon, clouds                                            */
  /* ------------------------------------------------------------------ */
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      topColor: { value: new THREE.Color(0x060b16) },
      bottomColor: { value: new THREE.Color(0x33496a) },
    },
    vertexShader: 'varying float vH; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vH = normalize(wp.xyz).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'uniform vec3 topColor; uniform vec3 bottomColor; varying float vH; void main(){ float t = clamp(vH * 0.5 + 0.5, 0.0, 1.0); vec3 c = mix(bottomColor, topColor, pow(t, 0.8)); gl_FragColor = vec4(c, 1.0); }',
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(460, 32, 16), skyMat);
  scene.add(sky);

  const starCount = 900;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const y = Math.random() * 0.85 + 0.12;
    const r = Math.sqrt(Math.max(0, 1 - y * y)) * 430;
    starPos[i * 3] = Math.cos(a) * r;
    starPos[i * 3 + 1] = y * 430;
    starPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: 0xd6e7fb, size: 1.9, sizeAttenuation: false,
    transparent: true, opacity: 0.85, fog: false, depthWrite: false,
  }));
  scene.add(stars);

  const moonBall = new THREE.Mesh(
    new THREE.SphereGeometry(9, 24, 18),
    new THREE.MeshBasicMaterial({ color: 0xf2f7ff, fog: false })
  );
  moonBall.position.set(-210, 150, -280);
  scene.add(moonBall);

  const moonHalo = new THREE.Mesh(new THREE.SphereGeometry(30, 20, 14), matHalo(0x9ec4f0, 0.14));
  moonHalo.position.copy(moonBall.position);
  scene.add(moonHalo);

  // clouds — slow, heavy, in front of the moon
  const cloudTex = M.cloudTexture(9);
  const clouds = new THREE.Group();
  for (let i = 0; i < 7; i++) {
    const a = rand(0, Math.PI * 2);
    const r = rand(140, 300);
    const mat = new THREE.MeshBasicMaterial({
      map: cloudTex, transparent: true, opacity: rand(0.18, 0.34),
      depthWrite: false, fog: false, color: 0x8fa6c4,
      side: THREE.DoubleSide,
    });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(rand(180, 320), rand(90, 150)), mat);
    plane.position.set(Math.cos(a) * r, rand(60, 120), Math.sin(a) * r);
    plane.rotation.y = -a + Math.PI / 2;
    plane.userData.drift = rand(0.4, 1.2);
    clouds.add(plane);
  }
  scene.add(clouds);

  /* ------------------------------------------------------------------ */
  /* ground                                                              */
  /* ------------------------------------------------------------------ */
  const groundGeo = new THREE.PlaneGeometry(230, 230, 150, 150);
  groundGeo.rotateX(-Math.PI / 2);
  {
    const pos = groundGeo.attributes.position;
    const col = new Float32Array(pos.count * 3);
    const grass = new THREE.Color(0x3a5743);
    const rockC = new THREE.Color(0x4b5159);
    const sand = new THREE.Color(0x655a45);
    const tmp = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = groundHeight(x, z);
      pos.setY(i, y);
      const d = Math.hypot(x, z);
      tmp.copy(grass);
      if (y < 3.5) tmp.lerp(sand, 0.55);
      if (d < 24) tmp.lerp(rockC, 0.4);
      const n = 0.86 + Math.random() * 0.26;
      col[i * 3] = tmp.r * n;
      col[i * 3 + 1] = tmp.g * n;
      col[i * 3 + 2] = tmp.b * n;
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    groundGeo.computeVertexNormals();
  }
  const ground = new THREE.Mesh(
    groundGeo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 })
  );
  ground.receiveShadow = true;
  scene.add(ground);
  refs.groundMat = ground.material;

  /* ------------------------------------------------------------------ */
  /* sea                                                                 */
  /* ------------------------------------------------------------------ */
  const seaGeo = new THREE.PlaneGeometry(460, 460, 64, 64);
  seaGeo.rotateX(-Math.PI / 2);
  const seaPos = seaGeo.attributes.position;
  const seaX = new Float32Array(seaPos.count);
  const seaZ = new Float32Array(seaPos.count);
  for (let i = 0; i < seaPos.count; i++) {
    seaX[i] = seaPos.getX(i);
    seaZ[i] = seaPos.getZ(i);
  }
  const sea = new THREE.Mesh(seaGeo, new THREE.MeshStandardMaterial({
    color: 0x1b3f55, roughness: 0.22, metalness: 0.6,
    emissive: 0x061724, emissiveIntensity: 1.2,
  }));
  sea.position.y = SEA_LEVEL;
  scene.add(sea);
  refs.seaMat = sea.material;

  const foamTex = M.foamTexture(4);
  foamTex.repeat.set(5, 1);
  const foam = new THREE.Mesh(
    new THREE.RingGeometry(66, 96, 72, 1),
    new THREE.MeshBasicMaterial({
      map: foamTex, color: 0xcfe6f2, transparent: true, opacity: 0.22,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
    })
  );
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = 0.35;
  scene.add(foam);

  const pathTex = M.softGlow(128);
  const moonPath = new THREE.Mesh(
    new THREE.PlaneGeometry(46, 200),
    new THREE.MeshBasicMaterial({
      map: pathTex, color: 0xbfd8f5, transparent: true, opacity: 0.16,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    })
  );
  moonPath.rotation.x = -Math.PI / 2;
  moonPath.rotation.z = 0.6;
  moonPath.position.set(-52, 0.5, -78);
  scene.add(moonPath);

  /* ------------------------------------------------------------------ */
  /* rocks, grass, dead trees                                            */
  /* ------------------------------------------------------------------ */
  const rockGeo = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 64; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = rand(24, 88);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const m = new THREE.Mesh(rockGeo, rockMat);
    m.position.set(x, groundHeight(x, z) - 0.3, z);
    const s = rand(0.6, 2.9);
    m.scale.set(s, s * rand(0.5, 1.1), s * rand(0.7, 1.2));
    m.rotation.set(rand(0, 3), rand(0, 3), rand(0, 3));
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
  }

  const tuftGeo = new THREE.ConeGeometry(0.22, 0.9, 4);
  for (let i = 0; i < 140; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = rand(18, 78);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const m = new THREE.Mesh(tuftGeo, grassMat);
    m.position.set(x, groundHeight(x, z) + 0.3, z);
    m.rotation.z = rand(-0.3, 0.3);
    m.scale.setScalar(rand(0.6, 1.5));
    scene.add(m);
  }

  const trunkGeo = new THREE.CylinderGeometry(0.14, 0.26, 1, 6);
  const branchGeo = new THREE.CylinderGeometry(0.05, 0.11, 1, 5);
  for (let i = 0; i < 11; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = rand(26, 66);
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    const gy = groundHeight(x, z);
    const tree = new THREE.Group();
    tree.position.set(x, gy, z);
    const th = rand(3.5, 6.5);
    const trunk = new THREE.Mesh(trunkGeo, matWoodDark);
    trunk.scale.y = th;
    trunk.position.y = th / 2;
    trunk.rotation.z = rand(-0.12, 0.12);
    trunk.castShadow = true;
    tree.add(trunk);
    for (let b = 0; b < 3; b++) {
      const br = new THREE.Mesh(branchGeo, matWoodDark);
      br.scale.y = rand(1.2, 2.2);
      br.position.set(rand(-0.4, 0.4), th * rand(0.6, 0.95), rand(-0.4, 0.4));
      br.rotation.z = rand(-0.9, 0.9);
      br.rotation.x = rand(-0.5, 0.5);
      br.castShadow = true;
      tree.add(br);
    }
    scene.add(tree);
  }

  /* ------------------------------------------------------------------ */
  /* lighthouse                                                          */
  /* ------------------------------------------------------------------ */
  const towerBaseY = groundHeight(0, 0);
  const roomH = 6.2;
  const wallT = 0.35;
  const lighthouse = new THREE.Group();
  lighthouse.position.set(0, towerBaseY, 0);
  scene.add(lighthouse);

  const roomFloor = box(6.6, 0.16, 6.6, matStone);
  roomFloor.position.y = 0.08;
  roomFloor.receiveShadow = true;
  lighthouse.add(roomFloor);

  const backW = box(6.2, roomH, wallT, matStone);
  backW.position.set(0, roomH / 2, -3.1);
  backW.castShadow = true;
  backW.receiveShadow = true;
  lighthouse.add(backW);

  const leftW = box(wallT, roomH, 6.2, matStone);
  leftW.position.set(-3.1, roomH / 2, 0);
  leftW.castShadow = true;
  leftW.receiveShadow = true;
  lighthouse.add(leftW);

  const rightW = box(wallT, roomH, 6.2, matStone);
  rightW.position.set(3.1, roomH / 2, 0);
  rightW.castShadow = true;
  rightW.receiveShadow = true;
  lighthouse.add(rightW);

  const frontL = box(2.15, roomH, wallT, matStone);
  frontL.position.set(-2.025, roomH / 2, 3.1);
  frontL.castShadow = true;
  lighthouse.add(frontL);

  const frontR = box(2.15, roomH, wallT, matStone);
  frontR.position.set(2.025, roomH / 2, 3.1);
  frontR.castShadow = true;
  lighthouse.add(frontR);

  const ceiling = box(6.9, 0.4, 6.9, matStone);
  ceiling.position.set(0, roomH + 0.2, 0);
  ceiling.castShadow = true;
  ceiling.receiveShadow = true;
  lighthouse.add(ceiling);

  const towerBottom = roomH + 0.4;
  const towerH = 18.6;
  const towerTop = towerBottom + towerH;

  const body = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.05, towerH, 32), matWhite);
  body.position.y = towerBottom + towerH / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  lighthouse.add(body);

  function towerR(y) {
    return 3.05 - (0.65 * y) / towerH;
  }

  for (const ly of [4.5, 11.5, 16.5]) {
    const r = towerR(ly);
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(r - 0.02, r + 0.04, 1.6, 32, 1, true),
      matRed
    );
    band.position.y = towerBottom + ly;
    band.castShadow = true;
    lighthouse.add(band);
  }

  for (const ly of [7, 10.5, 14, 18]) {
    const r = towerR(ly);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.9), matWindowDark);
    win.position.set(0, towerBottom + ly, r + 0.03);
    lighthouse.add(win);
    const streak = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 2.4), new THREE.MeshBasicMaterial({
      color: 0x4a3a2c, transparent: true, opacity: 0.32,
    }));
    streak.position.set(0, towerBottom + ly - 1.5, r + 0.02);
    lighthouse.add(streak);
  }

  for (const dx of [-0.95, 0.95]) {
    const post = box(0.22, 3.0, 0.5, matRust);
    post.position.set(dx, 1.5, 3.1);
    post.castShadow = true;
    lighthouse.add(post);
  }
  const lintel = box(2.24, 0.28, 0.5, matRust);
  lintel.position.set(0, 3.05, 3.1);
  lighthouse.add(lintel);

  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 0.62),
    new THREE.MeshBasicMaterial({ map: M.plateTexture('DURGAPUR · 1871', { w: 512, h: 148 }), transparent: true })
  );
  plaque.position.set(0, 3.62, 3.36);
  lighthouse.add(plaque);

  const doorSlab = box(0.14, 2.7, 1.7, matWoodDark);
  doorSlab.position.set(-1.45, 1.35, 2.45);
  doorSlab.rotation.y = 1.15;
  doorSlab.castShadow = true;
  lighthouse.add(doorSlab);

  const doorGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.75), matHalo(0xffb877, 0.1));
  doorGlow.position.set(0, 1.38, 3.32);
  lighthouse.add(doorGlow);
  positions.door = new THREE.Vector3(0, towerBaseY + 1.2, 4.4);

  const porchPost = box(0.14, 2.4, 0.14, matWoodDark);
  porchPost.position.set(2.5, 1.2, 3.9);
  lighthouse.add(porchPost);
  const porchLantern = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), matGlow);
  porchLantern.position.set(2.5, 2.45, 3.9);
  lighthouse.add(porchLantern);
  const porchHaloTex = M.softGlow(96);
  const porchHaloSprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: porchHaloTex, color: 0xffc07a, transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  porchHaloSprite.scale.setScalar(2.6);
  porchHaloSprite.position.set(2.5, 2.45, 3.9);
  lighthouse.add(porchHaloSprite);

  /* --- inside: lantern, desk, letter, shelves, ladder, museum door --- */
  const roomLight = new THREE.PointLight(0xffb877, 16, 13, 1.8);
  roomLight.position.set(0, 3.2, -0.6);
  lighthouse.add(roomLight);
  refs.roomLight = roomLight;

  const lampCord = box(0.04, 1.1, 0.04, matDark);
  lampCord.position.set(0, 4.1, -0.6);
  lighthouse.add(lampCord);
  const roomBulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), matGlow);
  roomBulb.position.set(0, 3.15, -0.6);
  lighthouse.add(roomBulb);
  const roomBulbHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: porchHaloTex, color: 0xffc07a, transparent: true, opacity: 0.42,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  roomBulbHalo.scale.setScalar(2.2);
  roomBulbHalo.position.set(0, 3.15, -0.6);
  lighthouse.add(roomBulbHalo);

  const deskTop = box(1.7, 0.12, 0.95, matWoodDark);
  deskTop.position.set(0.9, 0.9, -1.4);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  lighthouse.add(deskTop);
  for (const lx of [0.25, 1.55]) {
    for (const lz of [-1.75, -1.05]) {
      const leg = box(0.1, 0.86, 0.1, matWoodDark);
      leg.position.set(lx, 0.43, lz);
      lighthouse.add(leg);
    }
  }
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.6), matGlow);
  paper.rotation.x = -Math.PI / 2;
  paper.rotation.z = 0.28;
  paper.position.set(0.9, 0.98, -1.45);
  lighthouse.add(paper);
  positions.letter = new THREE.Vector3(0.9, towerBaseY + 1.15, -1.25);

  const inkpot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.1, 10), matDark);
  inkpot.position.set(1.35, 1.0, -1.6);
  lighthouse.add(inkpot);

  const shelf = box(1.6, 0.1, 0.36, matWoodDark);
  shelf.position.set(-1.7, 1.7, -2.85);
  lighthouse.add(shelf);
  const shelf2 = box(1.6, 0.1, 0.36, matWoodDark);
  shelf2.position.set(-1.7, 2.5, -2.85);
  lighthouse.add(shelf2);
  for (let i = 0; i < 9; i++) {
    const b = box(0.09, rand(0.22, 0.34), 0.24, i % 3 === 0 ? matRust : matWood);
    b.position.set(-2.35 + i * 0.16, (i % 2 ? 1.86 : 2.66), -2.85);
    b.rotation.z = rand(-0.05, 0.05);
    lighthouse.add(b);
  }

  const chairSeat = box(0.55, 0.1, 0.55, matWood);
  chairSeat.position.set(0.9, 0.5, -0.7);
  lighthouse.add(chairSeat);
  const chairBack = box(0.55, 0.62, 0.09, matWood);
  chairBack.position.set(0.9, 0.8, -0.95);
  lighthouse.add(chairBack);

  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.4), new THREE.MeshStandardMaterial({
    color: 0x5d3b34, roughness: 1,
  }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(-0.4, 0.17, 0.6);
  rug.receiveShadow = true;
  lighthouse.add(rug);

  for (const lx of [-1.55, -0.85]) {
    const railM = box(0.09, roomH - 0.3, 0.09, matWood);
    railM.position.set(lx, (roomH - 0.3) / 2, -2.78);
    lighthouse.add(railM);
  }
  for (let r = 0; r < 7; r++) {
    const rung = box(0.78, 0.07, 0.07, matWood);
    rung.position.set(-1.2, 0.55 + r * 0.78, -2.78);
    lighthouse.add(rung);
  }
  positions.stairs = new THREE.Vector3(-1.2, towerBaseY + 1.35, -2.05);

  // back room door (Dadaji's museum) — left wall
  const museumDoor = box(0.1, 2.3, 1.15, matWoodDark);
  museumDoor.position.set(-3.05, 1.15, 1.6);
  lighthouse.add(museumDoor);
  const museumPlate = new THREE.Mesh(
    new THREE.PlaneGeometry(1.0, 0.26),
    new THREE.MeshBasicMaterial({ map: M.plateTexture('MUSEUM', { w: 384, h: 110 }), transparent: true })
  );
  museumPlate.rotation.y = Math.PI / 2;
  museumPlate.position.set(-2.98, 1.85, 1.6);
  lighthouse.add(museumPlate);
  positions.museumDoor = new THREE.Vector3(-2.4, towerBaseY + 1.3, 1.6);

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(4.05, 4.05, 0.5, 32), matStone);
  deck.position.y = towerTop + 0.25;
  deck.castShadow = true;
  deck.receiveShadow = true;
  lighthouse.add(deck);

  const deckTopLocal = towerTop + 0.5;
  refs.deckY = towerBaseY + deckTopLocal;

  const postGeo = new THREE.BoxGeometry(0.09, 1.05, 0.09);
  for (let i = 0; i < 28; i++) {
    if (i % 8 === 3) continue;
    const a = (i / 28) * Math.PI * 2;
    const p = new THREE.Mesh(postGeo, matDark);
    p.position.set(Math.cos(a) * 3.78, deckTopLocal + 0.5, Math.sin(a) * 3.78);
    p.castShadow = true;
    lighthouse.add(p);
  }
  const rail = new THREE.Mesh(new THREE.TorusGeometry(3.78, 0.055, 6, 46), matDark);
  rail.rotation.x = Math.PI / 2;
  rail.position.y = deckTopLocal + 0.98;
  lighthouse.add(rail);

  const housing = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.3, 24), matDark);
  housing.position.y = deckTopLocal + 0.15;
  lighthouse.add(housing);

  const lanternGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 3.0, 24, 1, true),
    matGlass
  );
  lanternGlass.position.y = deckTopLocal + 1.6;
  lighthouse.add(lanternGlass);

  const mullGeo = new THREE.BoxGeometry(0.09, 3.0, 0.09);
  for (let i = 0; i < 12; i++) {
    if (i === 5) continue;
    const a = (i / 12) * Math.PI * 2;
    const m = new THREE.Mesh(mullGeo, matDark);
    m.position.set(Math.cos(a) * 2.18, deckTopLocal + 1.6, Math.sin(a) * 2.18);
    m.rotation.y = -a;
    m.castShadow = true;
    lighthouse.add(m);
  }

  const lampY = deckTopLocal + 2.0;
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0x2b2416, emissive: 0xffd79a, emissiveIntensity: 0.0, roughness: 0.35,
  });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.85, 22, 18), lampMat);
  lamp.position.y = lampY;
  lighthouse.add(lamp);
  refs.lampMat = lampMat;
  refs.lamp = lamp;

  const lampHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: M.softGlow(128), color: 0xffd79a, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  lampHalo.scale.setScalar(7);
  lampHalo.position.y = lampY;
  lighthouse.add(lampHalo);
  refs.lampHalo = lampHalo;

  const lensRing = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.14, 8, 30), matBrass);
  lensRing.rotation.x = Math.PI / 2;
  lensRing.position.y = lampY;
  lighthouse.add(lensRing);

  const lampLight = new THREE.PointLight(0xffcf8a, 0, 55, 1.7);
  lampLight.position.set(0, lampY, 0);
  lighthouse.add(lampLight);
  refs.lampLight = lampLight;

  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.85, 2.3, 24), matRed);
  roof.position.y = deckTopLocal + 4.35;
  roof.rotation.z = 0.05;
  roof.castShadow = true;
  lighthouse.add(roof);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), matBrass);
  finial.position.set(0.1, deckTopLocal + 5.6, 0);
  lighthouse.add(finial);

  const beamPivot = new THREE.Group();
  beamPivot.position.y = lampY;
  lighthouse.add(beamPivot);

  const beamGeo = new THREE.CylinderGeometry(15, 0.35, 100, 20, 1, true);
  beamGeo.translate(0, 50, 0);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe9c0, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
  const beamA = new THREE.Mesh(beamGeo, beamMat);
  beamA.rotation.z = -Math.PI / 2;
  beamPivot.add(beamA);
  const beamB = new THREE.Mesh(beamGeo, beamMat);
  beamB.rotation.z = Math.PI / 2;
  beamPivot.add(beamB);
  refs.beamPivot = beamPivot;
  refs.beamMat = beamMat;

  positions.lever = new THREE.Vector3(0, refs.deckY + 1.05, 3.15);
  positions.descent = new THREE.Vector3(2.5, refs.deckY + 0.9, 1.2);

  const leverBase = box(0.5, 0.5, 0.3, matRust);
  leverBase.position.set(0, refs.deckY + 0.25, 3.25);
  scene.add(leverBase);
  const leverBar = box(0.12, 1.2, 0.12, matDark);
  leverBar.position.set(0, refs.deckY + 1.0, 3.25);
  leverBar.rotation.x = -0.35;
  scene.add(leverBar);

  colliders.push({ type: 'box', area: 'main', minX: -3.25, maxX: 3.25, minZ: -3.3, maxZ: -2.9 });
  colliders.push({ type: 'box', area: 'main', minX: -3.3, maxX: -2.9, minZ: -3.3, maxZ: 3.3 });
  colliders.push({ type: 'box', area: 'main', minX: 2.9, maxX: 3.3, minZ: -3.3, maxZ: 3.3 });
  colliders.push({ type: 'box', area: 'main', minX: -3.3, maxX: -0.95, minZ: 2.9, maxZ: 3.3 });
  colliders.push({ type: 'box', area: 'main', minX: 0.95, maxX: 3.3, minZ: 2.9, maxZ: 3.3 });

  /* ------------------------------------------------------------------ */
  /* keeper's ruined cottage                                             */
  /* ------------------------------------------------------------------ */
  const cabinX = -8.5;
  const cabinZ = 5.5;
  const cabinY = groundHeight(cabinX, cabinZ);
  const cabin = new THREE.Group();
  cabin.position.set(cabinX, cabinY, cabinZ);
  scene.add(cabin);

  const cabinFloor = box(4.2, 0.2, 4.2, matWood);
  cabinFloor.position.y = 0.1;
  cabinFloor.receiveShadow = true;
  cabin.add(cabinFloor);

  const backWall = box(4.2, 2.8, 0.2, matWood);
  backWall.position.set(0, 1.4, -2.0);
  backWall.castShadow = true;
  backWall.receiveShadow = true;
  cabin.add(backWall);

  const leftWall = box(0.2, 2.8, 4.2, matWood);
  leftWall.position.set(-2.0, 1.4, 0);
  leftWall.castShadow = true;
  cabin.add(leftWall);

  const rightWall = box(0.2, 2.8, 4.2, matWood);
  rightWall.position.set(2.0, 1.4, 0);
  rightWall.castShadow = true;
  cabin.add(rightWall);

  const cabinRoof = box(4.6, 0.22, 4.6, matWoodDark);
  cabinRoof.position.set(0.1, 2.95, 0);
  cabinRoof.rotation.z = 0.07;
  cabinRoof.castShadow = true;
  cabin.add(cabinRoof);

  const desktop = box(1.4, 0.12, 0.8, matWoodDark);
  desktop.position.set(0.2, 0.9, -1.2);
  cabin.add(desktop);

  colliders.push({ type: 'box', area: 'main', minX: cabinX - 2.15, maxX: cabinX + 2.15, minZ: cabinZ - 2.15, maxZ: cabinZ - 1.85 });
  colliders.push({ type: 'box', area: 'main', minX: cabinX - 2.15, maxX: cabinX - 1.85, minZ: cabinZ - 2.15, maxZ: cabinZ + 2.15 });
  colliders.push({ type: 'box', area: 'main', minX: cabinX + 1.85, maxX: cabinX + 2.15, minZ: cabinZ - 2.15, maxZ: cabinZ + 2.15 });

  /* ------------------------------------------------------------------ */
  /* generator shed                                                      */
  /* ------------------------------------------------------------------ */
  const shedX = 14;
  const shedZ = 4;
  const shedY = groundHeight(shedX, shedZ);
  const shed = new THREE.Group();
  shed.position.set(shedX, shedY, shedZ);
  scene.add(shed);

  const shedFloor = box(3.6, 0.2, 3.6, matStone);
  shedFloor.position.y = 0.1;
  shedFloor.receiveShadow = true;
  shed.add(shedFloor);

  const shedBack = box(0.2, 2.8, 3.6, matRust);
  shedBack.position.set(1.8, 1.4, 0);
  shedBack.castShadow = true;
  shed.add(shedBack);

  const shedA = box(3.6, 2.8, 0.2, matRust);
  shedA.position.set(0, 1.4, -1.8);
  shedA.castShadow = true;
  shed.add(shedA);

  const shedB = box(3.6, 2.8, 0.2, matRust);
  shedB.position.set(0, 1.4, 1.8);
  shedB.castShadow = true;
  shed.add(shedB);

  const shedRoof = box(4.0, 0.22, 4.0, matWoodDark);
  shedRoof.position.set(0, 2.95, 0);
  shedRoof.rotation.x = -0.05;
  shedRoof.castShadow = true;
  shed.add(shedRoof);

  const gen = box(1.3, 1.2, 1.1, matRust);
  gen.position.set(0.9, 0.7, 0);
  gen.castShadow = true;
  shed.add(gen);
  const flywheel = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.09, 8, 20), matBrass);
  flywheel.position.set(0.15, 0.75, 0.62);
  shed.add(flywheel);
  refs.flywheel = flywheel;
  const genLampMat = new THREE.MeshBasicMaterial({ color: 0xff8a4a, transparent: true, opacity: 0.2 });
  const genLamp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), genLampMat);
  genLamp.position.set(0.9, 1.42, 0);
  shed.add(genLamp);
  refs.genLampMat = genLampMat;

  colliders.push({ type: 'box', area: 'main', minX: shedX + 1.65, maxX: shedX + 1.95, minZ: shedZ - 1.95, maxZ: shedZ + 1.95 });
  colliders.push({ type: 'box', area: 'main', minX: shedX - 1.95, maxX: shedX + 1.95, minZ: shedZ - 1.95, maxZ: shedZ - 1.65 });
  colliders.push({ type: 'box', area: 'main', minX: shedX - 1.95, maxX: shedX + 1.95, minZ: shedZ + 1.65, maxZ: shedZ + 1.95 });

  positions.generator = new THREE.Vector3(shedX + 0.9, shedY + 1.0, shedZ);

  /* ------------------------------------------------------------------ */
  /* spark plugs                                                         */
  /* ------------------------------------------------------------------ */
  function makeSparkPlug(x, z, yOff) {
    const g = new THREE.Group();
    const gy = groundHeight(x, z);
    g.position.set(x, gy + yOff, z);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xc2cad3, roughness: 0.4, metalness: 0.75 });
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 10), bodyMat);
    core.castShadow = true;
    g.add(core);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), matGlow);
    tip.position.y = 0.22;
    g.add(tip);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: M.softGlow(96), color: 0xffb066, transparent: true, opacity: 0.55,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    halo.scale.setScalar(1.4);
    g.add(halo);
    g.rotation.z = 0.3;
    scene.add(g);
    return g;
  }

  const crateX = 4;
  const crateZ = 62;
  const crateY = groundHeight(crateX, crateZ);
  const crate = box(1.1, 1.0, 1.1, matWood);
  crate.position.set(crateX, crateY + 0.5, crateZ);
  crate.rotation.y = 0.3;
  crate.castShadow = true;
  crate.receiveShadow = true;
  scene.add(crate);
  colliders.push({ type: 'circle', area: 'main', x: crateX, z: crateZ, r: 0.95 });
  const fuseDock = makeSparkPlug(crateX + 0.1, crateZ - 0.2, 1.15);
  positions.fuseDock = new THREE.Vector3(crateX + 0.1, crateY + 1.45, crateZ - 0.2);

  const rockPileGeo = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 5; i++) {
    const rx = 9.5 + rand(-2.4, 2.4);
    const rz = 13 + rand(-2.4, 2.4);
    const rm = new THREE.Mesh(rockPileGeo, rockMat);
    rm.position.set(rx, groundHeight(rx, rz) - 0.1, rz);
    const rs = rand(0.7, 1.4);
    rm.scale.set(rs, rs * 0.7, rs);
    rm.rotation.set(rand(0, 3), rand(0, 3), rand(0, 3));
    rm.castShadow = true;
    rm.receiveShadow = true;
    scene.add(rm);
  }
  const fuseRock = makeSparkPlug(9.5, 13, 0.35);
  positions.fuseRock = new THREE.Vector3(9.5, groundHeight(9.5, 13) + 1.0, 13);

  const boatX = -26;
  const boatZ = 40;
  const boatY = groundHeight(boatX, boatZ);
  const boat = new THREE.Group();
  boat.position.set(boatX, boatY + 0.5, boatZ);
  boat.rotation.y = 0.7;
  boat.rotation.z = 0.16;
  scene.add(boat);
  const hull = box(4.6, 1.1, 1.6, matWoodDark);
  hull.castShadow = true;
  hull.receiveShadow = true;
  boat.add(hull);
  const gunwale = box(4.7, 0.16, 1.75, matWood);
  gunwale.position.y = 0.6;
  boat.add(gunwale);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.2, 8), matWoodDark);
  mast.position.set(-0.9, 1.9, 0);
  mast.rotation.z = 0.3;
  mast.castShadow = true;
  boat.add(mast);
  colliders.push({ type: 'circle', area: 'main', x: boatX, z: boatZ, r: 2.0 });

  const fuseBoat = makeSparkPlug(boatX + 0.6, boatZ - 0.9, 0.95);
  positions.fuseBoat = new THREE.Vector3(boatX + 0.6, boatY + 1.3, boatZ - 0.9);

  refs.fuses = { dock: fuseDock, rock: fuseRock, boat: fuseBoat };

  /* ------------------------------------------------------------------ */
  /* village                                                             */
  /* ------------------------------------------------------------------ */
  function makeHut(x, z, w, d, hh, wallColor, roofColor, lit) {
    const g = new THREE.Group();
    const gy = groundHeight(x, z);
    g.position.set(x, gy, z);
    const wallMat = new THREE.MeshStandardMaterial({ color: wallColor, roughness: 0.95 });
    const roofMat = new THREE.MeshStandardMaterial({ color: roofColor, roughness: 1 });

    const walls = box(w, hh, d, wallMat);
    walls.position.y = hh / 2;
    walls.castShadow = true;
    walls.receiveShadow = true;
    g.add(walls);

    const hutRoof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.82, hh * 0.66, 4), roofMat);
    hutRoof.position.y = hh + hh * 0.3;
    hutRoof.rotation.y = Math.PI / 4;
    hutRoof.castShadow = true;
    g.add(hutRoof);

    const door = box(0.9, 1.8, 0.12, matWoodDark);
    door.position.set(0, 0.9, d / 2 + 0.03);
    g.add(door);

    const winMat = lit ? matWindowWarm : matWindowDark;
    for (const wx of [-w * 0.3, w * 0.3]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.68), winMat);
      win.position.set(wx, hh * 0.62, d / 2 + 0.06);
      g.add(win);
    }
    if (lit) {
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({
        map: M.softGlow(96), color: 0xffb877, transparent: true, opacity: 0.45,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
      }));
      glow.scale.setScalar(5.5);
      glow.position.set(0, hh * 0.62, d / 2 + 0.5);
      g.add(glow);
    }

    const pot = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), matRust);
    pot.scale.y = 0.8;
    pot.position.set(w * 0.36, 0.24, d / 2 + 0.3);
    pot.castShadow = true;
    g.add(pot);

    scene.add(g);
    colliders.push({ type: 'box', area: 'main', minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
    return g;
  }

  makeHut(-19.5, -6.5, 4.6, 4.2, 2.9, 0x6b5c4b, 0x3a3024, false);
  makeHut(15.5, -15, 4.2, 4.0, 2.7, 0x62564a, 0x352d22, false);
  makeHut(26.5, 8, 4.0, 3.8, 2.6, 0x5f5346, 0x332a20, false);
  makeHut(-26, 16, 8.0, 7.0, 3.8, 0x7d6a52, 0x463323, true);
  positions.sundarDoor = new THREE.Vector3(-26, groundHeight(-26, 19.5) + 1.3, 19.9);

  const wellX = 1.5;
  const wellZ = -12;
  const wellY = groundHeight(wellX, wellZ);
  const well = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.45, 1.0, 16), matStone);
  well.position.set(wellX, wellY + 0.5, wellZ);
  well.castShadow = true;
  well.receiveShadow = true;
  scene.add(well);
  colliders.push({ type: 'circle', area: 'main', x: wellX, z: wellZ, r: 1.5 });

  const lanternSpots = [[4.5, 34], [-3.5, 6], [11, -3], [-13, 12]];
  lanternSpots.forEach(([lx, lz]) => {
    const gy = groundHeight(lx, lz);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 2.4, 8), matWoodDark);
    post.position.set(lx, gy + 1.2, lz);
    scene.add(post);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.28), matGlow);
    glass.position.set(lx, gy + 2.5, lz);
    scene.add(glass);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({
      map: M.softGlow(96), color: 0xffc07a, transparent: true, opacity: 0.35,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
    }));
    halo.scale.setScalar(3.4);
    halo.position.set(lx, gy + 2.5, lz);
    scene.add(halo);
  });

  const pathLight = new THREE.PointLight(0xffb877, 9, 22, 2);
  pathLight.position.set(2, groundHeight(2, 24) + 3, 24);
  scene.add(pathLight);

  function makeVillager(x, z, robe, shawl) {
    const g = new THREE.Group();
    const gy = groundHeight(x, z);
    g.position.set(x, gy, z);
    const robeMat = new THREE.MeshStandardMaterial({ color: robe, roughness: 0.95 });
    const shawlMat = new THREE.MeshStandardMaterial({ color: shawl, roughness: 1 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0x8a6349, roughness: 0.85 });

    const villagerBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.72, 6, 12), robeMat);
    villagerBody.position.y = 0.95;
    villagerBody.castShadow = true;
    g.add(villagerBody);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), skinMat);
    head.position.y = 1.6;
    head.castShadow = true;
    g.add(head);

    const shawlMesh = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.75, 10), shawlMat);
    shawlMesh.position.y = 1.34;
    shawlMesh.castShadow = true;
    g.add(shawlMesh);

    g.userData.baseY = gy;
    scene.add(g);
    return g;
  }

  const npcRaghav = makeVillager(-17, -3, 0x4a4942, 0x35322b);
  const npcLakshmi = makeVillager(13, -12, 0x5a3a3e, 0x7a4a40);
  const npcBaban = makeVillager(24, 6, 0x414b4e, 0x333c3b);

  positions.raghav = new THREE.Vector3(-17, groundHeight(-17, -3) + 1.35, -3);
  positions.lakshmi = new THREE.Vector3(13, groundHeight(13, -12) + 1.35, -12);
  positions.baban = new THREE.Vector3(24, groundHeight(24, 6) + 1.35, 6);
  positions.sundar = new THREE.Vector3(-22.6, groundHeight(-22.6, 12.4) + 1.3, 12.4);

  /* ------------------------------------------------------------------ */
  /* dock + path stones + fishing nets                                   */
  /* ------------------------------------------------------------------ */
  for (let i = 0; i < 14; i++) {
    const z = 78.4 + i * 1.15;
    const plank = box(2.4, 0.16, 1.05, matWood);
    plank.position.set(2, 1.6 + Math.sin(i * 0.8) * 0.05, z);
    plank.rotation.y = rand(-0.05, 0.05);
    plank.castShadow = true;
    plank.receiveShadow = true;
    scene.add(plank);
  }
  for (let i = 0; i < 7; i++) {
    const z = 78.4 + i * 2.2;
    for (const x of [0.7, 3.3]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 4.6, 8), matWoodDark);
      post.position.set(x, -0.5, z);
      post.castShadow = true;
      scene.add(post);
    }
  }

  const stoneGeo = new THREE.CylinderGeometry(0.55, 0.62, 0.16, 7);
  for (let i = 0; i < 34; i++) {
    const t = i / 33;
    const x = 2 + Math.sin(t * 3.2) * 3.0 - t * 1.5;
    const z = 64 - t * 60;
    const s = new THREE.Mesh(stoneGeo, matStone);
    s.position.set(x, groundHeight(x, z) + 0.06, z);
    s.rotation.y = rand(0, 3);
    s.scale.setScalar(rand(0.7, 1.2));
    s.receiveShadow = true;
    scene.add(s);
  }

  for (let i = 0; i < 3; i++) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.4, 6), matWoodDark);
    const px = -3 + i * 2.2;
    const pz = 58;
    pole.position.set(px, groundHeight(px, pz) + 1.2, pz);
    pole.rotation.z = rand(-0.08, 0.08);
    scene.add(pole);
  }
  const net = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.9), netMat);
  net.position.set(-0.9, groundHeight(-0.9, 58) + 2.0, 58);
  net.rotation.y = 0.08;
  net.rotation.z = 0.04;
  scene.add(net);

  const travelBoat = new THREE.Group();
  const tbX = 6.5;
  const tbZ = 82;
  travelBoat.position.set(tbX, 0.2, tbZ);
  travelBoat.rotation.y = -0.4;
  const tbHull = box(4.4, 1.0, 1.7, matWoodDark);
  tbHull.castShadow = true;
  travelBoat.add(tbHull);
  const tbDeck = box(4.0, 0.1, 1.5, matWood);
  tbDeck.position.y = 0.42;
  travelBoat.add(tbDeck);
  const tbMast = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.0, 8), matWoodDark);
  tbMast.position.set(-1.0, 1.8, 0);
  travelBoat.add(tbMast);
  const tbLamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), matGlow);
  tbLamp.position.set(1.9, 0.7, 0);
  travelBoat.add(tbLamp);
  scene.add(travelBoat);
  refs.travelBoat = travelBoat;
  positions.dock = new THREE.Vector3(tbX, 1.1, tbZ - 1.6);

  /* ------------------------------------------------------------------ */
  /* rain, mist, the far ship                                            */
  /* ------------------------------------------------------------------ */
  const RAIN = 1000;
  const rainPos = new Float32Array(RAIN * 6);
  const drops = [];
  for (let i = 0; i < RAIN; i++) {
    drops.push({
      x: rand(-32, 32), y: rand(-2, 32), z: rand(-32, 32),
      v: rand(21, 36), len: rand(0.5, 1.3),
    });
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({
    color: 0xc6e4f6, transparent: true, opacity: 0.32,
  }));
  rainLines.frustumCulled = false;
  scene.add(rainLines);

  const mistTex = M.mistTexture(13);
  const mistGroup = new THREE.Group();
  for (let i = 0; i < 9; i++) {
    const a = rand(0, Math.PI * 2);
    const r = rand(10, 70);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(rand(40, 90), rand(14, 30)),
      new THREE.MeshBasicMaterial({
        map: mistTex, color: 0x93a9bf, transparent: true, opacity: rand(0.1, 0.2),
        depthWrite: false, fog: true, side: THREE.DoubleSide,
      })
    );
    m.position.set(Math.cos(a) * r, groundHeight(Math.cos(a) * r, Math.sin(a) * r) + 2.4, Math.sin(a) * r);
    m.rotation.y = rand(0, Math.PI);
    m.userData.drift = rand(0.3, 0.9);
    mistGroup.add(m);
  }
  scene.add(mistGroup);

  const signalMat = new THREE.MeshBasicMaterial({ color: 0xffe0b0, transparent: true, opacity: 0, fog: false });
  const signal = new THREE.Mesh(new THREE.SphereGeometry(2.4, 12, 10), signalMat);
  signal.position.set(170, 18, -120);
  scene.add(signal);
  const signalHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: M.softGlow(128), color: 0xffe0b0, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  signalHalo.scale.setScalar(22);
  signalHalo.position.copy(signal.position);
  scene.add(signalHalo);
  refs.signal = signal;
  refs.signalMat = signalMat;
  refs.signalHalo = signalHalo;

  const ship = new THREE.Group();
  ship.position.set(176, 1.5, -126);
  ship.rotation.y = -0.5;
  const shipHull = box(26, 4.2, 7, new THREE.MeshStandardMaterial({ color: 0x0f1720, roughness: 1 }));
  shipHull.position.y = 1.4;
  ship.add(shipHull);
  const shipCabin = box(7, 3, 5, new THREE.MeshStandardMaterial({ color: 0x121b25, roughness: 1 }));
  shipCabin.position.set(-6, 4.2, 0);
  ship.add(shipCabin);
  for (const mx of [4, 8]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 16, 6), matDark);
    m.position.set(mx, 9, 0);
    ship.add(m);
  }
  scene.add(ship);

  refs.positions = positions;
  refs.npcs = [npcRaghav, npcLakshmi, npcBaban];
  refs.shadowsOn = true;
  refs.setIndoor = (v) => {
    refs.indoor = v;
    rainLines.visible = !v;
    mistGroup.visible = !v;
    pathLight.visible = !v;
    roomLight.visible = !v;
    lampLight.visible = !v;
    porchHaloSprite.visible = !v;
    if (moonLight) moonLight.castShadow = refs.shadowsOn && !v;
  };

  /* ------------------------------------------------------------------ */
  /* moods — har mission ka apna mausam                                   */
  /* ------------------------------------------------------------------ */
  const MOODS = {
    dusk: {
      hemiSky: 0x8f7a9c, hemiGround: 0x2a2230, hemiI: 2.4,
      amb: 0x4a3a42, ambI: 1.05,
      moon: 0xf0c8a8, moonI: 1.8, moonPos: [-90, 70, -40],
      skyTop: 0x161d31, skyBottom: 0x7c5f59,
      fog: 0x3b3a44, fogD: 0.0102,
      rain: 0.6, stars: 0.2, moonVis: false, exposure: 1.08,
    },
    day: {
      hemiSky: 0xc6d9e8, hemiGround: 0x55614f, hemiI: 3.1,
      amb: 0x8a9aa8, ambI: 1.15,
      moon: 0xdfe9f5, moonI: 2.9, moonPos: [-40, 120, 60],
      skyTop: 0x3d6486, skyBottom: 0xc6d6df,
      fog: 0xacbdc8, fogD: 0.0165,
      rain: 0, stars: 0, moonVis: false, exposure: 1.0,
    },
    storm: {
      hemiSky: 0x40556f, hemiGround: 0x191d24, hemiI: 1.9,
      amb: 0x27303c, ambI: 0.95,
      moon: 0x9fb6d8, moonI: 1.6, moonPos: [-60, 90, -70],
      skyTop: 0x070c17, skyBottom: 0x2b3949,
      fog: 0x1b2530, fogD: 0.0185,
      rain: 1, stars: 0.05, moonVis: false, exposure: 1.06,
    },
    night: {
      hemiSky: 0x6b93c8, hemiGround: 0x1c232b, hemiI: 2.5,
      amb: 0x2e4058, ambI: 1.05,
      moon: 0xc7dfff, moonI: 2.9, moonPos: [-80, 100, -60],
      skyTop: 0x060b16, skyBottom: 0x33496a,
      fog: 0x152234, fogD: 0.011,
      rain: 0.32, stars: 0.85, moonVis: true, exposure: 1.1,
    },
    dawn: {
      hemiSky: 0xd8b8a8, hemiGround: 0x4a4a42, hemiI: 2.7,
      amb: 0x7a6a66, ambI: 1.05,
      moon: 0xffd8b0, moonI: 2.3, moonPos: [70, 60, -120],
      skyTop: 0x2a3f63, skyBottom: 0xdcaa90,
      fog: 0xa89a9a, fogD: 0.0088,
      rain: 0, stars: 0.1, moonVis: false, exposure: 1.04,
    },
  };

  refs.moodName = 'dusk';
  refs.baseExposure = 1.08;
  refs.setMood = (name) => {
    const m = MOODS[name] || MOODS.dusk;
    refs.moodName = name;
    refs.baseExposure = m.exposure;
    hemi.color.setHex(m.hemiSky);
    hemi.groundColor.setHex(m.hemiGround);
    hemi.intensity = m.hemiI;
    ambient.color.setHex(m.amb);
    ambient.intensity = m.ambI;
    moonLight.color.setHex(m.moon);
    moonLight.intensity = m.moonI;
    moonLight.position.set(m.moonPos[0], m.moonPos[1], m.moonPos[2]);
    skyMat.uniforms.topColor.value.setHex(m.skyTop);
    skyMat.uniforms.bottomColor.value.setHex(m.skyBottom);
    scene.fog.color.setHex(m.fog);
    scene.fog.density = m.fogD;
    stars.material.opacity = m.stars;
    moonBall.visible = m.moonVis;
    moonHalo.visible = m.moonVis;
    rainLines.material.opacity = 0.06 + m.rain * 0.3;
    rainLines.visible = m.rain > 0 && !refs.indoor;
    if (refs.groundMat) {
      refs.groundMat.roughness = m.rain > 0.25 ? 0.6 : 0.95;
      refs.groundMat.metalness = m.rain > 0.25 ? 0.22 : 0;
    }
    if (refs.seaMat) refs.seaMat.metalness = 0.5 + m.rain * 0.2;
    for (const c of clouds.children) {
      c.material.opacity = name === 'day' ? 0.12 : name === 'dawn' ? 0.15 : 0.24;
    }
  };

  /* ------------------------------------------------------------------ */
  /* per-frame update                                                    */
  /* ------------------------------------------------------------------ */
  let frame = 0;

  function update(dt, t, camera) {
    for (let i = 0; i < seaPos.count; i++) {
      const x = seaX[i];
      const z = seaZ[i];
      const y = Math.sin(x * 0.11 + t * 1.1) * 0.5
        + Math.sin(z * 0.17 - t * 1.4) * 0.4
        + Math.sin((x + z) * 0.06 + t * 0.8) * 0.5;
      seaPos.setY(i, y);
    }
    seaPos.needsUpdate = true;
    frame += 1;
    if (frame % 3 === 0) seaGeo.computeVertexNormals();

    foam.material.opacity = 0.17 + Math.sin(t * 0.9) * 0.05;
    foam.rotation.z = t * 0.008;
    moonPath.material.opacity = 0.11 + Math.sin(t * 0.7) * 0.04;

    const power = refs.lampPower;
    if (power > 0.001) {
      const flicker = 0.9 + Math.sin(t * 11.3) * 0.04 + Math.sin(t * 3.1) * 0.06;
      beamPivot.rotation.y = t * 0.5;
      lampMat.emissiveIntensity = 3.6 * power * flicker;
      lampHalo.material.opacity = 0.5 * power * flicker;
      beamMat.opacity = 0.16 * power * flicker;
      lampLight.intensity = 130 * power * flicker;
      signalMat.opacity = power * (0.15 + 0.85 * Math.pow(Math.abs(Math.sin(t * 0.9)), 6));
      signalHalo.material.opacity = 0.35 * power;
      refs.genLampMat.opacity = 0.95;
    } else {
      refs.genLampMat.opacity = 0.2 + 0.15 * Math.sin(t * 2.0);
      lampHalo.material.opacity = 0;
      signalHalo.material.opacity = 0;
    }

    refs.flywheel.rotation.z = t * (power > 0.001 ? 6 : 0.15);

    for (let i = 0; i < refs.npcs.length; i++) {
      const g = refs.npcs[i];
      g.position.y = g.userData.baseY + Math.sin(t * 1.5 + i) * 0.012;
    }

    travelBoat.position.y = 0.2 + Math.sin(t * 0.8) * 0.07;
    travelBoat.rotation.z = Math.sin(t * 0.7) * 0.02;

    for (const c of clouds.children) {
      c.position.x += c.userData.drift * dt * 0.7;
      if (c.position.x > 340) c.position.x = -340;
      c.lookAt(camera.position.x, c.position.y, camera.position.z);
    }

    for (const m of mistGroup.children) {
      m.position.x += Math.sin(t * 0.1 + m.userData.drift) * dt * 0.5;
      m.rotation.y += dt * 0.02;
    }

    const p = rainPos;
    for (let i = 0; i < drops.length; i++) {
      const d = drops[i];
      d.y -= d.v * dt;
      if (d.y < -3) {
        d.y = 28 + Math.random() * 8;
        d.x = rand(-32, 32);
        d.z = rand(-32, 32);
      }
      const o = i * 6;
      p[o] = d.x;
      p[o + 1] = d.y;
      p[o + 2] = d.z;
      p[o + 3] = d.x + 0.05;
      p[o + 4] = d.y - d.len;
      p[o + 5] = d.z;
    }
    rainGeo.attributes.position.needsUpdate = true;
    rainLines.position.set(camera.position.x, 0, camera.position.z);

    stars.rotation.y = t * 0.002;
  }

  return { colliders, refs, update };
}
