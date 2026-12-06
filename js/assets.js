// Stylized "hand-painted" asset kit: painted canvas textures, chunky bevelled
// pieces, individual shingles, stone blocks, moss — all generated in code.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ── deterministic random ─────────────────────────────────────
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const rand = mulberry32(20261206);
export const R = (a, b) => a + (b - a) * rand();
export const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const V3 = THREE.Vector3;

// ── palette ──────────────────────────────────────────────────
export const C = {
  wood: '#a0623a', woodDark: '#6e4127', woodLight: '#c08552', shingle: '#a8603f', shingleRed: '#b65a3e',
  shingleSlate: '#6f8592', stone: '#a29d94', stoneLight: '#bdb7ab', stoneDark: '#837e77', plaster: '#efe2c3',
  thatch: '#dcab52', moss: '#87b93b', mossDark: '#6c9f30', metal: '#4a4a4f', cloth: '#efe7d6',
};

// ── painted canvas textures (grayscale detail, tinted by vertex colour) ──
function canvasTex(size, draw, rep = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, size, size);
  draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rep, rep);
  t.anisotropy = 8;
  return t;
}
const rr = mulberry32(99);
const tex = {
  wood: canvasTex(256, (g, s) => {
    for (let i = 0; i < 70; i++) {
      const x = rr() * s, w = 1 + rr() * 3;
      g.strokeStyle = `rgba(60,30,10,${0.06 + rr() * 0.16})`; g.lineWidth = w;
      g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= s; y += 16) g.lineTo(x + Math.sin(y * 0.03 + i) * 3, y);
      g.stroke();
    }
    for (let i = 0; i < 18; i++) { g.strokeStyle = `rgba(255,240,220,${0.15 + rr() * 0.2})`; g.lineWidth = 1.5; const x = rr() * s; g.beginPath(); g.moveTo(x, rr() * s); g.lineTo(x + 2, rr() * s); g.stroke(); }
    for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(60,30,10,0.25)'; g.beginPath(); g.ellipse(rr() * s, rr() * s, 3, 7, 0, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(40,20,5,0.35)'; g.lineWidth = 3; g.strokeRect(1, 1, s - 2, s - 2);
  }),
  stone: canvasTex(256, (g, s) => {
    for (let i = 0; i < 260; i++) {
      const v = rr() < 0.5 ? `rgba(0,0,0,${rr() * 0.08})` : `rgba(255,255,255,${rr() * 0.25})`;
      g.fillStyle = v; g.beginPath(); g.ellipse(rr() * s, rr() * s, 4 + rr() * 22, 3 + rr() * 14, rr() * 3, 0, 7); g.fill();
    }
    g.strokeStyle = 'rgba(40,35,30,0.35)'; g.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) { let x = rr() * s, y = rr() * s; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rr() - 0.5) * 40; y += (rr() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 6; g.strokeRect(3, 3, s - 6, s - 6);
  }),
  plaster: canvasTex(256, (g, s) => {
    for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(120,90,50,${rr() * 0.05})`; g.beginPath(); g.arc(rr() * s, rr() * s, 2 + rr() * 16, 0, 7); g.fill(); }
    for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(120,80,50,0.12)'; g.fillRect(rr() * s, rr() * s, 14 + rr() * 20, 8 + rr() * 8); }
  }),
  straw: canvasTex(256, (g, s) => {
    for (let i = 0; i < 900; i++) {
      const x = rr() * s, y = rr() * s, l = 10 + rr() * 22;
      g.strokeStyle = rr() < 0.6 ? `rgba(90,55,10,${0.1 + rr() * 0.25})` : `rgba(255,250,220,${0.2 + rr() * 0.4})`;
      g.lineWidth = 1 + rr() * 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rr() - 0.5) * 4, y + l); g.stroke();
    }
  }),
  leaf: canvasTex(256, (g, s) => {
    for (let i = 0; i < 260; i++) {
      const x = rr() * s, y = rr() * s;
      g.fillStyle = rr() < 0.55 ? `rgba(0,40,0,${0.08 + rr() * 0.12})` : `rgba(255,255,200,${0.12 + rr() * 0.2})`;
      g.beginPath(); g.ellipse(x, y, 6 + rr() * 6, 3 + rr() * 3, rr() * 3, 0, 7); g.fill();
    }
  }),
  grass: canvasTex(512, (g, s) => {
    for (let i = 0; i < 220; i++) { g.fillStyle = rr() < 0.5 ? `rgba(30,60,0,${rr() * 0.06})` : `rgba(255,255,200,${rr() * 0.09})`; g.beginPath(); g.ellipse(rr() * s, rr() * s, 20 + rr() * 70, 14 + rr() * 50, rr() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 2600; i++) {
      const x = rr() * s, y = rr() * s;
      g.strokeStyle = rr() < 0.55 ? `rgba(30,70,0,${0.08 + rr() * 0.14})` : `rgba(255,255,190,${0.1 + rr() * 0.18})`;
      g.lineWidth = 1 + rr(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rr() - 0.5) * 3, y - 4 - rr() * 5); g.stroke();
    }
  }, 34),
};
export const textures = tex;

// ── materials (white base: colour comes from vertex colours) ──
const std = (o) => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88, vertexColors: true, ...o });
export const MATS = {
  wood: std({ map: tex.wood }),
  stone: std({ map: tex.stone }),
  plaster: std({ map: tex.plaster }),
  thatch: std({ map: tex.straw }),
  moss: std({ map: tex.leaf, flatShading: true }),
  plain: std({}),
  metal: std({ metalness: 0.4, roughness: 0.55 }),
};
export const glassMat = new THREE.MeshStandardMaterial({ color: '#3d3b46', roughness: 0.3, emissive: new THREE.Color('#ffb14a'), emissiveIntensity: 0 });
export const lampMat = new THREE.MeshStandardMaterial({ color: '#fff1c8', emissive: new THREE.Color('#ffbe5c'), emissiveIntensity: 0.15 });
export const fireMat = new THREE.MeshStandardMaterial({ color: '#ff8a2a', emissive: new THREE.Color('#ff7a1a'), emissiveIntensity: 1.2 });

// ── geometry helpers ─────────────────────────────────────────
export function rbox(w, h, d, r = 0.04, seg = 2) {
  r = Math.min(r, w / 2 - 0.002, h / 2 - 0.002, d / 2 - 0.002);
  return new RoundedBoxGeometry(w, h, d, seg, Math.max(r, 0.002));
}
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
export function place(geo, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sx, sy, sz } = {}) {
  _q.setFromEuler(_e.set(rx, ry, rz));
  geo.applyMatrix4(_m.compose(new V3(x, y, z), _q, new V3(sx ?? s, sy ?? s, sz ?? s)));
  return geo;
}
// solid colour with a random shade per piece, optional vertical gradient
export function paint(geo, hex, j = 0.06, grad = 0) {
  const c = new THREE.Color(hex).offsetHSL(R(-0.01, 0.01), R(-j, j) * 0.6, R(-j, j));
  const pos = geo.attributes.position;
  geo.computeBoundingBox();
  const { min, max } = geo.boundingBox, span = max.y - min.y || 1;
  const arr = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const k = grad ? 1 - grad + grad * 1.25 * ((pos.getY(i) - min.y) / span) : 1;
    arr[i * 3] = c.r * k; arr[i * 3 + 1] = c.g * k; arr[i * 3 + 2] = c.b * k;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return geo;
}
// displace vertices consistently (shared positions move together)
export function jitter(geo, amt, fn) {
  const pos = geo.attributes.position, map = new Map(), v = new V3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const key = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`;
    let d = map.get(key);
    if (!d) { d = fn ? fn(v.clone()) : new V3(R(-amt, amt), R(-amt, amt), R(-amt, amt)); map.set(key, d); }
    pos.setXYZ(i, v.x + d.x, v.y + d.y, v.z + d.z);
  }
  geo.computeVertexNormals();
  return geo;
}
function normalize(geo) {
  if (geo.index) geo = geo.toNonIndexed();
  for (const n of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(n)) geo.deleteAttribute(n);
  if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  if (!geo.attributes.color) paint(geo, '#ffffff', 0);
  return geo;
}
export const mergeAll = (list) => mergeGeometries(list.map(normalize));

// A Kit collects pieces per material and merges them into a few meshes.
export class Kit {
  constructor() { this.parts = {}; this.extra = []; }
  add(key, geo) { (this.parts[key] ||= []).push(geo); return geo; }
  mesh(m) { this.extra.push(m); return m; }
  build(group = new THREE.Group()) {
    for (const [k, list] of Object.entries(this.parts)) {
      const m = new THREE.Mesh(mergeAll(list), MATS[k]);
      m.castShadow = m.receiveShadow = true;
      group.add(m);
    }
    this.extra.forEach((m) => { m.castShadow = true; m.receiveShadow = true; group.add(m); });
    return group;
  }
}

// ── building blocks ──────────────────────────────────────────
function prismGeo(w, h, d) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
}

// one sloped face of shingles, built facing +x, then rotated by ry
function shingleFace(k, half, h, y, zHalfAt, color, ry, key = 'wood') {
  const L = Math.hypot(half, h), a = Math.atan2(h, half);
  const rows = Math.max(3, Math.round(L / 0.27)), rowL = L / rows;
  const nx = h / L, ny = half / L;
  const rot = new THREE.Matrix4().makeRotationY(ry);
  for (let r = 0; r < rows; r++) {
    const t = (r + 0.55) / rows;
    const zh = zHalfAt(t);
    const sw = 0.3, n = Math.max(1, Math.round((zh * 2) / sw)), step = (zh * 2) / n;
    const off = r % 2 ? step / 2 : 0;
    for (let c = 0; c < n + (r % 2); c++) {
      let z = -zh + step / 2 + c * step - off;
      const wz = step * R(0.84, 0.97);
      if (z - wz / 2 < -zh - 0.02) z = -zh + wz / 2; if (z + wz / 2 > zh + 0.02) z = zh - wz / 2;
      const g = paint(rbox(rowL * 1.45, 0.075, wz, 0.03, 1), color, 0.09);
      place(g, { x: half * (1 - t) + nx * 0.05, y: y + h * t + ny * 0.05, z, rz: -a - 0.07 + R(-0.05, 0.05), ry: R(-0.05, 0.05), rx: R(-0.04, 0.04) });
      g.applyMatrix4(rot);
      k.add(key, g);
    }
  }
}
export function gableRoof(k, w, h, d, y, color = C.shingle, gable = C.plaster) {
  const half = w / 2;
  shingleFace(k, half, h, y, () => d / 2, color, 0);
  shingleFace(k, half, h, y, () => d / 2, color, Math.PI);
  k.add('wood', place(paint(rbox(0.24, 0.18, d + 0.12, 0.05), C.woodDark), { y: y + h + 0.02 }));
  k.add('wood', place(paint(prismGeo(w * 0.94, h * 0.94, d * 0.96), C.woodDark, 0.02), { y: y + 0.02 }));
  if (gable) k.add('plaster', place(paint(prismGeo(w - 0.5, h * 0.78, d - 0.3), gable, 0.02), { y: y - 0.01 }));
}
export function pyramidRoof(k, w, h, y, color = C.shingle) {
  const half = w / 2;
  for (let f = 0; f < 4; f++) shingleFace(k, half, h, y, (t) => half * (1 - t) + 0.05, color, (f * Math.PI) / 2);
  k.add('wood', place(paint(new THREE.ConeGeometry(half * 1.36, h * 0.96, 4), C.woodDark, 0.02), { y: y + h * 0.48, ry: Math.PI / 4 }));
  k.add('wood', place(paint(new THREE.ConeGeometry(0.12, 0.5, 6), C.woodDark), { y: y + h + 0.1 }));
}
export function thatchRoof(k, r, h, y) {
  const layers = 3;
  for (let i = 0; i < layers; i++) {
    const t = i / layers, lr = r * (1 - t * 0.55), lh = h * (1 - t * 0.35);
    const g = new THREE.ConeGeometry(lr, lh, 18, 3, true);
    jitter(g, 0, (v) => {
      const bottom = v.y < -lh / 2 + 0.01;
      const a = Math.atan2(v.z, v.x);
      return bottom ? new V3(Math.cos(a) * R(-0.04, 0.08), -R(0.02, 0.16), Math.sin(a) * R(-0.04, 0.08)) : new V3(R(-0.03, 0.03), R(-0.03, 0.03), R(-0.03, 0.03));
    });
    k.add('thatch', place(paint(g, C.thatch, 0.04, 0.35), { y: y + lh / 2 + i * h * 0.28 }));
  }
  const rim = jitter(new THREE.TorusGeometry(r * 0.93, 0.13, 6, 22), 0.03);
  k.add('thatch', place(paint(rim, '#c99a45', 0.03), { y: y - 0.05, rx: Math.PI / 2, sz: 0.8 }));
  for (let i = 0; i < 2; i++) k.add('wood', place(paint(new THREE.TorusGeometry(r * (0.62 - i * 0.2), 0.035, 4, 20), C.woodDark), { y: y + h * (0.42 + i * 0.3), rx: Math.PI / 2 }));
  k.add('thatch', place(paint(new THREE.SphereGeometry(0.22, 8, 6), '#c4913f'), { y: y + h * 1.18 }));
}
export function moss(k, x, y, z, s = 1, flat = 0.35) {
  const n = 2 + Math.floor(rand() * 3);
  for (let i = 0; i < n; i++) {
    const g = jitter(new THREE.IcosahedronGeometry(R(0.08, 0.15) * s, 1), 0.02);
    k.add('moss', place(paint(g, pick(['#8aa83a', '#7d9c33', '#98b545']), 0.04, 0.3), { x: x + R(-0.16, 0.16) * s, y, z: z + R(-0.16, 0.16) * s, sy: flat * 0.6, sx: R(1, 1.6), sz: R(1, 1.6), ry: R(0, 3) }));
  }
}
export function stoneRing(k, r, rows, rowH, y0 = 0, mossy = true) {
  for (let row = 0; row < rows; row++) {
    const n = Math.max(6, Math.round((Math.PI * 2 * r) / 0.46));
    for (let i = 0; i < n; i++) {
      const a = ((i + (row % 2) * 0.5) / n) * Math.PI * 2;
      const g = paint(rbox(((Math.PI * 2 * r) / n) * R(0.86, 0.96), rowH * R(0.88, 0.98), 0.3, 0.07, 2), pick([C.stone, C.stoneLight, C.stoneDark]), 0.05);
      k.add('stone', place(g, { x: Math.cos(a) * r, y: y0 + rowH * (row + 0.5), z: Math.sin(a) * r, ry: -a - Math.PI / 2 + R(-0.05, 0.05) }));
      if (mossy && row === rows - 1 && rand() < 0.2) moss(k, Math.cos(a) * r, y0 + rowH * rows, Math.sin(a) * r, 0.7);
    }
  }
}
// rectangular wall of stone blocks around a footprint
export function stoneWalls(k, w, d, rows, rowH, y0 = 0) {
  const sides = [[0, d / 2, w, 0], [0, -d / 2, w, Math.PI], [w / 2, 0, d, -Math.PI / 2], [-w / 2, 0, d, Math.PI / 2]];
  k.add('stone', place(paint(rbox(w - 0.1, rows * rowH, d - 0.1, 0.02), C.stoneDark, 0.02), { y: y0 + (rows * rowH) / 2 }));
  sides.forEach(([cx, cz, len, ry]) => {
    for (let row = 0; row < rows; row++) {
      let x = -len / 2 + (row % 2 ? 0.2 : 0);
      if (row % 2) { const g = paint(rbox(0.2, rowH * 0.92, 0.22, 0.05), pick([C.stone, C.stoneLight]), 0.05); place(g, { x: -len / 2 + 0.1, y: y0 + rowH * (row + 0.5), z: 0 }); g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry)); g.translate(cx, 0, cz); k.add('stone', g); }
      while (x < len / 2 - 0.05) {
        const bw = Math.min(R(0.32, 0.5), len / 2 - x);
        const g = paint(rbox(bw * 0.95, rowH * R(0.86, 0.96), 0.24, 0.06), pick([C.stone, C.stoneLight, C.stoneDark]), 0.05);
        place(g, { x: x + bw / 2, y: y0 + rowH * (row + 0.5), z: R(-0.015, 0.015) });
        g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry)); g.translate(cx, 0, cz);
        k.add('stone', g);
        x += bw;
      }
    }
  });
}
// vertical planks on a rectangular footprint
export function plankWalls(k, w, d, h, y0 = 0, color = C.wood) {
  const sides = [[0, d / 2, w, 0], [0, -d / 2, w, Math.PI], [w / 2, 0, d, -Math.PI / 2], [-w / 2, 0, d, Math.PI / 2]];
  k.add('wood', place(paint(rbox(w - 0.06, h, d - 0.06, 0.02), C.woodDark, 0.02), { y: y0 + h / 2 }));
  sides.forEach(([cx, cz, len, ry]) => {
    const n = Math.round(len / 0.22);
    for (let i = 0; i < n; i++) {
      const g = paint(rbox((len / n) * 0.94, h * R(0.97, 1.0), 0.07, 0.025, 1), color, 0.08);
      place(g, { x: -len / 2 + (i + 0.5) * (len / n), y: y0 + h / 2, z: 0.01 });
      g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry)); g.translate(cx, 0, cz);
      k.add('wood', g);
    }
  });
}
export function beam(k, x, y, z, w, h, d, rz = 0, ry = 0, color = C.woodDark) {
  k.add('wood', place(paint(rbox(w, h, d, 0.025, 1), color, 0.05), { x, y, z, rz, ry }));
}
// window on a wall facing +z (then rotated by ry around the house centre)
export function windowAt(k, x, y, z, ry = 0, size = 0.42, flowers = false) {
  const g = new THREE.Group();
  g.position.set(x, y, z); g.rotation.y = ry;
  const kk = new Kit();
  kk.add('wood', paint(rbox(size + 0.12, size + 0.12, 0.08, 0.03), C.woodDark));
  kk.add('wood', place(paint(rbox(size + 0.04, 0.05, 0.1, 0.015), C.woodDark), { z: 0.03 }));
  kk.add('wood', place(paint(rbox(0.05, size + 0.04, 0.1, 0.015), C.woodDark), { z: 0.03 }));
  kk.add('wood', place(paint(rbox(size + 0.22, 0.08, 0.16, 0.03), C.wood), { y: -size / 2 - 0.08, z: 0.05 }));
  if (flowers) {
    kk.add('wood', place(paint(rbox(size + 0.1, 0.12, 0.14, 0.03), C.woodLight), { y: -size / 2 - 0.16, z: 0.12 }));
    for (let i = 0; i < 5; i++) kk.add('plain', place(paint(new THREE.IcosahedronGeometry(0.06, 0), pick(['#e8508c', '#b45be0', '#ffd25c', '#fff'])), { x: -size / 2 + 0.05 + (i * size) / 4, y: -size / 2 - 0.07, z: 0.14 }));
    kk.add('moss', place(paint(new THREE.IcosahedronGeometry(0.1, 0), C.moss), { y: -size / 2 - 0.1, z: 0.14, sx: size * 5, sy: 0.6 }));
  }
  const glass = new THREE.Mesh(new THREE.BoxGeometry(size, size, 0.05), glassMat);
  glass.position.z = 0.01;
  kk.mesh(glass);
  kk.build(g);
  return g;
}
export function doorAt(k, z, w = 0.5, h = 0.85, y0 = 0, arched = false) {
  const n = 4;
  for (let i = 0; i < n; i++) k.add('wood', place(paint(rbox(w / n * 0.94, h, 0.07, 0.02, 1), C.wood, 0.08), { x: -w / 2 + (i + 0.5) * (w / n), y: y0 + h / 2, z }));
  k.add('wood', place(paint(rbox(w + 0.14, 0.09, 0.1, 0.02), C.woodDark), { y: y0 + h + 0.04, z }));
  k.add('wood', place(paint(rbox(0.08, h + 0.05, 0.1, 0.02), C.woodDark), { x: -w / 2 - 0.05, y: y0 + h / 2, z }));
  k.add('wood', place(paint(rbox(0.08, h + 0.05, 0.1, 0.02), C.woodDark), { x: w / 2 + 0.05, y: y0 + h / 2, z }));
  for (const hy of [0.25, 0.65]) k.add('metal', place(paint(rbox(w * 0.6, 0.04, 0.02, 0.01), C.metal), { x: -w * 0.15, y: y0 + h * hy, z: z + 0.045 }));
  if (arched) k.add('wood', place(paint(new THREE.CylinderGeometry(w / 2, w / 2, 0.07, 12, 1, false, 0, Math.PI), C.wood), { y: y0 + h, z, rx: Math.PI / 2, rz: Math.PI / 2 }));
}
export function chimney(k, x, z, y0, h) {
  const rows = Math.round(h / 0.22);
  for (let i = 0; i < rows; i++) k.add('stone', place(paint(rbox(0.42, 0.21, 0.42, 0.05), pick([C.stone, C.stoneLight, C.stoneDark]), 0.05), { x: x + R(-0.02, 0.02), y: y0 + 0.11 + i * 0.22, z: z + R(-0.02, 0.02), ry: R(-0.08, 0.08) }));
  k.add('stone', place(paint(rbox(0.5, 0.1, 0.5, 0.03), C.stoneDark), { x, y: y0 + rows * 0.22 + 0.05, z }));
}

// ── props ────────────────────────────────────────────────────
export function barrel(k, x, z, s = 1) {
  const pts = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector2((0.22 + Math.sin(t * Math.PI) * 0.05) * s, t * 0.6 * s)); }
  k.add('wood', place(paint(new THREE.LatheGeometry(pts, 12), C.wood, 0.06), { x, z }));
  k.add('wood', place(paint(new THREE.CylinderGeometry(0.22 * s, 0.22 * s, 0.02, 12), C.woodDark), { x, y: 0.6 * s, z }));
  for (const y of [0.12, 0.48]) k.add('metal', place(paint(new THREE.TorusGeometry(0.255 * s, 0.018 * s, 4, 14), C.metal), { x, y: y * s, z, rx: Math.PI / 2 }));
}
export function crate(k, x, z, s = 1, ry = 0) {
  k.add('wood', place(paint(rbox(0.5 * s, 0.5 * s, 0.5 * s, 0.03), C.woodLight, 0.06), { x, y: 0.25 * s, z, ry }));
  for (const sgn of [-1, 1]) {
    k.add('wood', place(paint(rbox(0.54 * s, 0.07 * s, 0.54 * s, 0.02), C.wood), { x, y: (0.25 + sgn * 0.21) * s, z, ry }));
  }
  k.add('wood', place(paint(rbox(0.52 * s, 0.06 * s, 0.52 * s, 0.02), C.wood), { x, y: 0.25 * s, z, ry, rx: Math.PI / 4 }));
}
export function hay(k, x, z, ry = 0) {
  k.add('thatch', place(paint(rbox(0.7, 0.42, 0.45, 0.1), C.thatch, 0.05), { x, y: 0.21, z, ry }));
  k.add('wood', place(paint(rbox(0.04, 0.44, 0.47, 0.01), C.woodDark), { x: x + Math.cos(ry) * 0.15, y: 0.21, z: z - Math.sin(ry) * 0.15, ry }));
}
export function logs(k, x, z, ry = 0) {
  for (let i = 0; i < 6; i++) {
    const row = i < 3 ? 0 : i < 5 ? 1 : 2, col = i < 3 ? i : i < 5 ? i - 3 + 0.5 : 1;
    const g = paint(new THREE.CylinderGeometry(0.11, 0.11, 0.8, 7), C.wood, 0.08);
    place(g, { x: (col - 1) * 0.23, y: 0.11 + row * 0.2, z: 0, rx: Math.PI / 2 });
    g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry)); g.translate(x, 0, z);
    k.add('wood', g);
  }
}
export function fence(k, x0, z0, x1, z1) {
  const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(len / 0.6)), ry = -Math.atan2(z1 - z0, x1 - x0);
  for (let i = 0; i <= n; i++) { const t = i / n; k.add('wood', place(paint(rbox(0.09, 0.55, 0.09, 0.02), C.woodDark), { x: x0 + (x1 - x0) * t, y: 0.27, z: z0 + (z1 - z0) * t, rz: R(-0.06, 0.06) })); }
  for (const y of [0.22, 0.42]) k.add('wood', place(paint(rbox(len, 0.06, 0.05, 0.02), C.wood), { x: (x0 + x1) / 2, y, z: (z0 + z1) / 2, ry }));
}
export function flowers(k, x, z, n = 4, colors = ['#e2468a', '#a24ee0', '#ffffff', '#ffd25c']) {
  const col = pick(colors);
  for (let i = 0; i < n; i++) {
    const fx = x + R(-0.3, 0.3), fz = z + R(-0.3, 0.3);
    k.add('moss', place(paint(new THREE.IcosahedronGeometry(0.1, 0), C.moss), { x: fx, y: 0.06, z: fz, sy: 0.5 }));
    k.add('plain', place(paint(new THREE.IcosahedronGeometry(0.075, 0), col, 0.04), { x: fx, y: 0.17 + R(0, 0.06), z: fz, sy: 0.6 }));
  }
}

// ── foliage geometries (shading baked in vertex colours, tint per instance) ──
export function pineGeometry() {
  const tiers = 5, parts = [];
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1), r = 1.35 * (1 - t * 0.72), h = 1.15 * (1 - t * 0.25);
    const g = new THREE.ConeGeometry(r, h, 11, 2, true);
    jitter(g, 0, (v) => {
      const a = Math.atan2(v.z, v.x);
      if (v.y < -h / 2 + 0.01) { const k = R(-0.12, 0.18); return new V3(Math.cos(a) * k * r, -R(0.05, 0.32), Math.sin(a) * k * r); }
      return new V3(R(-0.05, 0.05), R(-0.04, 0.04), R(-0.05, 0.05));
    });
    paint(g, '#ffffff', 0, 0.55);
    // darken the underside a touch per tier, lighter higher tiers
    const col = g.attributes.color; for (let j = 0; j < col.count; j++) col.setXYZ(j, col.getX(j) * (0.85 + t * 0.2), col.getY(j) * (0.85 + t * 0.2), col.getZ(j) * (0.85 + t * 0.2));
    g.translate(0, 1.15 + i * 0.6, 0);
    parts.push(g);
  }
  parts.push(paint(new THREE.ConeGeometry(0.22, 0.5, 7).translate(0, 1.15 + tiers * 0.6, 0), '#ffffff', 0));
  return mergeAll(parts);
}
export function roundTreeGeometry() {
  const parts = [];
  const blobs = [[0, 2.35, 0, 1.0], [0.7, 1.95, 0.25, 0.75], [-0.62, 2.0, -0.3, 0.72], [0.15, 1.85, -0.72, 0.68], [-0.2, 1.9, 0.72, 0.7], [0.25, 2.95, 0.1, 0.62]];
  blobs.forEach(([x, y, z, r]) => {
    const g = jitter(new THREE.IcosahedronGeometry(r, 1), r * 0.12);
    paint(g, '#ffffff', 0, 0.6);
    g.translate(x, y, z);
    parts.push(g);
  });
  return mergeAll(parts);
}
export function trunkGeometry(branches = true) {
  const parts = [paint(jitter(new THREE.CylinderGeometry(0.13, 0.24, 1.6, 7, 2), 0.025).translate(0, 0.8, 0), '#7a4a2c', 0.02, 0.3)];
  if (branches) {
    for (const a of [0.4, 2.5, 4.4]) {
      parts.push(paint(new THREE.CylinderGeometry(0.04, 0.07, 0.7, 5), '#7a4a2c', 0.02).applyMatrix4(new THREE.Matrix4().compose(new V3(Math.cos(a) * 0.22, 1.45, Math.sin(a) * 0.22), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7)), new V3(1, 1, 1))));
    }
    for (const a of [0, 2.1, 4.2]) parts.push(paint(new THREE.ConeGeometry(0.12, 0.45, 5), '#6e4227', 0.02).applyMatrix4(new THREE.Matrix4().compose(new V3(Math.cos(a) * 0.22, 0.1, Math.sin(a) * 0.22), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1)), new V3(1, 1, 1))));
  }
  return mergeAll(parts);
}
export function bushGeometry() {
  const parts = [];
  for (const [x, z, r] of [[0, 0, 0.5], [0.35, 0.15, 0.36], [-0.32, -0.1, 0.38], [0.05, -0.32, 0.33]]) {
    const g = jitter(new THREE.IcosahedronGeometry(r, 1), r * 0.12);
    paint(g, '#ffffff', 0, 0.6); g.translate(x, r * 0.75, z); parts.push(g);
  }
  return mergeAll(parts);
}
export function rockGeometry() {
  const g = jitter(new THREE.DodecahedronGeometry(0.6, 1), 0.08);
  g.scale(1, 0.62, 1).translate(0, 0.18, 0);
  const n = g.attributes.normal, pos = g.attributes.position, col = new Float32Array(pos.count * 3);
  const stone = new THREE.Color(C.stone), mossC = new THREE.Color(C.moss);
  for (let i = 0; i < pos.count; i += 3) {
    const up = (n.getY(i) + n.getY(i + 1) + n.getY(i + 2)) / 3;
    const c = up > 0.72 && rand() < 0.75 ? mossC : stone.clone().offsetHSL(0, 0, R(-0.05, 0.05));
    for (let j = 0; j < 3; j++) { col[(i + j) * 3] = c.r; col[(i + j) * 3 + 1] = c.g; col[(i + j) * 3 + 2] = c.b; }
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return normalize(g);
}
export function pathStoneGeometry() {
  const g = jitter(new THREE.CylinderGeometry(0.2, 0.22, 0.06, 7), 0, (v) => { const a = Math.atan2(v.z, v.x); const k = R(-0.06, 0.06); return new V3(Math.cos(a) * k, 0, Math.sin(a) * k); });
  return normalize(paint(g, '#ffffff', 0));
}
export function grassTuftGeometry() {
  const parts = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const g = new THREE.ConeGeometry(0.03, R(0.16, 0.26), 3);
    place(g, { x: Math.cos(a) * 0.05, y: 0.1, z: Math.sin(a) * 0.05, rx: Math.sin(a) * 0.35, rz: -Math.cos(a) * 0.35 });
    parts.push(paint(g, '#ffffff', 0, 0.5));
  }
  return mergeAll(parts);
}

// ── stylized male villager (faces +Z) ────────────────────────
// Returns the root group plus the parts the walk cycle animates.
export function buildHero() {
  const SKIN = '#f0c19a', HAIR = '#7a3f22', SHIRT = '#dc9c34', VEST = '#36675a', PANTS = '#6e4b33',
    BOOT = '#5a3820', SCARF = '#d4602c', LEATHER = '#8a5a34', DARK = '#2a1d16', GOLD = '#c9a24a';
  const P = (g, hex, j = 0.02) => paint(g, hex, j);
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const k = new Kit();

  // torso: shirt, open vest, buttons
  k.add('plain', place(P(new THREE.CapsuleGeometry(0.17, 0.22, 6, 16), SHIRT), { y: 0.9, sx: 1.1, sz: 0.84 }));
  k.add('plain', place(P(new THREE.CapsuleGeometry(0.175, 0.2, 6, 16), VEST), { y: 0.89, sx: 1.14, sz: 0.88 }));
  k.add('plain', place(P(rbox(0.1, 0.34, 0.05, 0.02), SHIRT), { y: 0.92, z: 0.15 }));
  for (let i = 0; i < 3; i++) k.add('plain', place(P(new THREE.SphereGeometry(0.012, 6, 4), '#7a5320'), { y: 1.0 - i * 0.08, z: 0.177 }));
  // belt, buckle, pouch, satchel strap
  k.add('wood', place(P(new THREE.TorusGeometry(0.17, 0.03, 6, 20), LEATHER), { y: 0.7, rx: Math.PI / 2, sx: 1.12, sy: 0.86 }));
  k.add('metal', place(P(rbox(0.07, 0.06, 0.03, 0.01), GOLD), { y: 0.7, z: 0.16 }));
  k.add('wood', place(P(rbox(0.12, 0.13, 0.08, 0.025), LEATHER), { x: 0.2, y: 0.64, z: 0.03, ry: -0.3 }));
  k.add('wood', place(P(rbox(0.04, 0.52, 0.025, 0.01), LEATHER), { x: 0.0, y: 0.92, z: 0.17, rz: 0.72 }));
  k.add('wood', place(P(rbox(0.04, 0.52, 0.025, 0.01), LEATHER), { x: 0.0, y: 0.92, z: -0.16, rz: -0.72 }));
  // neck + scarf
  k.add('plain', place(P(new THREE.CylinderGeometry(0.06, 0.065, 0.12, 10), SKIN), { y: 1.13 }));
  k.add('plain', place(P(new THREE.TorusGeometry(0.1, 0.05, 8, 18), SCARF), { y: 1.12, rx: Math.PI / 2 }));
  k.add('plain', place(P(rbox(0.07, 0.17, 0.04, 0.02), SCARF), { x: 0.07, y: 1.02, z: 0.14, rz: 0.22, rx: -0.15 }));
  // head + face
  k.add('plain', place(P(new THREE.SphereGeometry(0.2, 20, 16), SKIN, 0), { y: 1.35, sy: 1.04, sz: 0.96 }));
  for (const sx of [-1, 1]) {
    k.add('plain', place(P(new THREE.SphereGeometry(0.045, 10, 8), SKIN, 0), { x: sx * 0.193, y: 1.34, sx: 0.55 }));
    k.add('plain', place(P(new THREE.SphereGeometry(0.031, 10, 8), DARK, 0), { x: sx * 0.076, y: 1.36, z: 0.17, sy: 1.4 }));
    k.add('plain', place(P(new THREE.SphereGeometry(0.008, 6, 4), '#ffffff', 0), { x: sx * 0.076 + 0.01, y: 1.375, z: 0.198 }));
    k.add('plain', place(P(rbox(0.075, 0.02, 0.025, 0.008), HAIR), { x: sx * 0.078, y: 1.43, z: 0.168, rz: sx * -0.16 }));
    k.add('plain', place(P(rbox(0.035, 0.09, 0.05, 0.012), HAIR), { x: sx * 0.185, y: 1.31, z: 0.04 }));
  }
  k.add('plain', place(P(new THREE.SphereGeometry(0.034, 10, 8), '#e9ae86', 0), { y: 1.325, z: 0.198, sy: 0.9 }));
  k.add('plain', place(P(rbox(0.07, 0.014, 0.012, 0.006), '#9a4a3a'), { y: 1.265, z: 0.19, rz: 0.06 }));
  // hair: cap tilted back so the forehead shows, plus swept tufts and a fringe
  k.add('plain', place(P(new THREE.SphereGeometry(0.218, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), HAIR, 0.01), { y: 1.37, z: -0.015, rx: -0.62 }));
  const tufts = [[-0.08, 1.53, 0.06, 0.08], [0.03, 1.565, 0.08, 0.085], [0.11, 1.52, 0.05, 0.07], [-0.13, 1.47, -0.06, 0.07], [0.06, 1.5, -0.13, 0.075], [-0.03, 1.52, -0.08, 0.08]];
  tufts.forEach(([x, y, z, r]) => k.add('plain', place(P(jitter(new THREE.IcosahedronGeometry(r, 1), r * 0.15), HAIR, 0.03), { x, y, z })));
  k.add('plain', place(P(new THREE.ConeGeometry(0.07, 0.16, 8), HAIR, 0.02), { x: 0.06, y: 1.535, z: 0.12, rx: 0.9, rz: -0.45 }));
  k.add('plain', place(P(new THREE.ConeGeometry(0.06, 0.14, 8), HAIR, 0.02), { x: -0.07, y: 1.54, z: 0.11, rx: 0.95, rz: 0.5 }));
  k.build(body);

  // legs (pivot at the hip): baggy trousers, rolled cuff, boots
  const leg = (x) => {
    const g = new THREE.Group(); g.position.set(x, 0.66, 0);
    const lk = new Kit();
    lk.add('plain', place(P(new THREE.CylinderGeometry(0.088, 0.08, 0.44, 12), PANTS), { y: -0.22 }));
    lk.add('plain', place(P(new THREE.TorusGeometry(0.075, 0.025, 6, 14), '#8a6447'), { y: -0.43, rx: Math.PI / 2 }));
    lk.add('wood', place(P(rbox(0.13, 0.15, 0.22, 0.045), BOOT), { y: -0.585, z: 0.03 }));
    lk.add('plain', place(P(rbox(0.14, 0.035, 0.235, 0.012), DARK), { y: -0.643, z: 0.03 }));
    lk.build(g); root.add(g); return g;
  };
  // arms (pivot at the shoulder): rolled sleeves, bare forearms
  const arm = (side) => {
    const g = new THREE.Group(); g.position.set(side * 0.235, 1.0, 0); g.rotation.z = side * 0.12;
    const ak = new Kit();
    ak.add('plain', place(P(new THREE.SphereGeometry(0.07, 12, 10), SHIRT), {}));
    ak.add('plain', place(P(new THREE.CylinderGeometry(0.066, 0.06, 0.22, 12), SHIRT), { y: -0.11 }));
    ak.add('plain', place(P(new THREE.TorusGeometry(0.06, 0.022, 6, 14), '#c58a2c'), { y: -0.22, rx: Math.PI / 2 }));
    ak.add('plain', place(P(new THREE.CylinderGeometry(0.048, 0.043, 0.2, 10), SKIN, 0), { y: -0.32 }));
    ak.add('plain', place(P(new THREE.SphereGeometry(0.056, 12, 10), SKIN, 0), { y: -0.45, sz: 0.85 }));
    ak.build(g); body.add(g); return g;
  };
  const legL = leg(-0.09), legR = leg(0.09), armL = arm(-1), armR = arm(1);
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { root, body, legL, legR, armL, armR };
}

// ── low-poly airship (nose points +Z) ────────────────────────
MATS.facet = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.75, vertexColors: true, flatShading: true });
export function buildAirship() {
  const RED = '#d8452a', STRAP = '#6e3a1f', FIN = '#ece3d2', WOOD = '#7a4a2c', WOOD2 = '#5a341e', TRIM = '#cdb68a';
  const root = new THREE.Group();
  const k = new Kit();
  // envelope: a stretched, faceted sphere
  k.add('facet', place(paint(new THREE.SphereGeometry(1, 16, 10), RED, 0.01), { sx: 1.5, sy: 1.45, sz: 3.6 }));
  k.add('facet', place(paint(new THREE.ConeGeometry(0.28, 0.35, 10), STRAP), { z: 3.62, rx: Math.PI / 2 }));
  // straps around the girth and along the top
  for (const z of [-0.6, 0.55]) {
    const r = Math.sqrt(1 - (z / 3.6) ** 2);
    k.add('plain', place(paint(new THREE.TorusGeometry(1, 0.045, 6, 28), STRAP), { z, sx: 1.5 * r + 0.02, sy: 1.45 * r + 0.02 }));
  }
  // tail fins (cross) and propeller housing
  k.add('plain', place(paint(rbox(0.05, 1.5, 1.2, 0.02), FIN), { y: 1.05, z: -3.0 }));
  k.add('plain', place(paint(rbox(0.05, 1.3, 1.1, 0.02), FIN), { y: -0.95, z: -3.0 }));
  k.add('plain', place(paint(rbox(1.5, 0.05, 1.2, 0.02), FIN), { x: 1.05, z: -3.0 }));
  k.add('plain', place(paint(rbox(1.5, 0.05, 1.2, 0.02), FIN), { x: -1.05, z: -3.0 }));
  k.add('plain', place(paint(new THREE.CylinderGeometry(0.06, 0.1, 0.5, 8), STRAP), { z: -3.75, rx: Math.PI / 2 }));
  // gondola with a trim band, rail and cables
  k.add('wood', place(paint(rbox(1.0, 0.5, 2.1, 0.06), WOOD), { y: -2.05, z: 0.15 }));
  k.add('wood', place(paint(rbox(1.08, 0.08, 2.18, 0.03), WOOD2), { y: -1.8, z: 0.15 }));
  k.add('wood', place(paint(rbox(1.08, 0.08, 2.18, 0.03), WOOD2), { y: -2.3, z: 0.15 }));
  for (const x of [-0.505, 0.505]) k.add('plain', place(paint(rbox(0.02, 0.16, 1.7, 0.01), TRIM), { x, y: -2.04, z: 0.15 }));
  for (const [x, z] of [[-0.45, -0.75], [0.45, -0.75], [-0.45, 1.05], [0.45, 1.05]])
    k.add('plain', place(paint(new THREE.CylinderGeometry(0.012, 0.012, 0.75, 4), '#3a2a20'), { x: x * 0.85, y: -1.42, z, rz: x * 0.25 }));
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.14), lampMat);
  lamp.position.set(0, -2.42, 1.1);
  k.mesh(lamp);
  // gondola windows (glow at night via the shared window glass)
  for (const x of [-0.515, 0.515]) for (let i = 0; i < 4; i++) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.17, 0.26), glassMat);
    w.position.set(x, -2.0, -0.5 + i * 0.42);
    k.mesh(w);
  }
  // navigation lights: red (left/port), green (right/starboard), white strobe (tail)
  const nav = (hex, x, y, z) => {
    const m = new THREE.MeshStandardMaterial({ color: hex, emissive: new THREE.Color(hex), emissiveIntensity: 0.2 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), m);
    b.position.set(x, y, z); k.mesh(b); return m;
  };
  const navLights = { red: nav('#ff3b30', -1.8, 0, -3.0), green: nav('#34ff6a', 1.8, 0, -3.0), white: nav('#ffffff', 0, 1.85, -3.0), nose: nav('#ffd27a', 0, -0.2, 3.85) };
  k.build(root);
  // propeller (spins around Z)
  const prop = new THREE.Group();
  prop.position.z = -4.02;
  const pk = new Kit();
  pk.add('plain', place(paint(new THREE.SphereGeometry(0.09, 8, 6), STRAP), {}));
  for (let i = 0; i < 3; i++) pk.add('wood', place(paint(rbox(0.1, 0.95, 0.03, 0.015), WOOD2), { y: 0.47, rz: 0 }).applyMatrix4(new THREE.Matrix4().makeRotationZ((i * Math.PI * 2) / 3)));
  pk.build(prop);
  root.add(prop);
  root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { root, prop, navLights };
}

// ── puffy low-poly cloud: a cluster of soft blobs with a flat base ──
export const cloudMat = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 1, flatShading: true, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.12 });
export function cloudGeometry() {
  const parts = [];
  const n = 4 + Math.floor(rand() * 4);
  for (let i = 0; i < n; i++) {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const r = R(1.3, 2.2) * (1 - Math.abs(t - 0.5) * 0.9);
    const g = jitter(new THREE.IcosahedronGeometry(r, 2), r * 0.06);
    g.translate((t - 0.5) * n * 1.5 + R(-0.4, 0.4), r * 0.35 + R(0, 0.5), R(-0.9, 0.9));
    parts.push(g);
  }
  // a couple of top puffs
  for (let i = 0; i < 2; i++) parts.push(jitter(new THREE.IcosahedronGeometry(R(1.2, 1.7), 2), 0.08).translate(R(-1.5, 1.5), R(1.6, 2.2), R(-0.5, 0.5)));
  const g = mergeAll(parts.map((p) => paint(p, '#ffffff', 0)));
  // flatten the underside and shade it lavender, brighter on top
  const pos = g.attributes.position, col = g.attributes.color;
  g.computeBoundingBox();
  const { min, max } = g.boundingBox;
  const top = new THREE.Color('#ffffff'), bottom = new THREE.Color('#d6cfe4'), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) < 0.15) pos.setY(i, 0.15 + (pos.getY(i) - 0.15) * 0.15);
    const k = Math.min(1, Math.max(0, (pos.getY(i) - min.y) / (max.y - min.y)));
    c.copy(bottom).lerp(top, Math.pow(k, 0.7));
    col.setXYZ(i, c.r, c.g, c.b);
  }
  g.computeVertexNormals();
  return g;
}
