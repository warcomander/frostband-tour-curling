// arena3d.js — Three.js sheet seen from above at a broadcast tilt:
// house filling the right of frame, granite stones with handles,
// two sweepers working the amber frost band, crowd in the stands.

import { SHEET } from './config-rinks.js';

const TEAM_COLOR = { you: 0xe0232e, rival: 0x1c5fb8 };
let renderer, scene, camera, stoneGroup, sweeperGroup, trailMesh,
  predictedGroup, shardGroup, ghostGroup, clockPhase = 0;

function iceTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 192;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 192);
  grad.addColorStop(0, '#bcd9f2'); grad.addColorStop(0.5, '#e8f3fd');
  grad.addColorStop(1, '#a9cbe9');
  g.fillStyle = grad; g.fillRect(0, 0, 1024, 192);
  for (let i = 0; i < 9000; i++) {           // pebble grain
    g.fillStyle = Math.random() > 0.5 ? '#ffffffdd' : '#7fa8cfcc';
    g.fillRect(Math.random() * 1024, Math.random() * 192, 1.6, 1.6);
  }
  for (let i = 0; i < 46; i++) {             // skate-polish streaks
    g.strokeStyle = '#ffffff55'; g.lineWidth = 1 + Math.random() * 2;
    const y = Math.random() * 192;
    g.beginPath(); g.moveTo(Math.random() * 300, y);
    g.lineTo(700 + Math.random() * 324, y + (Math.random() - 0.5) * 14); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

function flatCircle(r, color, x, z, y = 0.012) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 56),
    new THREE.MeshStandardMaterial({ color, roughness: 0.55 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z);
  m.receiveShadow = true;
  return m;
}
function sheetLine(x, width, color, len = SHEET.width) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, len),
    new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.014, 0);
  return m;
}

function buildSheet(rinkHue) {
  const group = new THREE.Group();
  const ice = new THREE.Mesh(
    new THREE.PlaneGeometry(SHEET.length + 3, SHEET.width + 0.7),
    new THREE.MeshStandardMaterial({ map: iceTexture(), roughness: 0.32,
      metalness: 0.05 }));
  ice.rotation.x = -Math.PI / 2; ice.receiveShadow = true;
  group.add(ice);
  // The house: blue twelve-foot, white eight, red four, white button.
  group.add(flatCircle(SHEET.houseR, 0x1550a8, SHEET.houseX, 0));
  group.add(flatCircle(1.24, 0xffffff, SHEET.houseX, 0, 0.016));
  group.add(flatCircle(0.62, 0xc8102e, SHEET.houseX, 0, 0.02));
  group.add(flatCircle(SHEET.buttonR, 0xffffff, SHEET.houseX, 0, 0.024));
  group.add(flatCircle(0.09, 0x14263f, SHEET.houseX, 0, 0.028));
  // Lines a curler reads: centre, hogs, tee, back, hacks.
  const centre = new THREE.Mesh(new THREE.PlaneGeometry(SHEET.length, 0.045),
    new THREE.MeshStandardMaterial({ color: 0x7fb2e5 }));
  centre.rotation.x = -Math.PI / 2; centre.position.y = 0.013;
  group.add(centre);
  group.add(sheetLine(SHEET.hogFarX, 0.16, 0xe0232e));
  group.add(sheetLine(SHEET.hogNearX, 0.16, 0xe0232e));
  group.add(sheetLine(SHEET.teeLineX, 0.05, 0x33506e));
  group.add(sheetLine(SHEET.backLineX, 0.07, 0x33506e));
  group.add(sheetLine(SHEET.hackX, 0.5, 0x22344d, 0.9));
  // Side boards in rink colours with a gold cap rail.
  [-1, 1].forEach(side => {
    const board = new THREE.Mesh(new THREE.BoxGeometry(SHEET.length + 3, 0.3, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x14315e, roughness: 0.55 }));
    board.position.set(0, 0.17, side * (SHEET.width / 2 + 0.46));
    board.castShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(SHEET.length + 3, 0.045, 0.24),
      new THREE.MeshStandardMaterial({ color: 0xf5b921, roughness: 0.35 }));
    cap.position.set(0, 0.33, side * (SHEET.width / 2 + 0.46));
    group.add(board, cap);
  });
  return group;
}

function buildStands() {
  const group = new THREE.Group();
  const palette = [0x5e2a30, 0x6e5a2e, 0x2a4266, 0x2e4a3a, 0x8a929c,
    0x4a3040, 0x6e4630, 0x3a5560];
  for (let tier = 0; tier < 4; tier++) {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(38, 0.5, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x14315e - tier * 0x02060a }));
    bench.position.set(0, 0.55 + tier * 0.78, -5.9 - tier * 1.0);
    group.add(bench);
  }
  const crowdGeo = new THREE.SphereGeometry(0.165, 9, 8);
  const crowd = new THREE.InstancedMesh(crowdGeo,
    new THREE.MeshStandardMaterial({ roughness: 0.8 }), 420);
  const dummy = new THREE.Object3D(), color = new THREE.Color();
  let idx = 0;
  for (let tier = 0; tier < 4 && idx < 420; tier++) {
    for (let i = 0; i < 105 && idx < 420; i++) {
      dummy.position.set(-18 + i * 0.345 + (tier % 2) * 0.17,
        1.05 + tier * 0.78 + Math.sin(i * 1.7 + tier) * 0.05,
        -5.9 - tier * 1.0);
      dummy.scale.set(1, 1.45, 1);
      dummy.updateMatrix();
      crowd.setMatrixAt(idx, dummy.matrix);
      crowd.setColorAt(idx, color.setHex(palette[(i * 7 + tier * 3) % palette.length]));
      idx++;
    }
  }
  group.add(crowd);
  // Championship banners over the stands.
  const bannerWords = ['FROSTBAND', 'TOUR', '10 ENDS', 'HAMMER'];
  bannerWords.forEach((word, i) => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d');
    g.fillStyle = i % 2 ? '#c8102e' : '#0e3a75'; g.fillRect(0, 0, 256, 64);
    g.fillStyle = '#ffd76a'; g.font = '900 34px Trebuchet MS';
    g.textAlign = 'center'; g.fillText(word, 128, 44);
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
    banner.position.set(-12 + i * 8, 3.6, -9.4); banner.rotation.x = -0.18;
    group.add(banner);
  });
  return group;
}

export function makeStoneMesh(team) {
  const group = new THREE.Group();
  const granite = new THREE.Mesh(
    new THREE.CylinderGeometry(SHEET.stoneR, SHEET.stoneR * 1.04, 0.24, 28),
    new THREE.MeshStandardMaterial({ color: 0x767d88, roughness: 0.38,
      metalness: 0.12 }));
  granite.position.y = 0.12; granite.castShadow = true;
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(SHEET.stoneR * 0.82, 0.055, 10, 28),
    new THREE.MeshStandardMaterial({ color: TEAM_COLOR[team], roughness: 0.35 }));
  band.rotation.x = Math.PI / 2; band.position.y = 0.25;
  const capDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(SHEET.stoneR * 0.62, SHEET.stoneR * 0.62, 0.05, 24),
    new THREE.MeshStandardMaterial({ color: TEAM_COLOR[team], roughness: 0.3 }));
  capDisc.position.y = 0.26;
  const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.17, 0.045, 10, 20, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xd7dee8, roughness: 0.25, metalness: 0.55 }));
  handle.position.y = 0.28;
  group.add(granite, band, capDisc, handle);
  return group;
}

function makeSweeper(team, phase) {
  const g = new THREE.Group();
  const kit = TEAM_COLOR[team];
  const legGeo = new THREE.CylinderGeometry(0.085, 0.1, 0.78, 8);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x1b2432 });
  [-0.16, 0.16].forEach((off, i) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(i ? 0.22 : -0.2, 0.39, off);
    leg.rotation.z = i ? -0.5 : 0.42; leg.castShadow = true;
    g.add(leg);
  });
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.26, 0.72, 12),
    new THREE.MeshStandardMaterial({ color: kit, roughness: 0.6 }));
  torso.position.set(0.08, 1.08, 0); torso.rotation.z = -0.38;
  torso.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12),
    new THREE.MeshStandardMaterial({ color: 0xe8b48c, roughness: 0.65 }));
  head.position.set(0.34, 1.56, 0);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 8, 0, Math.PI * 2, 0, 1.25),
    new THREE.MeshStandardMaterial({ color: 0xf5b921 }));
  cap.position.copy(head.position); cap.position.y += 0.03;
  const armGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.72, 8);
  const armMat = new THREE.MeshStandardMaterial({ color: kit });
  [-0.2, 0.2].forEach(off => {
    const arm = new THREE.Mesh(armGeo, armMat);
    arm.position.set(0.42, 1.02, off * 0.7);
    arm.rotation.z = 0.85; arm.rotation.x = off > 0 ? 0.35 : -0.35;
    g.add(arm);
  });
  const broom = new THREE.Group();
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.65, 8),
    new THREE.MeshStandardMaterial({ color: 0x8a5a2b }));
  shaft.rotation.z = 1.05; shaft.position.set(0.72, 0.62, 0);
  const brush = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.13, 0.2),
    new THREE.MeshStandardMaterial({ color: 0xf5b921, roughness: 0.7 }));
  brush.position.set(1.28, 0.08, 0); brush.castShadow = true;
  broom.add(shaft, brush);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.245, 0.16, 12),
    new THREE.MeshStandardMaterial({ color: 0xffffff }));
  stripe.position.set(0.08, 1.22, 0); stripe.rotation.z = -0.38;
  g.add(torso, stripe, head, cap, broom);
  g.userData = { broom, phase, torso };
  g.scale.setScalar(1.6);
  return g;
}

export function createArena(container, rinkHue = 0x1c5fb8) {
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x081a38);
  scene.fog = new THREE.Fog(0x0a2148, 34, 62);
  camera = new THREE.PerspectiveCamera(40,
    container.clientWidth / container.clientHeight, 0.1, 120);
  setCamera('cover');
  scene.add(new THREE.HemisphereLight(0xeaf4ff, 0x1c3a66, 0.95));
  const sun = new THREE.DirectionalLight(0xffffff, 1.65);
  sun.position.set(-6, 18, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 1024);
  sun.shadow.camera.left = -20; sun.shadow.camera.right = 20;
  sun.shadow.camera.top = 12; sun.shadow.camera.bottom = -12;
  scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 40),
    new THREE.MeshBasicMaterial({ color: 0x0d2a55 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.05;
  scene.add(floor);
  scene.add(buildSheet(rinkHue));
  scene.add(buildStands());
  stoneGroup = new THREE.Group(); scene.add(stoneGroup);
  sweeperGroup = new THREE.Group(); scene.add(sweeperGroup);
  predictedGroup = new THREE.Group(); scene.add(predictedGroup);
  shardGroup = new THREE.Group(); scene.add(shardGroup);
  ghostGroup = new THREE.Group(); scene.add(ghostGroup);
  return { renderer, scene, camera };
}

export function setCamera(view) {
  if (!camera) return;
  const views = {
    cover: [[2.4, 12.2, 10.2], [5.6, 0, -0.5]],
    tour: [[2.4, 12.2, 10.2], [5.6, 0, -0.5]],
    takeout: [[5.6, 12.2, 9.8], [7.9, 0, -0.4]],
    final: [[6.4, 11.8, 9.6], [8.7, 0, -0.3]],
  };
  const [pos, look] = views[view] || views.cover;
  camera.position.set(...pos);
  camera.lookAt(...look);
}

export function setStones(stones) {
  stoneGroup.clear();
  stones.filter(s => s.live).forEach(s => {
    const mesh = makeStoneMesh(s.team);
    mesh.position.set(s.x, 0, s.z);
    mesh.rotation.y = (s.x * 1.3 + s.z * 2.1) % Math.PI;
    if (s.hero) mesh.scale.setScalar(2.1);
    stoneGroup.add(mesh);
  });
}

export function setSweepers(x, z, team = 'you', active = true) {
  sweeperGroup.clear();
  if (!active) return;
  [-1.0, 1.0].forEach((off, i) => {
    const sw = makeSweeper(team, i * Math.PI);
    sw.position.set(x - 1.6, 0, z + off);
    sw.rotation.y = off > 0 ? 0.32 : -0.32;
    sweeperGroup.add(sw);
  });
}

export function animateSweepers(dt) {
  clockPhase += dt * 9;
  sweeperGroup.children.forEach(sw => {
    const p = clockPhase + sw.userData.phase;
    sw.userData.broom.position.x = Math.sin(p) * 0.16;
    sw.userData.broom.position.z = Math.cos(p) * 0.13;
    sw.userData.torso.rotation.z = -0.38 + Math.sin(p) * 0.07;
    sw.position.y = Math.abs(Math.sin(p)) * 0.045;
  });
}

// The frost band: a wide amber ribbon the brush has polished, bending
// visibly around the guard — the sweep made readable from the stands.
export function setTrail(points, heat = 0.85) {
  if (trailMesh) { scene.remove(trailMesh); trailMesh.geometry.dispose(); }
  if (!points || points.length < 2) { trailMesh = null; return; }
  const width = 0.15 + heat * 0.15;
  const verts = [], idx = [];
  points.forEach((p, i) => {
    const q = points[Math.min(i + 1, points.length - 1)];
    const o = points[Math.max(i - 1, 0)];
    let dx = q.x - o.x, dz = q.z - o.z;
    const len = Math.hypot(dx, dz) || 1; dx /= len; dz /= len;
    verts.push(p.x - dz * width, 0.03, p.z + dx * width,
               p.x + dz * width, 0.03, p.z - dx * width);
    if (i > 0) {
      const a = (i - 1) * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(idx); geo.computeVertexNormals();
  trailMesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    color: 0xffb81e, transparent: true, opacity: 0.55 + heat * 0.35,
    side: THREE.DoubleSide, depthWrite: false }));
  scene.add(trailMesh);
}

function dotLine(group, points, color, radius, y = 0.045) {
  group.clear();
  const geo = new THREE.CircleGeometry(radius, 14);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92 });
  points.forEach(p => {
    const dot = new THREE.Mesh(geo, mat);
    dot.rotation.x = -Math.PI / 2;
    dot.position.set(p.x, y, p.z);
    group.add(dot);
  });
}
export function setPredicted(points) { dotLine(predictedGroup, points, 0xe0232e, 0.115); }
export function setGhost(points) { dotLine(ghostGroup, points, 0x37e0d4, 0.11, 0.05); }

export function setShards(x, z, count = 26) {
  shardGroup.clear();
  const geo = new THREE.ConeGeometry(0.07, 0.3, 5);
  const mat = new THREE.MeshStandardMaterial({ color: 0xeaf6ff,
    roughness: 0.2, transparent: true, opacity: 0.95 });
  for (let i = 0; i < count; i++) {
    const shard = new THREE.Mesh(geo, mat);
    const ang = i * 2.39996, dist = 0.35 + (i % 7) * 0.17;
    shard.position.set(x + Math.cos(ang) * dist, 0.12 + (i % 5) * 0.13,
      z + Math.sin(ang) * dist * 0.7);
    shard.rotation.set(ang, ang * 1.7, ang * 0.6);
    shardGroup.add(shard);
  }
  const burst = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0.9 }));
  burst.rotation.x = Math.PI / 2; burst.position.set(x, 0.16, z);
  shardGroup.add(burst);
}

export function renderArena() { renderer.render(scene, camera); }
export function resizeArena(container) {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}
