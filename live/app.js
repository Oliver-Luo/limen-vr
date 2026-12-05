// P2《阈界 LIMEN》 v4.0.0 — Stylized 3D Web Firefly Live Client
// Strict implementation of LIMEN_ECHO_PROTOCOL_V1.md (Zero CDN, MIT License)
// Copyright (c) 2026 Oliver-Luo

import * as THREE from './vendor/three.module.min.js';
import { renderQRToSVG } from './qr.js';

// ---------- Protocol Constants (LIMEN_ECHO_PROTOCOL_V1.md) ----------
const TYPE_WEB_FLY = 0x02;
const TYPE_SNAP_FOR_WEB = 0x10;
const SNAP_WEB_HDR = 48;

const MODE_ECHO_REPLAY = 0;
const MODE_LIVE_VR = 1;
const MODE_READONLY_OVERFLOW = 2;

const FLAG_DOOR4_OPEN = 1 << 1;
const FLAG_LAMP_TOUCHED = 1 << 6;

const FLY_PULSE_GLOW = 1 << 0;
const FLY_DOCK_DOOR4 = 1 << 1;
const FLY_TOUCH_LAMP = 1 << 2;

// Exact 7 Door 4 Starlight Socket coordinates in Unity meters (z = -2.86)
const DOOR4_SOCKETS_UNITY = [
  [-0.56, 1.10, -2.86],
  [+0.56, 1.10, -2.86],
  [-0.52, 1.72, -2.86],
  [+0.52, 1.72, -2.86],
  [-0.30, 2.20, -2.86],
  [+0.30, 2.20, -2.86],
  [0.00, 2.40, -2.86],
];

// Desk Lamp world position in Unity meters
const DESK_LAMP_UNITY = [1.55, 0.96, -1.05];

// Coordinate conversions: Unity Left-Handed (+X right, +Y up, +Z forward)
// <-> Three.js Right-Handed mirrored on X (threeX = -unityX, identical left/right geometry)
function u2tPos(ux, uy, uz, out = new THREE.Vector3()) {
  return out.set(-ux, uy, uz);
}
function t2uPos(v) {
  return { x: -v.x, y: v.y, z: v.z };
}
function u2tYaw(deg) {
  return (-deg * Math.PI) / 180;
}
function decodeQuatToThree(qx, qy, qz, out = new THREE.Quaternion()) {
  let x = qx / 32767;
  let y = qy / 32767;
  let z = qz / 32767;
  const sq = x * x + y * y + z * z;
  let w = 0;
  if (sq >= 1) {
    const inv = 1 / Math.sqrt(sq);
    x *= inv;
    y *= inv;
    z *= inv;
  } else {
    w = Math.sqrt(1 - sq);
  }
  // Reflection across YZ plane negates axial Y & Z components: (x, -y, -z, w)
  return out.set(x, -y, -z, w).normalize();
}
function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
function quantizeMm(m) {
  return clamp(Math.round(m * 1000), -16000, 16000);
}

// ---------- URL Params & UI Elements ----------
const params = new URLSearchParams(window.location.search);
const isDirector = params.get('director') === '1';
const roomName = (params.get('room') || 'default').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) || 'default';
const explicitWsUrl = params.get('ws') || '';

const canvas = document.getElementById('scene');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const whisperEl = document.getElementById('whisper');
const toastEl = document.getElementById('toast');
const btnPulse = document.getElementById('btnPulse');
const btnDoor4 = document.getElementById('btnDoor4');
const qrBox = document.getElementById('qrBox');
const dirUrlEl = document.getElementById('dirUrl');
const fallbackErr = document.getElementById('fallbackError');
const fallbackStatusEl = document.getElementById('fallbackStatus');
const btnRetryWebGL = document.getElementById('btnRetryWebGL');

if (btnRetryWebGL) {
  btnRetryWebGL.addEventListener('click', () => window.location.reload());
}

if (isDirector) {
  document.body.classList.add('director');
  const joinUrl = new URL(window.location.href);
  joinUrl.searchParams.delete('director');
  const joinStr = joinUrl.toString();
  if (qrBox) qrBox.innerHTML = renderQRToSVG(joinStr);
  if (dirUrlEl) dirUrlEl.textContent = joinStr.replace(/^https?:\/\//, '');
}

// ---------- Subtle Pentatonic WebAudio Chimes (Unlocked Synchronously on First Pointer/Touch) ----------
let audioCtx = null;
let audioUnlocked = false;
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
let pentaStep = 0;

function unlockAudio() {
  if (isDirector) return;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    if (!audioUnlocked && audioCtx.state !== 'closed') {
      // 1-sample silent buffer reliably unlocks iOS Safari & WeChat WKWebView audio
      const buf = audioCtx.createBuffer(1, 1, 22050);
      const src = audioCtx.createBufferSource();
      src.buffer = buf;
      src.connect(audioCtx.destination);
      src.start(0);
      audioUnlocked = true;
    }
  } catch (_) {
    // Audio optional
  }
}

window.addEventListener('pointerdown', unlockAudio, { passive: true });
window.addEventListener('touchstart', unlockAudio, { passive: true });

function playChime(freqIdx = -1, volume = 0.06, duration = 0.7) {
  if (isDirector) return;
  try {
    unlockAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const freq = PENTA[(freqIdx >= 0 ? freqIdx : pentaStep++) % PENTA.length];
    const osc = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 2, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + duration + 0.05);
    osc2.stop(now + duration + 0.05);
  } catch (_) {
    // Audio optional
  }
}

// ---------- Viewport Size Helper (Safe for iOS Safari / WeChat Dynamic Toolbars) ----------
function getViewportSize() {
  const vv = window.visualViewport;
  const w = Math.max(1, Math.round((vv && vv.width) || window.innerWidth || 375));
  const h = Math.max(1, Math.round((vv && vv.height) || window.innerHeight || 667));
  return { w, h };
}

// ---------- Renderer & Scene Setup (With Context-Loss & Non-WebGL 2D Fallback) ----------
let renderer = null;
let webglLost = false;
let hasWebGL = false;

try {
  const testCtx = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
  if (testCtx) {
    renderer = new THREE.WebGLRenderer({
      canvas,
      context: testCtx,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    hasWebGL = true;
  }
} catch (_) {
  renderer = null;
  hasWebGL = false;
}

if (!hasWebGL || !renderer) {
  if (fallbackErr) fallbackErr.classList.add('show');
  if (fallbackStatusEl) {
    fallbackStatusEl.textContent = '◇ 二维降级模式 · 阁楼星光持续流转中';
  }
  window.__LIMEN_DEBUG__ = {
    getState: () => ({
      webglReady: false,
      webglLost: false,
      isDirector,
      connected: false,
      usingLocalDemo: true,
    }),
  };
} else {
  bootLimen3D();
}

function bootLimen3D() {
const initSize = getViewportSize();
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(initSize.w, initSize.h, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.outputColorSpace = THREE.SRGBColorSpace;

canvas.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  webglLost = true;
  if (statusText) statusText.textContent = '◇ 正在恢复三维阁楼画布…';
}, false);

canvas.addEventListener('webglcontextrestored', () => {
  webglLost = false;
  handleResize();
  updateStatusHUD();
}, false);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#090d1a');
scene.fog = new THREE.FogExp2('#151a2b', 0.048);

const camera = new THREE.PerspectiveCamera(
  isDirector ? 54 : 66,
  initSize.w / initSize.h,
  0.05,
  45
);
camera.rotation.order = 'YXZ';

// ---------- Procedural Soft Glow & Wood Grain Canvas Textures ----------
function createRadialGlowTexture(innerHex, midHex) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.22, innerHex);
  g.addColorStop(0.55, midHex);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCedarFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#7e5a40';
  ctx.fillRect(0, 0, 256, 256);
  const planks = 8;
  const pw = 256 / planks;
  for (let i = 0; i < planks; i++) {
    const shade = (i % 3 === 0 ? '#8c6548' : i % 3 === 1 ? '#79553c' : '#855f44');
    ctx.fillStyle = shade;
    ctx.fillRect(i * pw + 1, 0, pw - 2, 256);
    ctx.fillStyle = 'rgba(42,30,24,0.34)';
    ctx.fillRect(i * pw, 0, 2, 256);
    for (let g = 0; g < 6; g++) {
      ctx.fillStyle = 'rgba(255,226,184,0.045)';
      ctx.fillRect(i * pw + 3 + ((g * 7) % (pw - 6)), 0, 1.5, 256);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRugTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#bca98d';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#8b6844';
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 228, 228);
  ctx.strokeStyle = '#d9b574';
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, 204, 204);
  // Subtle geometric diamond center
  ctx.strokeStyle = 'rgba(116, 86, 56, 0.42)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(128, 52);
  ctx.lineTo(204, 128);
  ctx.lineTo(128, 204);
  ctx.lineTo(52, 128);
  ctx.closePath();
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const glowTexGold = createRadialGlowTexture('rgba(255,224,145,0.92)', 'rgba(220,147,72,0.28)');
const glowTexWhite = createRadialGlowTexture('rgba(255,248,225,0.95)', 'rgba(255,220,150,0.26)');

// ---------- Lighting (Warm Cozy Attic + Cool Twilight Rim) ----------
const hemiLight = new THREE.HemisphereLight('#f2dfc2', '#3a4258', 0.92);
scene.add(hemiLight);

const atticSun = new THREE.DirectionalLight('#f7d8a8', 1.15);
atticSun.position.set(-2.4, 4.1, 1.8);
scene.add(atticSun);

const coolFill = new THREE.DirectionalLight('#647da8', 0.45);
coolFill.position.set(2.5, 2.2, -2.5);
scene.add(coolFill);

const lampLight = new THREE.PointLight('#f5ba68', 2.4, 6.2, 1.6);
u2tPos(DESK_LAMP_UNITY[0], DESK_LAMP_UNITY[1] + 0.12, DESK_LAMP_UNITY[2], lampLight.position);
scene.add(lampLight);

const door4GlowLight = new THREE.PointLight('#f3c572', 0.5, 5.5, 1.5);
door4GlowLight.position.set(0, 1.8, -2.6);
scene.add(door4GlowLight);

const alcoveLight = new THREE.PointLight('#8ab4f8', 1.3, 7.0, 1.4);
alcoveLight.position.set(0, 1.9, -4.4);
scene.add(alcoveLight);

// ---------- Shared Materials (Exact LimenPalette.cs Colors) ----------
const matPlaster = new THREE.MeshStandardMaterial({ color: '#d5c7b4', roughness: 0.88, metalness: 0.02 });
const matPlasterDark = new THREE.MeshStandardMaterial({ color: '#bfb09c', roughness: 0.9, metalness: 0.02 });
const matCedar = new THREE.MeshStandardMaterial({ color: '#7e583e', roughness: 0.78, metalness: 0.06 });
const matCedarDark = new THREE.MeshStandardMaterial({ color: '#583d2c', roughness: 0.82, metalness: 0.06 });
const matBrass = new THREE.MeshStandardMaterial({ color: '#cfa95f', roughness: 0.34, metalness: 0.78 });
const matFloor = new THREE.MeshStandardMaterial({ map: createCedarFloorTexture(), roughness: 0.82, metalness: 0.04 });
const matRug = new THREE.MeshStandardMaterial({ map: createRugTexture(), roughness: 0.95, metalness: 0.0 });

// ---------- Build Attic Geometry (Exact 6.4m x 6.4m Coordinates) ----------
const atticGroup = new THREE.Group();
scene.add(atticGroup);

// Interactive raycast targets
const tapTargets = [];
const lampTargets = [];
const door4Targets = [];

function addBox(w, h, d, mat, ux, uy, uz, yawDeg = 0, parent = atticGroup, tag = null) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  u2tPos(ux, uy, uz, mesh.position);
  if (yawDeg) mesh.rotation.y = u2tYaw(yawDeg);
  parent.add(mesh);
  if (tag === 'tap') tapTargets.push(mesh);
  if (tag === 'lamp') lampTargets.push(mesh);
  if (tag === 'door4') door4Targets.push(mesh);
  return mesh;
}

// Attic floor (x in [-3.2, 3.2], z in [-3.2, 3.2], y = 0)
const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), matFloor);
floorMesh.rotation.x = -Math.PI / 2;
atticGroup.add(floorMesh);
tapTargets.push(floorMesh);

// Warm woven rug
const rugMesh = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.016, 2.25), matRug);
u2tPos(0, 0.008, -0.35, rugMesh.position);
atticGroup.add(rugMesh);
tapTargets.push(rugMesh);

// Walls (height 3.25m)
const wallH = 3.25;
// North wall (z = +3.20)
addBox(6.4, wallH, 0.14, matPlaster, 0, wallH / 2, 3.2, 0, atticGroup, 'tap');
// West wall (Unity x = -3.20)
addBox(0.14, wallH, 6.4, matPlasterDark, -3.2, wallH / 2, 0, 0, atticGroup, 'tap');
// East wall (Unity x = +3.20)
addBox(0.14, wallH, 6.4, matPlaster, 3.2, wallH / 2, 0, 0, atticGroup, 'tap');

// South wall (z = -3.20) split around Door 4 opening (x in [-0.63, +0.63], y in [0, 2.38])
addBox(2.57, wallH, 0.14, matPlasterDark, -1.915, wallH / 2, -3.2, 0, atticGroup, 'tap');
addBox(2.57, wallH, 0.14, matPlasterDark, +1.915, wallH / 2, -3.2, 0, atticGroup, 'tap');
addBox(1.26, wallH - 2.38, 0.14, matPlasterDark, 0, 2.38 + (wallH - 2.38) / 2, -3.2, 0, atticGroup, 'tap');

// Gable triangles above North & South walls (ridge y = 4.25m)
function createGableWall(uz, rotY) {
  const shape = new THREE.Shape();
  shape.moveTo(-3.2, 0);
  shape.lineTo(3.2, 0);
  shape.lineTo(0, 1.0);
  shape.closePath();
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), matPlasterDark);
  u2tPos(0, 3.25, uz, mesh.position);
  mesh.rotation.y = rotY;
  mesh.material = matPlasterDark.clone();
  mesh.material.side = THREE.DoubleSide;
  atticGroup.add(mesh);
}
createGableWall(3.14, Math.PI);
createGableWall(-3.14, 0);

// Baseboards & corner cedar posts
addBox(6.3, 0.14, 0.06, matCedar, 0, 0.07, 3.12);
addBox(0.06, 0.14, 6.3, matCedar, -3.12, 0.07, 0);
addBox(0.06, 0.14, 6.3, matCedar, 3.12, 0.07, 0);
for (const cx of [-3.08, 3.08]) {
  for (const cz of [-3.08, 3.08]) {
    addBox(0.18, wallH, 0.18, matCedar, cx, wallH / 2, cz);
  }
}

// Pitched Roof (from y=3.25 at x=+-3.20 to ridge y=4.25 at x=0, slope angle atan(1/3.2))
const roofLen = Math.hypot(3.2, 1.0) + 0.1;
const slopeAng = Math.atan2(1.0, 3.2);
const roofMat = new THREE.MeshStandardMaterial({ color: '#5c4130', roughness: 0.85, side: THREE.DoubleSide });

const roofLeft = new THREE.Mesh(new THREE.PlaneGeometry(roofLen, 6.5), roofMat);
roofLeft.position.set(1.6, 3.75, 0);
roofLeft.rotation.x = Math.PI / 2;
roofLeft.rotation.y = slopeAng;
atticGroup.add(roofLeft);

const roofRight = new THREE.Mesh(new THREE.PlaneGeometry(roofLen, 6.5), roofMat);
roofRight.position.set(-1.6, 3.75, 0);
roofRight.rotation.x = Math.PI / 2;
roofRight.rotation.y = -slopeAng;
atticGroup.add(roofRight);

// Ridge beam & exposed cedar rafters
addBox(0.16, 0.22, 6.4, matCedarDark, 0, 4.18, 0);
for (const rz of [-2.4, -1.2, 0, 1.2, 2.4]) {
  addBox(6.2, 0.12, 0.14, matCedarDark, 0, 3.22, rz);
  // Sloped rafters
  const rL = new THREE.Mesh(new THREE.BoxGeometry(roofLen, 0.10, 0.10), matCedarDark);
  rL.position.set(1.6, 3.71, rz);
  rL.rotation.z = -slopeAng;
  atticGroup.add(rL);
  const rR = new THREE.Mesh(new THREE.BoxGeometry(roofLen, 0.10, 0.10), matCedarDark);
  rR.position.set(-1.6, 3.71, rz);
  rR.rotation.z = slopeAng;
  atticGroup.add(rR);
}

// Volumetric golden sunbeam shaft (soft angled light cone near Study Bench)
const sunbeamGeo = new THREE.CylinderGeometry(0.48, 1.45, 4.4, 24, 1, true);
const sunbeamMat = new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color('#f5d896') } },
  vertexShader: `
    varying vec3 vNormalW;
    varying vec3 vViewDir;
    varying vec2 vUv;
    void main() {
      vUv = uv;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vNormalW = normalize(mat3(modelMatrix) * normal);
      vViewDir = normalize(cameraPosition - wp.xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    varying vec3 vNormalW;
    varying vec3 vViewDir;
    varying vec2 vUv;
    void main() {
      float edge = pow(abs(dot(normalize(vNormalW), normalize(vViewDir))), 2.2);
      float fade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
      gl_FragColor = vec4(uColor, edge * fade * 0.075);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
});
const sunbeam = new THREE.Mesh(sunbeamGeo, sunbeamMat);
sunbeam.position.set(-0.65, 2.05, 0.35);
sunbeam.rotation.z = -0.34;
sunbeam.rotation.x = 0.22;
atticGroup.add(sunbeam);

// ---------- 3 Glowing Portal Doors (Exact Positions & Yaws) ----------
function buildPortalDoor({ ux, uy, uz, yawDeg, w, h, topColor, bottomColor, accentHex, hasBacksideWire }) {
  const g = new THREE.Group();
  u2tPos(ux, uy, uz, g.position);
  g.rotation.y = u2tYaw(yawDeg);

  // Outer cedar arch frame
  const postW = 0.11;
  const depth = 0.16;
  const leftP = new THREE.Mesh(new THREE.BoxGeometry(postW, h, depth), matCedar);
  leftP.position.set(-w / 2 - postW / 2, h / 2, 0);
  g.add(leftP);
  const rightP = new THREE.Mesh(new THREE.BoxGeometry(postW, h, depth), matCedar);
  rightP.position.set(w / 2 + postW / 2, h / 2, 0);
  g.add(rightP);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(w + postW * 2 + 0.12, 0.14, depth + 0.04), matCedar);
  lintel.position.set(0, h + 0.07, 0);
  g.add(lintel);

  // Brass threshold inlay
  const brassTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.03, depth + 0.05), matBrass);
  brassTrim.position.set(0, h - 0.02, 0);
  g.add(brassTrim);

  // Glowing portal gradient surface
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 128;
  pCanvas.height = 256;
  const ctx = pCanvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, topColor);
  grad.addColorStop(0.6, bottomColor);
  grad.addColorStop(1, accentHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 256);
  // Subtle stylized silhouette inside portal
  ctx.fillStyle = 'rgba(255,244,218,0.16)';
  if (!hasBacksideWire) {
    ctx.fillRect(22, 118, 20, 138);
    ctx.fillRect(50, 82, 28, 174);
    ctx.fillRect(86, 132, 18, 124);
  } else {
    ctx.strokeStyle = 'rgba(220,120,255,0.35)';
    ctx.lineWidth = 2;
    for (let x = 16; x < 128; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    for (let y = 16; y < 256; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(128, y);
      ctx.stroke();
    }
  }
  const pTex = new THREE.CanvasTexture(pCanvas);
  pTex.colorSpace = THREE.SRGBColorSpace;
  const portalMat = new THREE.MeshBasicMaterial({ map: pTex, side: THREE.DoubleSide });
  const portalPane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), portalMat);
  portalPane.position.set(0, h / 2, 0);
  g.add(portalPane);

  if (hasBacksideWire) {
    const wire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w + 0.24, h + 0.18, 0.24)),
      new THREE.LineBasicMaterial({ color: '#d678f2', transparent: true, opacity: 0.55 })
    );
    wire.position.set(0, h / 2, 0);
    g.add(wire);
  }

  atticGroup.add(g);
  return g;
}

// Door 1 (Colossus City): (0.00, 0.00, +1.65), yaw 0 deg, 1.42 x 2.32
buildPortalDoor({
  ux: 0.0, uy: 0.0, uz: 1.65, yawDeg: 0, w: 1.42, h: 2.32,
  topColor: '#3d546e', bottomColor: '#6f879e', accentHex: '#e6c89c',
});
// Door 2 (Still Sea): (-2.15, 0.00, +0.85), yaw -50 deg, 1.16 x 2.20
buildPortalDoor({
  ux: -2.15, uy: 0.0, uz: 0.85, yawDeg: -50, w: 1.16, h: 2.20,
  topColor: '#13213d', bottomColor: '#24476e', accentHex: '#7ac7dc',
});
// Door 3 (The Backside): (+1.75, 0.00, +0.85), yaw -120 deg, 1.16 x 2.20
buildPortalDoor({
  ux: 1.75, uy: 0.0, uz: 0.85, yawDeg: -120, w: 1.16, h: 2.20,
  topColor: '#252035', bottomColor: '#45355a', accentHex: '#d570f0',
  hasBacksideWire: true,
});

// ---------- Relic Shelf (-1.38, 0.00, +0.25), yaw +38 deg ----------
{
  const shelf = new THREE.Group();
  u2tPos(-1.38, 0, 0.25, shelf.position);
  shelf.rotation.y = u2tYaw(38);

  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.24, 0.34), matCedar);
  stand.position.y = 0.62;
  shelf.add(stand);

  // 3 glowing miniature relics resting on top
  const r1 = new THREE.Mesh(
    new THREE.ConeGeometry(0.06, 0.24, 4),
    new THREE.MeshStandardMaterial({ color: '#e8b45c', emissive: '#dc9348', emissiveIntensity: 0.7 })
  );
  r1.position.set(-0.26, 1.36, 0);
  shelf.add(r1);

  const r2 = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.09, 1),
    new THREE.MeshStandardMaterial({ color: '#78cbe0', emissive: '#4aa3c2', emissiveIntensity: 0.7 })
  );
  r2.position.set(0, 1.35, 0);
  shelf.add(r2);

  const r3 = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.13, 0.13),
    new THREE.MeshStandardMaterial({ color: '#d87ef2', emissive: '#b84de0', emissiveIntensity: 0.65 })
  );
  r3.position.set(0.26, 1.35, 0);
  r3.rotation.set(0.4, 0.7, 0.2);
  shelf.add(r3);

  atticGroup.add(shelf);
}

// ---------- Study Bench & Glowing Desk Lamp (+1.55, 0.00, -1.05), yaw -25 deg ----------
const lampShadeMat = new THREE.MeshStandardMaterial({
  color: '#f2c777',
  emissive: '#dc9348',
  emissiveIntensity: 1.25,
  roughness: 0.4,
});
let lampPulseRing;
{
  const bench = new THREE.Group();
  u2tPos(1.55, 0, -1.05, bench.position);
  bench.rotation.y = u2tYaw(-25);

  // Table top + legs
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.06, 0.56), matCedar);
  top.position.y = 0.76;
  bench.add(top);
  for (const lx of [-0.46, 0.46]) {
    for (const lz of [-0.22, 0.22]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.74, 0.06), matCedarDark);
      leg.position.set(lx, 0.37, lz);
      bench.add(leg);
    }
  }
  // Stacked books
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.18), matPlasterDark);
  book.position.set(-0.26, 0.82, 0.04);
  book.rotation.y = 0.2;
  bench.add(book);

  // Brass Desk Lamp
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 16), matBrass);
  base.position.set(0.18, 0.81, -0.02);
  bench.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.32, 10), matBrass);
  stem.position.set(0.18, 0.98, -0.02);
  bench.add(stem);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.14, 18, 1, true), lampShadeMat);
  shade.position.set(0.18, 1.15, -0.02);
  shade.material.side = THREE.DoubleSide;
  bench.add(shade);

  // Invisible generous tap hitbox for Desk Lamp
  const lampHit = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 10, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  lampHit.position.set(0.15, 1.0, 0);
  bench.add(lampHit);
  lampTargets.push(lampHit);

  // Expanding shockwave ring on lamp touch
  lampPulseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.18, 0.26, 32),
    new THREE.MeshBasicMaterial({
      color: '#fbe19a',
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  lampPulseRing.position.set(0.18, 1.10, -0.02);
  lampPulseRing.rotation.x = Math.PI / 2;
  bench.add(lampPulseRing);

  atticGroup.add(bench);
}

// ---------- Keepsake Wall Plaque (-2.18, 1.68, +3.11) ----------
{
  const plaque = new THREE.Group();
  u2tPos(-2.18, 1.68, 3.11, plaque.position);
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.54, 0.04), matCedarDark);
  plaque.add(board);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const med = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.065, 0.025, 16),
        matBrass
      );
      med.rotation.x = Math.PI / 2;
      med.position.set((col - 1) * 0.21, (0.5 - row) * 0.19, -0.024);
      plaque.add(med);
    }
  }
  atticGroup.add(plaque);
}

// ---------- Door 4 (Fourth Door / Echo Threshold) & Starlight Map Alcove ----------
const door4Group = new THREE.Group();
atticGroup.add(door4Group);

// Ornate Door 4 arch at z = -2.92 (width 1.26m, height 2.38m)
addBox(0.12, 2.52, 0.18, matCedar, -0.69, 1.26, -2.96, 0, door4Group);
addBox(0.12, 2.52, 0.18, matCedar, +0.69, 1.26, -2.96, 0, door4Group);
addBox(1.56, 0.16, 0.20, matCedar, 0, 2.58, -2.96, 0, door4Group);
addBox(1.36, 0.04, 0.22, matBrass, 0, 2.50, -2.95, 0, door4Group);

// Invisible generous tap hitbox for Door 4
const door4Hit = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 2.5, 0.5),
  new THREE.MeshBasicMaterial({ visible: false })
);
door4Hit.position.set(0, 1.25, -2.85);
door4Group.add(door4Hit);
door4Targets.push(door4Hit);

// Hinged double starlight door leaves
const doorLeafMat = new THREE.MeshStandardMaterial({
  color: '#2e2736',
  emissive: '#3e2d1e',
  emissiveIntensity: 0.35,
  roughness: 0.45,
  metalness: 0.35,
});

const door4LeftPivot = new THREE.Group();
door4LeftPivot.position.set(-0.62, 0, -2.94);
const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.61, 2.36, 0.06), doorLeafMat);
leftLeaf.position.set(0.305, 1.18, 0);
door4LeftPivot.add(leftLeaf);
const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.50, 2.08, 0.08), matBrass);
leftTrim.position.set(0.305, 1.18, 0);
leftTrim.material = matBrass.clone();
leftTrim.material.wireframe = true;
door4LeftPivot.add(leftTrim);
door4Group.add(door4LeftPivot);

const door4RightPivot = new THREE.Group();
door4RightPivot.position.set(0.62, 0, -2.94);
const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.61, 2.36, 0.06), doorLeafMat);
rightLeaf.position.set(-0.305, 1.18, 0);
door4RightPivot.add(rightLeaf);
const rightTrim = new THREE.Mesh(new THREE.BoxGeometry(0.50, 2.08, 0.08), leftTrim.material);
rightTrim.position.set(-0.305, 1.18, 0);
door4RightPivot.add(rightTrim);
door4Group.add(door4RightPivot);

// 7 Starlight Sockets on Door 4 arch (exact spec coords z = -2.86)
const socketMeshes = [];
for (let i = 0; i < DOOR4_SOCKETS_UNITY.length; i++) {
  const [ux, uy, uz] = DOOR4_SOCKETS_UNITY[i];
  const sg = new THREE.Group();
  u2tPos(ux, uy, uz, sg.position);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 10, 24), matBrass);
  sg.add(ring);

  const coreMat = new THREE.MeshStandardMaterial({
    color: '#4a4236',
    emissive: '#f5c469',
    emissiveIntensity: 0.12,
    roughness: 0.25,
  });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 14), coreMat);
  sg.add(core);

  const haloMat = new THREE.SpriteMaterial({
    map: glowTexGold,
    color: '#ffd984',
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(0.46, 0.46, 1);
  sg.add(halo);

  door4Group.add(sg);
  socketMeshes.push({ group: sg, coreMat, haloMat, halo, lit: 0 });
}

// Starlight Map Alcove behind Door 4: x in [-2.2, 2.2], y in [0.6, 2.8], z in [-3.2, -5.8]
const alcoveGroup = new THREE.Group();
atticGroup.add(alcoveGroup);
{
  const alcoveShellMat = new THREE.MeshBasicMaterial({
    color: '#070b1a',
    side: THREE.BackSide,
  });
  const shell = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3.25, 2.85), alcoveShellMat);
  shell.position.set(0, 1.625, -4.64);
  alcoveGroup.add(shell);

  // Luminous constellation starfield inside Alcove
  const starCount = 140;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const cGold = new THREE.Color('#f7d58b');
  const cBlue = new THREE.Color('#9bc2ff');
  for (let i = 0; i < starCount; i++) {
    const a = i * 2.39996;
    const r = 0.25 + 1.85 * Math.sqrt((i + 1) / starCount);
    starPos[i * 3] = Math.cos(a) * r;
    starPos[i * 3 + 1] = 0.72 + ((i * 19) % 100) / 100 * 2.05;
    starPos[i * 3 + 2] = -3.45 - ((i * 37) % 100) / 100 * 2.25;
    const mix = i % 3 === 0 ? cBlue : cGold;
    starCol[i * 3] = mix.r;
    starCol[i * 3 + 1] = mix.g;
    starCol[i * 3 + 2] = mix.b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const starPoints = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 0.095,
      map: glowTexWhite,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  alcoveGroup.add(starPoints);

  // Gossamer constellation lines connecting hero stars
  const lineVerts = [];
  for (let i = 0; i < 28; i++) {
    const j = (i + 3) % 28;
    lineVerts.push(
      starPos[i * 3], starPos[i * 3 + 1], starPos[i * 3 + 2],
      starPos[j * 3], starPos[j * 3 + 1], starPos[j * 3 + 2]
    );
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(lineVerts, 3));
  const lines = new THREE.LineSegments(
    lineGeo,
    new THREE.LineBasicMaterial({ color: '#e8c47a', transparent: true, opacity: 0.34 })
  );
  alcoveGroup.add(lines);

  // Celestial compass ring on alcove floor
  const floorRune = new THREE.Mesh(
    new THREE.RingGeometry(0.75, 0.80, 48),
    new THREE.MeshBasicMaterial({
      color: '#f2ca7d',
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    })
  );
  floorRune.rotation.x = -Math.PI / 2;
  floorRune.position.set(0, 0.02, -4.45);
  alcoveGroup.add(floorRune);
}

// ---------- Floating Attic Dust Motes ----------
const dustCount = 90;
const dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  dustPos[i * 3] = (Math.random() - 0.5) * 5.6;
  dustPos[i * 3 + 1] = 0.35 + Math.random() * 3.2;
  dustPos[i * 3 + 2] = (Math.random() - 0.5) * 5.6;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustPoints = new THREE.Points(
  dustGeo,
  new THREE.PointsMaterial({
    color: '#f5dfa8',
    size: 0.055,
    map: glowTexGold,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
);
scene.add(dustPoints);

// ---------- THE TOWERING GIANT (Serene Alabaster-Starlight Sculpted Bust & Hands) ----------
const giantFresnelMat = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uCoreColor: { value: new THREE.Color('#f5efe4') },
    uShadowColor: { value: new THREE.Color('#8e8598') },
    uRimColor: { value: new THREE.Color('#f7cc78') },
    uBoost: { value: 1.0 },
  },
  vertexShader: `
    varying vec3 vNormalW;
    varying vec3 vViewDir;
    varying vec3 vLocalPos;
    void main() {
      vLocalPos = position;
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vNormalW = normalize(mat3(modelMatrix) * normal);
      vViewDir = normalize(cameraPosition - wp.xyz);
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uCoreColor;
    uniform vec3 uShadowColor;
    uniform vec3 uRimColor;
    uniform float uBoost;
    varying vec3 vNormalW;
    varying vec3 vViewDir;
    varying vec3 vLocalPos;
    void main() {
      vec3 n = normalize(vNormalW);
      vec3 v = normalize(vViewDir);
      float ndv = clamp(abs(dot(n, v)), 0.0, 1.0);
      float fresnel = pow(1.0 - ndv, 2.0);
      float upLit = clamp(n.y * 0.5 + 0.5, 0.0, 1.0);
      vec3 alabaster = mix(uShadowColor * 0.88, uCoreColor, 0.38 + 0.62 * upLit);
      float shimmer = 0.93 + 0.07 * sin(uTime * 2.0 + vLocalPos.y * 7.5);
      vec3 col = mix(alabaster * 0.86, uRimColor * 1.32 * uBoost, fresnel) * shimmer;
      float alpha = clamp(0.36 + fresnel * 0.58, 0.34, 0.94);
      gl_FragColor = vec4(col, alpha);
    }
  `,
  transparent: true,
  depthWrite: false,
});

// Giant Head: serene faceless sculpted alabaster-starlight bust (minimalist architectural calm)
const giantHeadGroup = new THREE.Group();
{
  // Sculpted faceless alabaster bust profile (neck taper -> serene jawline -> smooth brow -> domed crown)
  const bustProfile = [
    new THREE.Vector2(0.001, -0.25),
    new THREE.Vector2(0.088, -0.23),
    new THREE.Vector2(0.076, -0.17),
    new THREE.Vector2(0.118, -0.11),
    new THREE.Vector2(0.156, -0.02),
    new THREE.Vector2(0.168, 0.07),
    new THREE.Vector2(0.154, 0.155),
    new THREE.Vector2(0.106, 0.212),
    new THREE.Vector2(0.001, 0.232),
  ];
  const bustGeo = new THREE.LatheGeometry(bustProfile, 28);
  const bust = new THREE.Mesh(bustGeo, giantFresnelMat);
  bust.scale.set(0.92, 1.02, 1.04);
  giantHeadGroup.add(bust);

  // Subtle horizontal dual-eye starlight shimmer near upper third (zero curved visor/mouth!)
  const eyeGeo = new THREE.OctahedronGeometry(0.015, 0);
  const eyeMat = new THREE.MeshBasicMaterial({
    color: '#fff6dc',
    transparent: true,
    opacity: 0.92,
  });
  for (const sx of [-0.056, 0.056]) {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.scale.set(1.55, 0.42, 0.5);
    eye.position.set(sx, 0.068, 0.168);
    giantHeadGroup.add(eye);

    const eyeGlow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexWhite,
        color: '#ffe6ad',
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    eyeGlow.scale.set(0.11, 0.055, 1);
    eyeGlow.position.set(sx, 0.068, 0.175);
    giantHeadGroup.add(eyeGlow);
  }

  // Delicate double orbital celestial crown rings
  const haloOuter = new THREE.Mesh(
    new THREE.TorusGeometry(0.265, 0.0065, 10, 48),
    new THREE.MeshBasicMaterial({
      color: '#f8d994',
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
    })
  );
  haloOuter.rotation.x = Math.PI / 2 - 0.18;
  haloOuter.position.set(0, 0.255, -0.02);
  giantHeadGroup.add(haloOuter);

  const haloInner = new THREE.Mesh(
    new THREE.TorusGeometry(0.205, 0.004, 8, 40),
    new THREE.MeshBasicMaterial({
      color: '#f5e4bc',
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
    })
  );
  haloInner.rotation.set(Math.PI / 2 + 0.16, 0.25, 0);
  haloInner.position.set(0, 0.24, -0.01);
  giantHeadGroup.add(haloInner);

  // Subtle serene luminous crown aura
  const headGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexGold,
      color: '#ffdca0',
      transparent: true,
      opacity: 0.30,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  headGlow.scale.set(0.88, 0.88, 1);
  giantHeadGroup.add(headGlow);

  giantHeadGroup.scale.setScalar(1.30);
}
scene.add(giantHeadGroup);

function buildGiantHand(sideSign) {
  const g = new THREE.Group();

  // Sculpted organic alabaster palm (rounded tapered silhouette, no blocky box)
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 14), giantFresnelMat);
  palm.scale.set(0.84, 0.32, 0.96);
  g.add(palm);

  // Tapered sculptural wrist + celestial gold cuff ring
  const wrist = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.038, 0.085, 14), giantFresnelMat);
  wrist.rotation.x = Math.PI / 2;
  wrist.position.set(0, -0.004, -0.105);
  g.add(wrist);

  const cuff = new THREE.Mesh(
    new THREE.TorusGeometry(0.046, 0.0045, 8, 24),
    new THREE.MeshBasicMaterial({
      color: '#f8d78e',
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
    })
  );
  cuff.position.set(0, -0.004, -0.115);
  g.add(cuff);

  // 4 sculpted articulated fingers (index, middle, ring, pinky) with gentle natural curl
  const fingerSpecs = [
    { x: -0.052, len: 0.112, r: 0.0115, splay: 0.11 },
    { x: -0.018, len: 0.128, r: 0.0120, splay: 0.03 },
    { x: 0.017, len: 0.120, r: 0.0115, splay: -0.04 },
    { x: 0.050, len: 0.096, r: 0.0102, splay: -0.12 },
  ];
  for (const fs of fingerSpecs) {
    const fGroup = new THREE.Group();
    fGroup.position.set(fs.x * sideSign, 0.002, 0.068);
    fGroup.rotation.y = fs.splay * sideSign;

    const seg1Len = fs.len * 0.56;
    const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(fs.r, seg1Len, 5, 10), giantFresnelMat);
    seg1.rotation.x = Math.PI / 2 - 0.10;
    seg1.position.set(0, -0.004, seg1Len * 0.52);
    fGroup.add(seg1);

    const seg2Len = fs.len * 0.44;
    const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(fs.r * 0.84, seg2Len, 5, 10), giantFresnelMat);
    seg2.rotation.x = Math.PI / 2 - 0.34;
    seg2.position.set(0, -0.018, seg1Len + seg2Len * 0.46);
    fGroup.add(seg2);

    g.add(fGroup);
  }

  // Articulated sculptural thumb extending from the inner side of the palm
  const thumbGroup = new THREE.Group();
  thumbGroup.position.set(-sideSign * 0.068, -0.006, 0.016);
  thumbGroup.rotation.y = -sideSign * 0.62;
  const t1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.052, 5, 10), giantFresnelMat);
  t1.rotation.x = Math.PI / 2 - 0.14;
  t1.position.set(0, -0.004, 0.032);
  thumbGroup.add(t1);
  const t2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, 0.038, 5, 10), giantFresnelMat);
  t2.rotation.x = Math.PI / 2 - 0.32;
  t2.position.set(0, -0.014, 0.072);
  thumbGroup.add(t2);
  g.add(thumbGroup);

  // Starlight palm core sprite (flares warmly when raised near Door 4)
  const coreSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexGold,
      color: '#ffe5a8',
      transparent: true,
      opacity: 0.48,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  coreSprite.scale.set(0.42, 0.42, 1);
  g.add(coreSprite);
  g.userData.coreSprite = coreSprite;
  g.scale.setScalar(1.38);
  return g;
}

const giantLeftHand = buildGiantHand(-1);
const giantRightHand = buildGiantHand(+1);
scene.add(giantLeftHand);
scene.add(giantRightHand);

// Giant smooth 60fps interpolation targets
const giantTarget = {
  headPos: u2tPos(0, 1.62, -0.65),
  headQuat: new THREE.Quaternion(),
  lhPos: u2tPos(-0.38, 1.18, -0.25),
  lhQuat: new THREE.Quaternion(),
  rhPos: u2tPos(0.38, 1.22, -0.22),
  rhQuat: new THREE.Quaternion(),
  initialized: false,
};

// ---------- Remote Fireflies Pool (up to 20 nearest @ 5Hz interpolated smoothly to 60fps) ----------
const MAX_REMOTE_FLIES = 20;
const remoteFlies = [];

function hueToColor(hueByte, out = new THREE.Color()) {
  // Warm starlight range biasing amber/gold/champagne with subtle cyan accents
  const h = ((hueByte / 255) * 0.55 + 0.07) % 1.0;
  return out.setHSL(h, 0.72, 0.68);
}

for (let i = 0; i < MAX_REMOTE_FLIES; i++) {
  const g = new THREE.Group();
  g.visible = false;
  const coreMat = new THREE.MeshBasicMaterial({ color: '#fff3d1' });
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 10), coreMat);
  g.add(core);
  const haloMat = new THREE.SpriteMaterial({
    map: glowTexGold,
    color: '#f5c76b',
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(0.28, 0.28, 1);
  g.add(halo);
  scene.add(g);
  remoteFlies.push({
    group: g,
    halo,
    haloMat,
    targetPos: new THREE.Vector3(),
    active: false,
    flags: 0,
    hue: 42,
    phase: Math.random() * Math.PI * 2,
  });
}

// ---------- Your Firefly Avatar (Visible when docked at Door 4 & Spark Ribbon Trail in 1st-Person) ----------
const myHue = 32 + Math.floor(Math.random() * 28); // Warm amber-gold tint
const myPos = u2tPos(0.45, 0.86, -1.68); // Spawn low on cozy Attic rug framing full Giant + 3 portals
const myStartPos = myPos.clone();
const myTargetPos = myPos.clone();
const camAnchorPos = myPos.clone();
let flightT = 1.0;
let flightDur = 1.0;
let flightArcHeight = 0.25;

// Visible golden firefly body for self (shown when camera pulls back slightly at Door 4)
const myAvatarGroup = new THREE.Group();
myAvatarGroup.visible = false;
{
  const c = new THREE.Mesh(
    new THREE.SphereGeometry(0.038, 12, 12),
    new THREE.MeshBasicMaterial({ color: '#fff8de' })
  );
  myAvatarGroup.add(c);
  const h = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexGold,
      color: '#ffe08c',
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  h.scale.set(0.42, 0.42, 1);
  myAvatarGroup.add(h);
}
scene.add(myAvatarGroup);

let dockedDoor4 = false;
let preferredSocket = Math.floor(Math.random() * DOOR4_SOCKETS_UNITY.length);
let pulseUntil = 0;
let touchLampUntil = 0;
let pulseCount = 0;

// Luminous golden spark ribbon trail behind your firefly
const TRAIL_POINTS = 28;
const trailPositions = new Float32Array(TRAIL_POINTS * 3);
for (let i = 0; i < TRAIL_POINTS; i++) {
  trailPositions[i * 3] = myPos.x;
  trailPositions[i * 3 + 1] = myPos.y - 0.08;
  trailPositions[i * 3 + 2] = myPos.z;
}
const trailGeo = new THREE.BufferGeometry();
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
const trailLine = new THREE.Line(
  trailGeo,
  new THREE.LineBasicMaterial({
    color: '#f7d082',
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
  })
);
scene.add(trailLine);

// Expanding pulse burst ring + sparks when you press "✨ 闪光"
const pulseWave = new THREE.Mesh(
  new THREE.RingGeometry(0.06, 0.11, 32),
  new THREE.MeshBasicMaterial({
    color: '#ffe8a8',
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
);
scene.add(pulseWave);
let pulseWaveAge = 99;

// ---------- Single-Finger Camera Look & Tap-to-Fly Controls ----------
// Aim initial camera right up at the Giant's towering Head + Hands!
let camYaw = Math.atan2(-(0 - myPos.x), -(-0.55 - myPos.z));
let camPitch = 0.30; // Hero upward gaze at Giant & Attic!
let velYaw = 0;
let velPitch = 0;

let pointerDown = false;
let pointerId = -1;
let downX = 0;
let downY = 0;
let lastX = 0;
let lastY = 0;
let downTime = 0;
let movedDist = 0;
let hintDismissed = false;

function dismissHint() {
  if (!hintDismissed && whisperEl) {
    hintDismissed = true;
    whisperEl.classList.add('hidden');
  }
}
setTimeout(dismissHint, 7500);

function startArcFlight(destThree, arcH = 0.30, dur = 1.05) {
  myStartPos.copy(myPos);
  // Strictly clamp destination within Firefly Flight Bounds
  myTargetPos.set(
    clamp(destThree.x, -2.92, 2.92),
    clamp(destThree.y, 0.34, 3.15),
    clamp(destThree.z, -2.92, 2.92)
  );
  flightT = 0;
  flightArcHeight = arcH;
  flightDur = dur;
}

function triggerPulse() {
  pulseUntil = performance.now() + 750;
  pulseWaveAge = 0;
  pulseCount++;
  playChime(-1, 0.065, 0.75);
  if (btnPulse) {
    btnPulse.classList.add('glow-active');
    setTimeout(() => btnPulse.classList.remove('glow-active'), 460);
  }
}

function dockAtDoor4Socket(sockIdx) {
  dockedDoor4 = true;
  preferredSocket = clamp(sockIdx, 0, DOOR4_SOCKETS_UNITY.length - 1);
  const [ux, uy, uz] = DOOR4_SOCKETS_UNITY[preferredSocket];
  // Firefly perches cleanly on the chosen socket; camera pulls back adaptively to frame all 7 sockets + Giant!
  startArcFlight(u2tPos(ux, uy, uz + 0.06), 0.32, 1.05);
  // Turn gaze cleanly toward Door 4 arch center (0, 1.48, -2.92)
  camYaw = 0;
  camPitch = -0.01;
  velYaw = 0;
  velPitch = 0;
  playChime(4, 0.07, 0.85);
  if (btnDoor4) {
    btnDoor4.classList.add('docked');
    btnDoor4.textContent = '🕊 离开第四扇门';
  }
}

function undockDoor4(flyAway = true) {
  dockedDoor4 = false;
  if (btnDoor4) {
    btnDoor4.classList.remove('docked');
    btnDoor4.textContent = '🚪 飞向第四扇门';
  }
  if (flyAway) {
    startArcFlight(u2tPos(0.25, 0.95, -1.25), 0.32, 1.0);
  }
}

function toggleDoor4Dock() {
  dismissHint();
  if (dockedDoor4) {
    undockDoor4(true);
  } else {
    dockAtDoor4Socket(preferredSocket);
  }
}

const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();

function handleTap(clientX, clientY) {
  if (isDirector) return;
  dismissHint();
  ndc.x = (clientX / window.innerWidth) * 2 - 1;
  ndc.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);

  // 1. Tap Desk Lamp?
  if (raycaster.intersectObjects(lampTargets, false).length > 0) {
    undockDoor4(false);
    touchLampUntil = performance.now() + 500;
    triggerLampFlash();
    startArcFlight(u2tPos(DESK_LAMP_UNITY[0] - 0.22, DESK_LAMP_UNITY[1] + 0.25, DESK_LAMP_UNITY[2] + 0.22), 0.28, 0.95);
    playChime(2, 0.07, 0.9);
    return;
  }

  // 2. Tap Door 4?
  const d4Hits = raycaster.intersectObjects(door4Targets, false);
  if (d4Hits.length > 0) {
    const pt = d4Hits[0].point;
    let bestIdx = 0;
    let bestD = Infinity;
    for (let i = 0; i < DOOR4_SOCKETS_UNITY.length; i++) {
      const sp = u2tPos(...DOOR4_SOCKETS_UNITY[i]);
      const d = sp.distanceToSquared(pt);
      if (d < bestD) {
        bestD = d;
        bestIdx = i;
      }
    }
    dockAtDoor4Socket(bestIdx);
    return;
  }

  // 3. Tap anywhere else in 3D space -> arc gracefully there!
  undockDoor4(false);
  const hits = raycaster.intersectObjects(tapTargets, false);
  let dest;
  if (hits.length > 0) {
    // Pull 0.35m back from wall/floor along ray so firefly hovers comfortably inside Attic
    const hit = hits[0];
    const dist = Math.max(0.45, Math.min(hit.distance - 0.35, 3.2));
    dest = raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, dist);
    if (dest.y < 0.55) dest.y = 0.65;
  } else {
    dest = raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, 1.9);
  }
  startArcFlight(dest, 0.26, 0.95);
  playChime(-1, 0.04, 0.45);
}

canvas.addEventListener('touchmove', (e) => {
  if (!isDirector) e.preventDefault();
}, { passive: false });

canvas.addEventListener('pointerdown', (e) => {
  if (isDirector) return;
  unlockAudio();
  pointerDown = true;
  pointerId = e.pointerId;
  downX = lastX = e.clientX;
  downY = lastY = e.clientY;
  downTime = performance.now();
  movedDist = 0;
  velYaw = 0;
  velPitch = 0;
  try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
});

canvas.addEventListener('pointermove', (e) => {
  if (!pointerDown || e.pointerId !== pointerId || isDirector) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;
  movedDist += Math.hypot(dx, dy);
  if (movedDist > 12) dismissHint();

  const sens = 0.0046;
  camYaw += dx * sens;
  camPitch = clamp(camPitch + dy * sens, -1.22, 1.34);
  velYaw = dx * sens * 0.55;
  velPitch = dy * sens * 0.55;
});

function endPointer(e) {
  if (!pointerDown || e.pointerId !== pointerId) return;
  pointerDown = false;
  const elapsed = performance.now() - downTime;
  if (movedDist < 11 && elapsed < 320) {
    handleTap(e.clientX, e.clientY);
  }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

if (btnPulse) btnPulse.addEventListener('click', () => { dismissHint(); triggerPulse(); });
if (btnDoor4) btnDoor4.addEventListener('click', toggleDoor4Dock);

// ---------- Lamp Flash Effect ----------
let lampFlashAge = 99;
function triggerLampFlash() {
  lampFlashAge = 0;
}

// ---------- Network State + Seamless Offline Local Demo Fallback ----------
const netState = {
  connected: false,
  usingLocalDemo: true,
  wsUrl: '',
  configSource: '',
  mode: MODE_ECHO_REPLAY,
  onlineCount: 1,
  door4LightCount: 0,
  door4Progress: 0,
  flags: 0,
  worldId: 0,
  echoTotal: 5,
  remoteCount: 0,
  wsRxCount: 0,
  wsTxCount: 0,
  door4ToastShown: false,
};

let ws = null;
let flySeq = 0;
let reconnectTimer = null;
let reconnectBackoffMs = 3000;
let consecutiveConnectFails = 0;
let activeRelayBaseUrl = '';
const txBuf = new ArrayBuffer(12);
const txView = new DataView(txBuf);

const RELAY_CONFIG_URLS = [
  '../relay.json',
  'https://limen.lyc.zone/relay.json',
  'https://limen-vr.pages.dev/relay.json',
  'https://oliver-luo.github.io/limen-vr/relay.json',
];

function sanitizeWsUrlForPage(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.toLowerCase().includes('example.invalid')) return '';
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'ws:' && u.protocol !== 'wss:') return '';
    if (!u.hostname) return '';
    // HTTPS -> wss:// mixed-content guard (prevents SecurityError in iOS Safari / WeChat WKWebView / Chrome)
    if (window.location.protocol === 'https:' && u.protocol === 'ws:') {
      const isLoopback = u.hostname === 'localhost' || u.hostname === '127.0.0.1' || u.hostname === '[::1]';
      if (!isLoopback) return '';
    }
    return u.toString();
  } catch (_) {
    return '';
  }
}

function updateStatusHUD() {
  const lights = `${netState.door4LightCount}/7`;
  if (!netState.connected || netState.usingLocalDemo) {
    statusDot.className = 'status-dot demo';
    statusText.textContent = `◇ 本地体验 · 离线回响 · 第四扇门 ${lights}`;
    return;
  }
  if (netState.mode === MODE_LIVE_VR) {
    statusDot.className = 'status-dot live';
    statusText.textContent = `● 实时连线 · 巨人在线 · ${netState.onlineCount} 只萤火虫 · 第四扇门 ${lights}`;
  } else if (netState.mode === MODE_READONLY_OVERFLOW) {
    statusDot.className = 'status-dot';
    statusText.textContent = `◎ 观演模式 · ${netState.onlineCount} 只萤火虫 · 第四扇门 ${lights}`;
  } else {
    statusDot.className = 'status-dot';
    statusText.textContent = `✦ 回响重放中 · ${netState.onlineCount} 只萤火虫 · 第四扇门 ${lights}`;
  }
}

function showDoor4Toast() {
  if (!toastEl || netState.door4ToastShown) return;
  netState.door4ToastShown = true;
  toastEl.classList.add('show');
  playChime(5, 0.08, 1.2);
  setTimeout(() => toastEl.classList.remove('show'), 4500);
}

function applyGiantPoseFromView(dv, offset) {
  const readPose = (off, outPos, outQuat) => {
    const ux = dv.getInt16(off, true) / 1000;
    const uy = dv.getInt16(off + 2, true) / 1000;
    const uz = dv.getInt16(off + 4, true) / 1000;
    const qx = dv.getInt16(off + 6, true);
    const qy = dv.getInt16(off + 8, true);
    const qz = dv.getInt16(off + 10, true);
    u2tPos(ux, uy, uz, outPos);
    decodeQuatToThree(qx, qy, qz, outQuat);
  };
  readPose(offset, giantTarget.headPos, giantTarget.headQuat);
  readPose(offset + 12, giantTarget.lhPos, giantTarget.lhQuat);
  readPose(offset + 24, giantTarget.rhPos, giantTarget.rhQuat);
  if (!giantTarget.initialized) {
    giantTarget.initialized = true;
    giantHeadGroup.position.copy(giantTarget.headPos);
    giantHeadGroup.quaternion.copy(giantTarget.headQuat);
    giantLeftHand.position.copy(giantTarget.lhPos);
    giantLeftHand.quaternion.copy(giantTarget.lhQuat);
    giantRightHand.position.copy(giantTarget.rhPos);
    giantRightHand.quaternion.copy(giantTarget.rhQuat);
  }
}

function handleSnapForWeb(arrayBuffer) {
  if (arrayBuffer.byteLength < SNAP_WEB_HDR) return;
  const dv = new DataView(arrayBuffer);
  if (dv.getUint8(0) !== TYPE_SNAP_FOR_WEB) return;

  const fireflyCount = dv.getUint8(9);
  if (fireflyCount > MAX_REMOTE_FLIES || arrayBuffer.byteLength !== SNAP_WEB_HDR + fireflyCount * 8) {
    return;
  }

  netState.wsRxCount++;
  netState.usingLocalDemo = false;
  netState.mode = dv.getUint8(1);
  netState.onlineCount = dv.getUint16(2, true);
  netState.door4LightCount = Math.min(7, dv.getUint8(4));
  const prevFlags = netState.flags;
  netState.flags = dv.getUint8(5);
  netState.door4Progress = Math.min(1000, dv.getUint16(6, true));
  netState.worldId = dv.getUint8(8);
  netState.echoTotal = dv.getUint16(10, true);

  if ((netState.flags & FLAG_LAMP_TOUCHED) && !(prevFlags & FLAG_LAMP_TOUCHED)) {
    triggerLampFlash();
  }
  if ((netState.flags & FLAG_DOOR4_OPEN) && !(prevFlags & FLAG_DOOR4_OPEN)) {
    showDoor4Toast();
  } else if (!(netState.flags & FLAG_DOOR4_OPEN)) {
    netState.door4ToastShown = false;
  }

  applyGiantPoseFromView(dv, 12);

  // On 5Hz ticks (fireflyCount > 0, or onlineCount <= 1), refresh remote firefly pool
  if (fireflyCount > 0 || netState.onlineCount <= 1) {
    netState.remoteCount = fireflyCount;
    let off = SNAP_WEB_HDR;
    for (let i = 0; i < MAX_REMOTE_FLIES; i++) {
      const rf = remoteFlies[i];
      if (i < fireflyCount) {
        const ux = dv.getInt16(off, true) / 1000;
        const uy = dv.getInt16(off + 2, true) / 1000;
        const uz = dv.getInt16(off + 4, true) / 1000;
        const fl = dv.getUint8(off + 6);
        const hue = dv.getUint8(off + 7);
        off += 8;
        u2tPos(ux, uy, uz, rf.targetPos);
        if (!rf.active) rf.group.position.copy(rf.targetPos);
        rf.active = true;
        rf.flags = fl;
        rf.hue = hue;
        hueToColor(hue, rf.haloMat.color);
        rf.group.visible = true;
      } else {
        rf.active = false;
        rf.group.visible = false;
      }
    }
  }
  updateStatusHUD();
}

function sendWebFly() {
  if (!ws || ws.readyState !== WebSocket.OPEN || isDirector) return;
  const now = performance.now();
  let flags = 0;
  if (now < pulseUntil) flags |= FLY_PULSE_GLOW;
  if (dockedDoor4) flags |= FLY_DOCK_DOOR4;
  if (now < touchLampUntil) flags |= FLY_TOUCH_LAMP;

  const u = t2uPos(myPos);
  flySeq = (flySeq + 1) & 0xffff;
  txView.setUint8(0, TYPE_WEB_FLY);
  txView.setUint8(1, flags);
  txView.setInt16(2, quantizeMm(clamp(u.x, -3.0, 3.0)), true);
  txView.setInt16(4, quantizeMm(clamp(u.y, 0.25, 3.30)), true);
  txView.setInt16(6, quantizeMm(clamp(u.z, -3.0, 3.0)), true);
  txView.setUint8(8, myHue);
  txView.setUint8(9, dockedDoor4 ? preferredSocket : 255);
  txView.setUint16(10, flySeq, true);

  try {
    ws.send(txBuf);
    netState.wsTxCount++;
  } catch (_) {}
}

setInterval(sendWebFly, 100); // 10 Hz uplink matching spec

async function probeJson(url, timeoutMs) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
    if (!r.ok) return null;
    return await r.json();
  } catch (_) {
    return null;
  } finally {
    clearTimeout(t);
  }
}

async function resolveWsEndpoint() {
  // 1. Explicit ?ws= override for Demo Day LAN / hotspot testing (guarded against HTTPS mixed content)
  if (explicitWsUrl) {
    const safeExplicit = sanitizeWsUrlForPage(explicitWsUrl);
    if (safeExplicit) {
      netState.configSource = 'query_ws';
      return safeExplicit;
    }
  }
  // 2. Check same-origin relay (localhost / LAN roadshow / custom domain hosting limen-web)
  if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
    const h = await probeJson('/health', 1200);
    if (h && h.ok) {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      netState.configSource = 'same_origin_health';
      return `${proto}//${window.location.host}/ws`;
    }
  }
  // 3. Multi-origin relay.json failover (same-origin first, then ICP / Cloudflare Pages / GitHub Pages)
  const seen = new Set();
  for (const rawUrl of RELAY_CONFIG_URLS) {
    let absUrl;
    try {
      absUrl = new URL(rawUrl, window.location.href).href;
    } catch (_) {
      continue;
    }
    if (seen.has(absUrl)) continue;
    seen.add(absUrl);

    const cfg = await probeJson(rawUrl, 1500);
    if (cfg && cfg.enabled === true) {
      const safeWs = sanitizeWsUrlForPage(cfg.wsUrl);
      if (safeWs) {
        netState.configSource = rawUrl;
        return safeWs;
      }
    }
  }
  netState.configSource = 'offline_demo';
  return '';
}

function scheduleReconnect(baseUrl) {
  if (reconnectTimer || document.hidden) return;
  const delay = reconnectBackoffMs;
  reconnectBackoffMs = Math.min(reconnectBackoffMs * 2, 30000);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    if (document.hidden) return;
    if (consecutiveConnectFails >= 3 || !baseUrl) {
      consecutiveConnectFails = 0;
      resolveWsEndpoint().then(connectRelay);
    } else {
      connectRelay(baseUrl);
    }
  }, delay);
}

function connectRelay(baseUrl) {
  const safeBase = sanitizeWsUrlForPage(baseUrl);
  activeRelayBaseUrl = safeBase;
  if (!safeBase) {
    netState.usingLocalDemo = true;
    updateStatusHUD();
    return;
  }
  if (ws) {
    try { ws.close(); } catch (_) {}
    ws = null;
  }
  const sep = safeBase.includes('?') ? '&' : '?';
  const fullUrl = `${safeBase}${sep}role=web&room=${encodeURIComponent(roomName)}`;
  netState.wsUrl = fullUrl;

  try {
    ws = new WebSocket(fullUrl);
    ws.binaryType = 'arraybuffer';
  } catch (_) {
    consecutiveConnectFails++;
    netState.usingLocalDemo = true;
    updateStatusHUD();
    scheduleReconnect(safeBase);
    return;
  }

  const sock = ws;
  sock.addEventListener('open', () => {
    if (ws !== sock) return;
    netState.connected = true;
    netState.usingLocalDemo = false;
    reconnectBackoffMs = 3000;
    consecutiveConnectFails = 0;
    updateStatusHUD();
    sendWebFly();
  });

  sock.addEventListener('message', (ev) => {
    if (ws !== sock) return;
    if (ev.data instanceof ArrayBuffer) {
      handleSnapForWeb(ev.data);
    }
  });

  const handleClose = () => {
    if (ws !== sock) return;
    ws = null;
    netState.connected = false;
    netState.usingLocalDemo = true;
    consecutiveConnectFails++;
    updateStatusHUD();
    scheduleReconnect(safeBase);
  };
  sock.addEventListener('close', handleClose);
  sock.addEventListener('error', () => {
    try { sock.close(); } catch (_) {}
  });
}

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && !netState.connected) {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    reconnectBackoffMs = 3000;
    if (activeRelayBaseUrl) {
      connectRelay(activeRelayBaseUrl);
    } else {
      resolveWsEndpoint().then(connectRelay);
    }
  }
});

window.addEventListener('online', () => {
  if (!netState.connected) {
    reconnectBackoffMs = 3000;
    consecutiveConnectFails = 0;
    resolveWsEndpoint().then(connectRelay);
  }
});

resolveWsEndpoint().then(connectRelay);

// ---------- Local Standalone Demo Fallback (Runs seamlessly when relay is offline) ----------
const demoQuatEuler = new THREE.Euler(0, 0, 0, 'YXZ');
let localDoor4Prog = 0;

function stepLocalDemo(tSec, dt) {
  // Smooth 24s looping Giant Echo matching server Seed 5
  const t = tSec % 24.0;
  const breath = 0.025 * Math.sin((2 * Math.PI * t) / 4.0);
  const smooth01 = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  const lerp = (a, b, s) => a + (b - a) * s;

  let hx, hy, hz, yaw, pitch, lx, ly, lz, rx, ry, rz;
  const c = { hx: 0, hy: 1.62, hz: -0.65, yaw: 0, pitch: 0.36, lx: -0.38, ly: 1.18, lz: -0.25, rx: 0.38, ry: 1.22, rz: -0.22 };
  const d = { hx: 0, hy: 1.68, hz: -2.02, yaw: Math.PI, pitch: -0.06, lx: -0.44, ly: 1.56, lz: -2.58, rx: 0.44, ry: 1.60, rz: -2.58 };

  if (t < 7.0) {
    const u = t / 7.0;
    const sway = Math.sin(u * Math.PI);
    hx = c.hx + 0.24 * Math.sin(u * Math.PI * 2);
    hy = c.hy - 0.14 * sway + breath;
    hz = c.hz + 0.15 * sway;
    yaw = 0.38 * Math.sin(u * Math.PI * 2);
    pitch = c.pitch + 0.18 * sway;
    lx = c.lx + 0.12 * Math.sin(u * Math.PI * 2);
    ly = c.ly - 0.08 * sway;
    lz = c.lz + 0.16 * sway;
    rx = c.rx + 0.10 * Math.sin(u * Math.PI * 2);
    ry = c.ry + 0.10 * sway;
    rz = c.rz + 0.18 * sway;
  } else if (t < 10.5) {
    const s = smooth01((t - 7.0) / 3.5);
    hx = lerp(c.hx, d.hx, s); hy = lerp(c.hy, d.hy, s) + breath; hz = lerp(c.hz, d.hz, s);
    yaw = lerp(c.yaw, d.yaw, s); pitch = lerp(c.pitch, d.pitch, s);
    lx = lerp(c.lx, d.lx, s); ly = lerp(c.ly, d.ly, s); lz = lerp(c.lz, d.lz, s);
    rx = lerp(c.rx, d.rx, s); ry = lerp(c.ry, d.ry, s); rz = lerp(c.rz, d.rz, s);
  } else if (t < 19.5) {
    const u = (t - 10.5) / 9.0;
    hx = d.hx + 0.08 * Math.sin(u * Math.PI * 2); hy = d.hy + breath; hz = d.hz;
    yaw = d.yaw + 0.12 * Math.sin(u * Math.PI * 2); pitch = d.pitch;
    lx = d.lx; ly = d.ly + 0.08 * Math.sin(u * Math.PI * 2); lz = d.lz;
    rx = d.rx; ry = d.ry + 0.08 * Math.cos(u * Math.PI * 2); rz = d.rz;
  } else {
    const s = smooth01((t - 19.5) / 4.5);
    hx = lerp(d.hx, c.hx, s); hy = lerp(d.hy, c.hy, s) + breath; hz = lerp(d.hz, c.hz, s);
    yaw = lerp(d.yaw, 2 * Math.PI, s); pitch = lerp(d.pitch, c.pitch, s);
    lx = lerp(d.lx, c.lx, s); ly = lerp(d.ly, c.ly, s); lz = lerp(d.lz, c.lz, s);
    rx = lerp(d.rx, c.rx, s); ry = lerp(d.ry, c.ry, s); rz = lerp(d.rz, c.rz, s);
  }

  u2tPos(hx, hy, hz, giantTarget.headPos);
  demoQuatEuler.set(pitch, -yaw, 0, 'YXZ');
  giantTarget.headQuat.setFromEuler(demoQuatEuler);
  u2tPos(lx, ly, lz, giantTarget.lhPos);
  u2tPos(rx, ry, rz, giantTarget.rhPos);
  giantTarget.lhQuat.copy(giantTarget.headQuat);
  giantTarget.rhQuat.copy(giantTarget.headQuat);

  // 4 gentle local ambient companion fireflies in offline demo mode
  const demoCount = 4;
  for (let i = 0; i < MAX_REMOTE_FLIES; i++) {
    const rf = remoteFlies[i];
    if (i < demoCount) {
      rf.active = true;
      rf.group.visible = true;
      if (dockedDoor4) {
        // Companions join you at Door 4 sockets so solo offline visitors can also open Door 4!
        const si = (preferredSocket + i + 1) % DOOR4_SOCKETS_UNITY.length;
        u2tPos(...DOOR4_SOCKETS_UNITY[si], rf.targetPos);
      } else {
        const a = tSec * 0.45 + i * 1.57;
        u2tPos(1.55 * Math.cos(a), 1.1 + 0.4 * Math.sin(a * 1.4), -0.4 + 1.3 * Math.sin(a), rf.targetPos);
      }
      hueToColor(32 + i * 18, rf.haloMat.color);
    } else {
      rf.active = false;
      rf.group.visible = false;
    }
  }

  const giantHands = lz <= -2.15 ? 2 : 0;
  const lights = Math.min(7, giantHands + (dockedDoor4 ? 5 : 0));
  netState.door4LightCount = lights;
  if (lights >= 7) {
    localDoor4Prog = Math.min(1000, localDoor4Prog + dt * 320);
    if (localDoor4Prog >= 995) showDoor4Toast();
  } else {
    localDoor4Prog = Math.max(0, localDoor4Prog - dt * 160);
    netState.door4ToastShown = false;
  }
  netState.door4Progress = Math.round(localDoor4Prog);
  updateStatusHUD();
}

// ---------- Main 60fps Animation Loop ----------
let prevTime = performance.now();
let fpsAcc = 0;
let fpsFrames = 0;
let currentFps = 60;
let trailTimer = 0;
let smoothDoor4Angle = 0;

const _tmpVec1 = new THREE.Vector3();
const _tmpVec2 = new THREE.Vector3();

function animate(now) {
  requestAnimationFrame(animate);
  if (webglLost || document.hidden) {
    prevTime = now;
    return;
  }
  const dt = Math.min(0.05, (now - prevTime) / 1000);
  prevTime = now;
  const tSec = now / 1000;

  fpsAcc += dt;
  fpsFrames++;
  if (fpsAcc >= 0.5) {
    currentFps = Math.round(fpsFrames / fpsAcc);
    fpsAcc = 0;
    fpsFrames = 0;
  }

  if (netState.usingLocalDemo) {
    stepLocalDemo(tSec, dt);
  }

  // 1. Update Giant shader & smooth 60fps pose interpolation
  giantFresnelMat.uniforms.uTime.value = tSec;
  const gLerp = 1 - Math.exp(-16 * dt);
  giantHeadGroup.position.lerp(giantTarget.headPos, gLerp);
  giantHeadGroup.quaternion.slerp(giantTarget.headQuat, gLerp);
  giantLeftHand.position.lerp(giantTarget.lhPos, gLerp);
  giantLeftHand.quaternion.slerp(giantTarget.lhQuat, gLerp);
  giantRightHand.position.lerp(giantTarget.rhPos, gLerp);
  giantRightHand.quaternion.slerp(giantTarget.rhQuat, gLerp);

  // Flare Giant's palm light when hands are near Door 4
  const lhNear = giantLeftHand.position.z < -2.15 ? 0.95 : 0.45;
  const rhNear = giantRightHand.position.z < -2.15 ? 0.95 : 0.45;
  giantLeftHand.userData.coreSprite.material.opacity = lhNear;
  giantRightHand.userData.coreSprite.material.opacity = rhNear;

  // 2. Smoothly arc your firefly along curved flight trajectory
  if (flightT < 1.0) {
    flightT = Math.min(1.0, flightT + dt / flightDur);
    const s = flightT * flightT * (3 - 2 * flightT);
    myPos.lerpVectors(myStartPos, myTargetPos, s);
    myPos.y += Math.sin(flightT * Math.PI) * flightArcHeight;
  } else {
    // Gentle firefly hovering bob
    myPos.y = myTargetPos.y + Math.sin(tSec * 2.4) * 0.028;
  }

  // Record spark ribbon trail
  trailTimer += dt;
  if (trailTimer >= 0.03) {
    trailTimer = 0;
    for (let i = TRAIL_POINTS - 1; i > 0; i--) {
      trailPositions[i * 3] = trailPositions[(i - 1) * 3];
      trailPositions[i * 3 + 1] = trailPositions[(i - 1) * 3 + 1];
      trailPositions[i * 3 + 2] = trailPositions[(i - 1) * 3 + 2];
    }
    trailPositions[0] = myPos.x;
    trailPositions[1] = myPos.y - 0.12;
    trailPositions[2] = myPos.z;
    trailGeo.attributes.position.needsUpdate = true;
  }

  // 3. Camera transform (1st-person Firefly OR Director cinematic orbit)
  if (isDirector) {
    const doorOpening = netState.door4Progress > 150;
    const orbitAng = tSec * 0.16;
    if (doorOpening) {
      _tmpVec1.set(Math.sin(orbitAng) * 1.4, 1.85, 0.35);
      camera.position.lerp(_tmpVec1, 1 - Math.exp(-2.2 * dt));
      camera.lookAt(0, 1.45, -3.1);
    } else {
      _tmpVec1.set(Math.sin(orbitAng) * 2.55, 1.95 + 0.25 * Math.sin(tSec * 0.3), Math.cos(orbitAng) * 2.35);
      camera.position.lerp(_tmpVec1, 1 - Math.exp(-2.0 * dt));
      camera.lookAt(giantHeadGroup.position.x * 0.4, 1.38, giantHeadGroup.position.z * 0.4 - 0.4);
    }
  } else {
    if (!pointerDown) {
      camYaw += velYaw;
      camPitch = clamp(camPitch + velPitch, -1.22, 1.34);
      const damp = Math.exp(-8.5 * dt);
      velYaw *= damp;
      velPitch *= damp;
    }
    if (dockedDoor4) {
      // Adapt docked viewing distance by viewport aspect so vertical WeChat phones frame ALL 7 sockets + Giant hands!
      myAvatarGroup.visible = true;
      myAvatarGroup.position.copy(myPos);
      const aspect = camera.aspect || 1;
      const tanHalfV = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
      const dockDist = aspect < 0.8
        ? clamp(0.88 / (tanHalfV * Math.max(aspect, 0.40)), 2.45, 3.05)
        : 1.55;
      _tmpVec1.set(myPos.x * 0.08, 1.46, clamp(-2.86 + dockDist, -1.32, 0.35));
      camAnchorPos.lerp(_tmpVec1, 1 - Math.exp(-7.5 * dt));
      camera.position.copy(camAnchorPos);
    } else {
      myAvatarGroup.visible = false;
      camAnchorPos.lerp(myPos, 1 - Math.exp(-9.0 * dt));
      camera.position.copy(camAnchorPos);
    }
    camera.rotation.set(camPitch, camYaw, 0, 'YXZ');
  }

  // 4. Pulse burst wave around your firefly
  if (pulseWaveAge < 0.85) {
    pulseWaveAge += dt;
    const u = pulseWaveAge / 0.85;
    pulseWave.visible = true;
    pulseWave.position.copy(myPos).addScaledVector(camera.getWorldDirection(_tmpVec2), 0.55);
    pulseWave.lookAt(camera.position);
    pulseWave.scale.setScalar(0.5 + u * 6.5);
    pulseWave.material.opacity = (1 - u) * 0.72;
  } else {
    pulseWave.visible = false;
  }

  // 5. Remote fireflies 60fps interpolation & glow pulse
  const fLerp = 1 - Math.exp(-10 * dt);
  for (let i = 0; i < MAX_REMOTE_FLIES; i++) {
    const rf = remoteFlies[i];
    if (!rf.active) continue;
    rf.group.position.lerp(rf.targetPos, fLerp);
    rf.group.position.y += Math.sin(tSec * 3.1 + rf.phase) * 0.0018;
    const isPulsing = (rf.flags & FLY_PULSE_GLOW) !== 0;
    const baseScale = isPulsing ? 0.58 : 0.28;
    const s = baseScale + 0.05 * Math.sin(tSec * 4.2 + rf.phase);
    rf.halo.scale.set(s, s, 1);
  }

  // 6. Door 4 sockets lighting & smooth door leaf swing
  const litN = netState.door4LightCount;
  for (let i = 0; i < socketMeshes.length; i++) {
    const sm = socketMeshes[i];
    const targetLit = i < litN ? 1 : 0;
    sm.lit += (targetLit - sm.lit) * Math.min(1, dt * 8);
    sm.coreMat.emissiveIntensity = 0.14 + sm.lit * 2.4;
    sm.haloMat.opacity = sm.lit * (0.78 + 0.18 * Math.sin(tSec * 3.6 + i));
    const sc = 0.36 + sm.lit * 0.28;
    sm.halo.scale.set(sc, sc, 1);
  }
  const targetDoorAngle = (netState.door4Progress / 1000) * 1.88; // ~108 deg outward
  smoothDoor4Angle += (targetDoorAngle - smoothDoor4Angle) * Math.min(1, dt * 6);
  door4LeftPivot.rotation.y = smoothDoor4Angle;
  door4RightPivot.rotation.y = -smoothDoor4Angle;
  door4GlowLight.intensity = 0.4 + (litN / 7) * 1.6 + (netState.door4Progress / 1000) * 1.4;

  // 7. Desk Lamp warm pulse shockwave
  if (lampFlashAge < 1.1) {
    lampFlashAge += dt;
    const u = lampFlashAge / 1.1;
    lampLight.intensity = 2.4 + Math.sin(u * Math.PI) * 4.5;
    lampShadeMat.emissiveIntensity = 1.25 + Math.sin(u * Math.PI) * 2.6;
    lampPulseRing.scale.setScalar(1 + u * 6.5);
    lampPulseRing.material.opacity = (1 - u) * 0.78;
  } else {
    lampLight.intensity = 2.35 + 0.15 * Math.sin(tSec * 1.9);
    lampShadeMat.emissiveIntensity = 1.25;
    lampPulseRing.material.opacity = 0;
  }

  // 8. Gentle floating Attic dust motes
  const dp = dustGeo.attributes.position.array;
  for (let i = 0; i < dustCount; i++) {
    dp[i * 3 + 1] += dt * 0.035;
    if (dp[i * 3 + 1] > 3.55) dp[i * 3 + 1] = 0.35;
  }
  dustGeo.attributes.position.needsUpdate = true;

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);

function handleResize() {
  const { w, h } = getViewportSize();
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h, false);
}

window.addEventListener('resize', handleResize);
window.addEventListener('orientationchange', () => setTimeout(handleResize, 120));
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', handleResize);
}

// Expose read-only diagnostics & test triggers for automated verification
window.__LIMEN_DEBUG__ = {
  getState: () => ({
    webglReady: !!renderer.getContext() && !webglLost,
    webglLost,
    isDirector,
    connected: netState.connected,
    usingLocalDemo: netState.usingLocalDemo,
    configSource: netState.configSource,
    mode: netState.mode,
    wsRxCount: netState.wsRxCount,
    wsTxCount: netState.wsTxCount,
    onlineCount: netState.onlineCount,
    door4LightCount: netState.door4LightCount,
    door4Progress: netState.door4Progress,
    remoteCount: netState.remoteCount,
    echoTotal: netState.echoTotal,
    dockedDoor4,
    pulseCount,
    giantHeadPos: {
      x: Number(giantHeadGroup.position.x.toFixed(3)),
      y: Number(giantHeadGroup.position.y.toFixed(3)),
      z: Number(giantHeadGroup.position.z.toFixed(3)),
    },
    myPos: {
      x: Number(myPos.x.toFixed(3)),
      y: Number(myPos.y.toFixed(3)),
      z: Number(myPos.z.toFixed(3)),
    },
    fps: currentFps,
  }),
  triggerPulse,
  toggleDoor4Dock,
  flyToUnity: (ux, uy, uz) => startArcFlight(u2tPos(ux, uy, uz), 0.25, 0.5),
};
}
