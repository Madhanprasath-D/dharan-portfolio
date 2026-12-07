// Stylized village scene: layout, camera, walker, labels, day/night.
import * as THREE from 'three';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  R, rand, pick, C, MATS, textures, glassMat, lampMat, fireMat, Kit, rbox, place, paint, jitter,
  gableRoof, pyramidRoof, thatchRoof, moss, stoneRing, stoneWalls, plankWalls, beam, windowAt, doorAt, chimney,
  barrel, crate, hay, logs, fence, flowers, buildHero, buildAirship, cloudGeometry, cloudMat,
  pineGeometry, roundTreeGeometry, trunkGeometry, bushGeometry, rockGeometry, pathStoneGeometry, grassTuftGeometry,
} from './assets.js?v=7';

const M0 = new THREE.MeshStandardMaterial({ color: '#2f2a26', roughness: 0.8 });
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const DAY = {
  bg: '#9ccb4a', ground: '#93c63e', clearing: '#a3d046', water: '#5cc6f2',
  hemiSky: '#fff6e0', hemiGround: '#6a8f2a', hemiI: 1.25,
  sun: '#fff0d2', sunI: 2.9, glow: 0, lamp: 0, fire: 0, exposure: 1.0,
};
const NIGHT = {
  bg: '#0f1b26', ground: '#2b4a36', clearing: '#335640', water: '#24577f',
  hemiSky: '#5b7cb8', hemiGround: '#0d151c', hemiI: 0.6,
  sun: '#9fb8ff', sunI: 0.55, glow: 2.6, lamp: 10, fire: 1, exposure: 1.1,
};

// ── house builders: door faces +Z, return label height ────────
const BUILDERS = {
  house(g, k) { // stone ground floor, half-timbered upper
    stoneWalls(k, 2.1, 1.8, 4, 0.24, 0);
    k.add('plaster', place(paint(rbox(2.1, 1.0, 1.8, 0.03), C.plaster, 0.02), { y: 1.46 }));
    for (const x of [-1.04, 1.04]) for (const z of [-0.9, 0.9]) beam(k, x, 1.46, z, 0.13, 1.04, 0.13);
    beam(k, 0, 0.99, 0.92, 2.24, 0.13, 0.12); beam(k, 0, 0.99, -0.92, 2.24, 0.13, 0.12);
    beam(k, 1.06, 0.99, 0, 0.12, 0.13, 1.96); beam(k, -1.06, 0.99, 0, 0.12, 0.13, 1.96);
    beam(k, 0, 1.93, 0.92, 2.24, 0.1, 0.1); beam(k, 0, 1.46, 0.93, 0.1, 0.95, 0.08);
    beam(k, -0.55, 1.46, 0.93, 0.07, 1.1, 0.06, 0.75); beam(k, 0.55, 1.46, 0.93, 0.07, 1.1, 0.06, -0.75);
    gableRoof(k, 2.65, 1.2, 2.25, 1.96, C.shingle);
    chimney(k, 0.68, -0.45, 1.9, 1.55);
    doorAt(k, 1.03, 0.5, 0.8, 0);
    g.add(windowAt(k, -0.5, 1.48, 0.93, 0, 0.32, true), windowAt(k, 1.07, 1.48, 0, Math.PI / 2, 0.36), windowAt(k, -1.07, 1.48, 0, -Math.PI / 2, 0.36));
    for (let i = 0; i < 5; i++) { const t = R(0.1, 0.6), s = rand() < 0.5 ? 1 : -1; moss(k, s * 1.32 * (1 - t), 1.96 + 1.2 * t + 0.1, R(-0.9, 0.9), 1.1, 0.3); }
    barrel(k, 1.35, 0.75); crate(k, -1.4, 0.75, 0.85, 0.3); logs(k, -1.55, -0.45, 1.4); flowers(k, 0.6, 1.35, 4);
    return 3.6;
  },
  cottage(g, k) { // round, thatched
    stoneRing(k, 1.06, 2, 0.22, 0);
    k.add('plaster', place(paint(new THREE.CylinderGeometry(1.0, 1.02, 1.0, 18), C.plaster, 0.02), { y: 0.94 }));
    for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.6; beam(k, Math.cos(a) * 1.02, 0.94, Math.sin(a) * 1.02, 0.1, 1.0, 0.1, 0, -a); }
    thatchRoof(k, 1.7, 1.35, 1.32);
    chimney(k, 0.55, -0.45, 1.45, 1.5);
    k.add('stone', place(paint(rbox(0.8, 0.2, 0.4, 0.06), C.stoneLight), { y: 0.1, z: 1.18 }));
    doorAt(k, 1.06, 0.5, 0.72, 0.2, true);
    g.add(windowAt(k, 0.74, 1.0, 0.74, Math.PI / 4, 0.3, true), windowAt(k, -0.74, 1.0, 0.74, -Math.PI / 4, 0.3));
    flowers(k, 1.0, 1.3, 4); flowers(k, -1.25, 0.8, 3); barrel(k, -1.0, 1.05, 0.85); crate(k, 1.35, -0.4, 0.8, 0.5);
    return 3.4;
  },
  tower(g, k) {
    stoneWalls(k, 1.6, 1.6, 5, 0.24, 0);
    plankWalls(k, 1.62, 1.62, 1.1, 1.2, C.wood);
    for (const x of [-0.83, 0.83]) for (const z of [-0.83, 0.83]) beam(k, x, 1.75, z, 0.14, 1.12, 0.14);
    k.add('wood', place(paint(rbox(2.15, 0.12, 2.15, 0.03), C.woodDark), { y: 2.36 }));
    for (const x of [-1.0, 1.0]) for (const z of [-1.0, 1.0]) beam(k, x, 2.62, z, 0.08, 0.45, 0.08);
    for (const [x, z, ry] of [[0, 1.0, 0], [0, -1.0, 0], [1.0, 0, Math.PI / 2], [-1.0, 0, Math.PI / 2]]) beam(k, x, 2.8, z, 2.05, 0.07, 0.07, 0, ry, C.wood);
    k.add('plaster', place(paint(rbox(1.4, 1.0, 1.4, 0.03), C.plaster, 0.02), { y: 2.92 }));
    for (const x of [-0.72, 0.72]) for (const z of [-0.72, 0.72]) beam(k, x, 2.92, z, 0.12, 1.0, 0.12);
    pyramidRoof(k, 2.0, 1.5, 3.42, C.shingle);
    doorAt(k, 0.94, 0.5, 0.85, 0);
    g.add(windowAt(k, 0, 1.78, 0.86, 0, 0.36), windowAt(k, 0, 2.95, 0.73, 0, 0.32, true), windowAt(k, 0.86, 1.78, 0, Math.PI / 2, 0.36), windowAt(k, -0.73, 2.95, 0, -Math.PI / 2, 0.32));
    crate(k, 1.15, 0.85, 0.75, 0.4); crate(k, 1.2, 0.85, 0.5, 0.9); barrel(k, -1.15, 0.85); flowers(k, -0.6, 1.3, 3);
    return 5.3;
  },
  windmill(g, k, site) {
    stoneRing(k, 1.18, 2, 0.22, 0);
    k.add('plaster', place(paint(new THREE.CylinderGeometry(0.78, 1.08, 2.7, 16), C.plaster, 0.02), { y: 1.79 }));
    k.add('wood', place(paint(new THREE.CylinderGeometry(0.99, 1.02, 0.12, 16), C.woodDark), { y: 1.25 }));
    k.add('wood', place(paint(new THREE.CylinderGeometry(0.84, 0.87, 0.12, 16), C.woodDark), { y: 2.6 }));
    for (let i = 0; i < 3; i++) {
      const cg = jitter(new THREE.ConeGeometry(1.08 - i * 0.28, 0.75, 16, 1, true), 0, (v) => new THREE.Vector3(0, v.y < 0 ? -R(0, 0.06) : 0, 0));
      k.add('wood', place(paint(cg, C.shingle, 0.04, 0.3), { y: 3.45 + i * 0.32 }));
    }
    k.add('stone', place(paint(rbox(0.8, 0.2, 0.4, 0.06), C.stoneLight), { y: 0.1, z: 1.3 }));
    doorAt(k, 1.08, 0.5, 0.8, 0.44, true);
    g.add(windowAt(k, 0, 2.15, 0.92, 0, 0.3, true));
    const blades = new THREE.Group();
    blades.position.set(0, 3.25, 1.02);
    const bk = new Kit();
    bk.add('wood', place(paint(new THREE.CylinderGeometry(0.16, 0.16, 0.35, 10), C.woodDark), { rx: Math.PI / 2 }));
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2, m = new THREE.Matrix4().makeRotationZ(a);
      const add = (key, geo) => { geo.applyMatrix4(m); bk.add(key, geo); };
      add('wood', place(paint(rbox(0.1, 2.4, 0.06, 0.02), C.woodDark), { y: 1.25, z: 0.14 }));
      add('plain', place(paint(new THREE.BoxGeometry(0.5, 1.75, 0.02), C.cloth, 0.03), { x: 0.3, y: 1.4, z: 0.13 }));
      for (let j = 0; j < 5; j++) add('wood', place(paint(rbox(0.6, 0.04, 0.04, 0.01), C.wood), { x: 0.3, y: 0.6 + j * 0.4, z: 0.16 }));
      add('wood', place(paint(rbox(0.04, 1.75, 0.04, 0.01), C.wood), { x: 0.58, y: 1.4, z: 0.16 }));
    }
    bk.build(blades);
    g.add(blades);
    site.blades = blades;
    barrel(k, 1.35, 0.6); hay(k, -1.35, 0.75, 0.5); hay(k, -1.4, 0.2, 1.2); flowers(k, 0.9, 1.3, 3);
    return 4.9;
  },
  dome(g, k) { // mossy hill house
    const dome = jitter(new THREE.SphereGeometry(1.5, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0.05);
    k.add('moss', place(paint(dome, '#7fae3a', 0.03, 0.5), { sy: 0.88 }));
    for (let i = 0; i < 14; i++) {
      const th = rand() * Math.PI * 2, ph = R(0.15, 1.2);
      moss(k, Math.cos(th) * Math.cos(ph) * 1.45, Math.sin(ph) * 1.3, Math.sin(th) * Math.cos(ph) * 1.45, 1.2, 0.5);
    }
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI;
      k.add('stone', place(paint(rbox(0.2, 0.22, 0.26, 0.05), pick([C.stone, C.stoneLight]), 0.05), { x: Math.cos(a) * 0.42, y: 0.5 + Math.sin(a) * 0.42, z: 1.36, rz: a }));
    }
    for (const x of [-0.42, 0.42]) k.add('stone', place(paint(rbox(0.22, 0.5, 0.26, 0.05), C.stone), { x, y: 0.25, z: 1.36 }));
    doorAt(k, 1.36, 0.6, 0.5, 0, true);
    const rw = new THREE.Group(); rw.position.set(0.9, 0.8, 0.95); rw.lookAt(1.8, 1.0, 1.9);
    const rk = new Kit();
    rk.add('wood', paint(new THREE.TorusGeometry(0.22, 0.05, 6, 14), C.woodDark));
    rk.mesh(new THREE.Mesh(new THREE.CircleGeometry(0.21, 14), glassMat));
    rk.build(rw); g.add(rw);
    chimney(k, -0.55, -0.4, 0.9, 0.9);
    for (const [x, z, s] of [[1.7, 0.6, 1], [1.85, -0.1, 0.7], [-1.65, 0.8, 0.85], [-1.4, 1.3, 0.6]]) {
      k.add('plain', place(paint(new THREE.CylinderGeometry(0.06 * s, 0.08 * s, 0.35 * s, 7), C.cloth), { x, y: 0.17 * s, z }));
      k.add('plain', place(paint(new THREE.SphereGeometry(0.22 * s, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), '#d6503c', 0.04), { x, y: 0.32 * s, z }));
      for (let d = 0; d < 3; d++) k.add('plain', place(paint(new THREE.IcosahedronGeometry(0.03 * s, 0), '#fff'), { x: x + R(-0.1, 0.1) * s, y: 0.47 * s, z: z + R(-0.1, 0.1) * s }));
    }
    flowers(k, 0.9, 1.6, 4); flowers(k, -0.9, 1.5, 3); fence(k, -1.9, -0.6, -1.9, 1.0);
    return 2.1;
  },
  barn(g, k) {
    stoneWalls(k, 2.9, 2.1, 2, 0.22, 0);
    plankWalls(k, 2.8, 2.0, 1.1, 0.44, C.wood);
    for (const x of [-1.42, 1.42]) for (const z of [-1.02, 1.02]) beam(k, x, 0.99, z, 0.14, 1.12, 0.14);
    gableRoof(k, 3.35, 1.3, 2.55, 1.54, C.shingleRed, C.woodLight);
    doorAt(k, 1.09, 1.0, 1.05, 0.02);
    beam(k, 0, 0.55, 1.15, 0.07, 1.3, 0.05, 0.78); beam(k, 0, 0.55, 1.15, 0.07, 1.3, 0.05, -0.78);
    g.add(windowAt(k, 0, 2.0, 1.12, 0, 0.32));
    hay(k, 1.95, 0.7, 0.3); hay(k, 1.9, 0.7, 0.3); hay(k, 2.0, 1.25, 1.4); logs(k, -2.0, 0.2, Math.PI / 2); fence(k, -2.3, -1.3, -2.3, 1.3); barrel(k, 1.9, -0.6);
    return 3.3;
  },
  hut(g, k) { // on stilts
    for (const x of [-0.75, 0.75]) for (const z of [-0.75, 0.75]) k.add('wood', place(paint(jitter(new THREE.CylinderGeometry(0.09, 0.11, 1.1, 7), 0.01), C.woodDark), { x, y: 0.55, z }));
    for (let i = 0; i < 8; i++) k.add('wood', place(paint(rbox(1.85, 0.08, 0.22, 0.02, 1), C.wood, 0.08), { y: 1.1, z: -0.8 + i * 0.228 }));
    plankWalls(k, 1.4, 1.3, 1.0, 1.14, C.woodLight);
    for (const x of [-0.7, 0.7]) for (const z of [-0.65, 0.65]) beam(k, x, 1.64, z, 0.11, 1.0, 0.11);
    gableRoof(k, 1.95, 1.0, 1.8, 2.14, C.shingleSlate, C.woodLight);
    doorAt(k, 0.69, 0.42, 0.72, 1.14);
    g.add(windowAt(k, 0.72, 1.66, 0, Math.PI / 2, 0.3, true), windowAt(k, -0.72, 1.66, 0, -Math.PI / 2, 0.3));
    for (const x of [-0.24, 0.24]) k.add('wood', place(paint(rbox(0.06, 1.35, 0.06, 0.02), C.woodDark), { x, y: 0.62, z: 1.2, rx: 0.32 }));
    for (let i = 0; i < 4; i++) k.add('wood', place(paint(rbox(0.5, 0.05, 0.07, 0.02), C.wood), { y: 0.2 + i * 0.27, z: 1.4 - i * 0.085 }));
    crate(k, 1.15, 0.6, 0.7, 0.4); barrel(k, -1.1, 0.8, 0.85); flowers(k, 0.8, 1.4, 3); logs(k, -1.2, -0.6, 0.3);
    return 3.4;
  },
  garage(g, k) { // car workshop: stone garage, half-open roll-up door, sign, tyres, drums, parked rover
    const W = 3.1, D = 2.5, H = 1.75;
    k.add('stone', place(paint(rbox(W + 0.5, 0.1, D + 0.9, 0.03), '#b9b4aa', 0.02), { y: 0.05, z: 0.2 }));     // concrete apron
    stoneWalls(k, W, D, 7, 0.25, 0.05);                                                                       // stone walls
    // big door opening: dark interior, frame, roll-up metal door half open
    k.add('plain', place(paint(rbox(1.9, 1.35, 0.1, 0.01), '#1e1a17', 0), { y: 0.73, z: D / 2 + 0.08 }));
    for (const x of [-1.02, 1.02]) beam(k, x, 0.78, D / 2 + 0.14, 0.16, 1.5, 0.14);
    beam(k, 0, 1.52, D / 2 + 0.14, 2.2, 0.16, 0.16);
    for (let i = 0; i < 6; i++) k.add('metal', place(paint(rbox(1.86, 0.1, 0.05, 0.015), i % 2 ? '#8c969c' : '#9fa9ae', 0.02), { y: 1.38 - i * 0.105, z: D / 2 + 0.13 }));
    // glimpse of a vehicle inside: two wheels and a headlight
    for (const x of [-0.55, 0.55]) k.add('plain', place(paint(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 12), '#141414'), { x, y: 0.25, z: D / 2 - 0.05, rz: Math.PI / 2 }));
    // roof: low-pitch corrugated metal
    gableRoof(k, W + 0.6, 0.55, D + 0.6, H + 0.05, '#5f7f86', null);
    k.add('plain', place(paint(rbox(W - 0.2, 0.3, D - 0.2, 0.02), '#4d4a46', 0.01), { y: H }));
    // sign board above the door
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const x2 = c.getContext('2d');
    x2.fillStyle = '#2f2a26'; x2.fillRect(0, 0, 512, 128);
    x2.strokeStyle = '#e8b04a'; x2.lineWidth = 8; x2.strokeRect(10, 10, 492, 108);
    x2.fillStyle = '#f1d9a3'; x2.font = 'bold 66px Georgia, serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle';
    x2.fillText('WORKSHOP', 256, 68);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const sign = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.42, 0.06), [M0, M0, M0, M0, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }), M0]);
    sign.position.set(0, H + 0.12, D / 2 + 0.24);
    k.mesh(sign);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.16), lampMat); lamp.position.set(0, 1.68, D / 2 + 0.3); k.mesh(lamp);
    // side windows, vent pipe
    g.add(windowAt(k, W / 2 + 0.13, 1.0, 0, Math.PI / 2, 0.42), windowAt(k, -W / 2 - 0.13, 1.0, 0, -Math.PI / 2, 0.42));
    k.add('metal', place(paint(new THREE.CylinderGeometry(0.08, 0.08, 0.9, 10), '#6f777c'), { x: -0.9, y: H + 0.6, z: -0.5 }));
    k.add('metal', place(paint(new THREE.ConeGeometry(0.16, 0.14, 10), '#5a6166'), { x: -0.9, y: H + 1.1, z: -0.5 }));
    // stacked tyres
    for (const [x, z, n] of [[-2.05, 1.35, 3], [-2.1, 0.75, 2]]) for (let i = 0; i < n; i++)
      k.add('plain', place(paint(new THREE.TorusGeometry(0.22, 0.09, 8, 16), '#1d1d1f', 0.02), { x, y: 0.1 + i * 0.17, z, rx: Math.PI / 2 }));
    // red oil drums
    for (const [x, z] of [[2.0, -0.6], [2.25, -0.15]]) {
      k.add('metal', place(paint(new THREE.CylinderGeometry(0.22, 0.22, 0.62, 14), '#b8402e', 0.04), { x, y: 0.31, z }));
      for (const y of [0.15, 0.46]) k.add('metal', place(paint(new THREE.TorusGeometry(0.222, 0.015, 4, 16), '#7d2a1f'), { x, y, z, rx: Math.PI / 2 }));
    }
    // workbench with a toolbox
    k.add('wood', place(paint(rbox(0.9, 0.08, 0.45, 0.02), C.wood), { x: -2.0, y: 0.62, z: -0.5, ry: Math.PI / 2 }));
    for (const [dx, dz] of [[-0.18, -0.38], [0.18, -0.38], [-0.18, 0.38], [0.18, 0.38]]) k.add('wood', place(paint(rbox(0.06, 0.6, 0.06, 0.01), C.woodDark), { x: -2.0 + dx, y: 0.3, z: -0.5 + dz }));
    k.add('metal', place(paint(rbox(0.22, 0.14, 0.4, 0.02), '#c23b2e'), { x: -2.0, y: 0.73, z: -0.55 }));
    // the six-wheel rover, parked out front
    const rx = 1.95, rz = 1.55, rot = new THREE.Matrix4().makeRotationY(-0.5);
    const add = (key, geo) => { geo.applyMatrix4(rot); geo.translate(rx, 0, rz); k.add(key, geo); };
    add('plain', place(paint(rbox(0.62, 0.3, 1.2, 0.06), '#5b6450', 0.03), { y: 0.42 }));
    add('plain', place(paint(rbox(0.5, 0.22, 0.45, 0.05), '#4a5242', 0.03), { y: 0.66, z: 0.15 }));
    add('plain', place(paint(rbox(0.4, 0.08, 0.04, 0.01), '#66d3ff', 0), { y: 0.5, z: 0.61 }));
    for (const z of [-0.42, 0, 0.42]) for (const x of [-0.36, 0.36]) {
      add('plain', place(paint(new THREE.CylinderGeometry(0.17, 0.17, 0.13, 12), '#151515'), { x, y: 0.17, z, rz: Math.PI / 2 }));
      add('plain', place(paint(new THREE.TorusGeometry(0.11, 0.02, 4, 12), '#e0533a'), { x: x * 1.2, y: 0.17, z, ry: Math.PI / 2 }));
    }
    add('metal', place(paint(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), '#8a8f93'), { x: 0.2, y: 0.82, z: -0.35 }));
    flowers(k, 1.4, -1.2, 3);
    return 3.0;
  },
  lab(g, k, site) { // engineering lab: turning gear, water tower, sorting bins, antenna dish
    const W = 2.5, D = 2.1, H = 1.75;
    stoneWalls(k, W, D, 2, 0.22, 0);
    k.add('plaster', place(paint(rbox(W, H - 0.44, D, 0.03), '#e9dcc0', 0.02), { y: 0.44 + (H - 0.44) / 2 }));
    for (const x of [-W / 2 - 0.02, W / 2 + 0.02]) for (const z of [-D / 2 - 0.02, D / 2 + 0.02]) beam(k, x, 1.1, z, 0.13, 1.32, 0.13);
    beam(k, 0, H, D / 2 + 0.03, W + 0.2, 0.12, 0.1); beam(k, 0, 0.47, D / 2 + 0.03, W + 0.2, 0.1, 0.1);
    gableRoof(k, W + 0.5, 1.15, D + 0.5, H + 0.02, '#5d6f8a');
    doorAt(k, D / 2 + 0.06, 0.55, 0.85, 0);
    g.add(windowAt(k, -0.75, 1.15, D / 2 + 0.05, 0, 0.36, true), windowAt(k, 0.75, 1.15, D / 2 + 0.05, 0, 0.36, true), windowAt(k, W / 2 + 0.06, 1.1, 0, Math.PI / 2, 0.4));
    // brass gear on the front gable (turns slowly, like windmill sails)
    const gear = new THREE.Group();
    gear.position.set(0, H + 0.42, D / 2 + 0.36);
    const gk = new Kit();
    gk.add('metal', place(paint(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 18), '#c9a24a'), { rx: Math.PI / 2 }));
    gk.add('metal', place(paint(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 12), '#7d6430'), { rx: Math.PI / 2 }));
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; gk.add('metal', place(paint(rbox(0.11, 0.12, 0.08, 0.015), '#c9a24a'), { x: Math.cos(a) * 0.34, y: Math.sin(a) * 0.34, rz: a })); }
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; gk.add('metal', place(paint(rbox(0.05, 0.36, 0.05, 0.01), '#7d6430'), { x: Math.cos(a) * 0.12, y: Math.sin(a) * 0.12, rz: a - Math.PI / 2 })); }
    gk.build(gear);
    g.add(gear);
    site.blades = gear;
    // antenna dish + mast on the roof
    k.add('metal', place(paint(new THREE.CylinderGeometry(0.03, 0.04, 0.9, 6), '#8a8f93'), { x: -0.6, y: H + 1.05, z: -0.35 }));
    k.add('metal', place(paint(new THREE.SphereGeometry(0.32, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.35), '#d8dde0', 0.02), { x: -0.6, y: H + 1.35, z: -0.35, rx: -0.9, ry: 0.5 }));
    k.add('lampGlow', place(new THREE.SphereGeometry(0.05, 8, 6), { x: -0.6, y: H + 1.52, z: -0.35 }));
    // water tower on stilts with a pipe into the lab
    const tx = W / 2 + 1.2, tz = -0.4;
    for (const [dx, dz] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) k.add('wood', place(paint(rbox(0.1, 2.0, 0.1, 0.02), C.woodDark), { x: tx + dx, y: 1.0, z: tz + dz, rx: -dz * 0.08, rz: dx * 0.08 }));
    for (const y of [0.7, 1.4]) { beam(k, tx, y, tz - 0.4, 0.86, 0.06, 0.06, 0, 0, C.wood); beam(k, tx, y, tz + 0.4, 0.86, 0.06, 0.06, 0, 0, C.wood); beam(k, tx - 0.4, y, tz, 0.86, 0.06, 0.06, 0, Math.PI / 2, C.wood); beam(k, tx + 0.4, y, tz, 0.86, 0.06, 0.06, 0, Math.PI / 2, C.wood); }
    k.add('wood', place(paint(rbox(1.1, 0.08, 1.1, 0.02), C.wood), { x: tx, y: 2.02, z: tz }));
    k.add('plain', place(paint(new THREE.CylinderGeometry(0.5, 0.5, 0.85, 16), '#6f9bb3', 0.03, 0.3), { x: tx, y: 2.48, z: tz }));
    for (const y of [2.18, 2.5, 2.82]) k.add('metal', place(paint(new THREE.TorusGeometry(0.505, 0.022, 4, 18), '#4a5a63'), { x: tx, y, z: tz, rx: Math.PI / 2 }));
    k.add('plain', place(paint(new THREE.ConeGeometry(0.58, 0.42, 16), '#4f6f85', 0.03), { x: tx, y: 3.12, z: tz }));
    k.add('metal', place(paint(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 8), '#6f777c'), { x: tx - 0.55, y: 1.5, z: tz, rz: 0.9 }));
    // colour-coded sorting bins out front (waste segregation)
    [['#3f8f4a', -0.55], ['#3b6fb0', 0], ['#d2a12f', 0.55]].forEach(([col, dx]) => {
      const bx = -W / 2 - 0.65 + dx * 0.0, bz = D / 2 + 0.35 + dx;
      k.add('plain', place(paint(rbox(0.42, 0.55, 0.42, 0.05), col, 0.03), { x: bx, y: 0.28, z: bz }));
      k.add('plain', place(paint(rbox(0.46, 0.07, 0.46, 0.03), col, 0.06), { x: bx, y: 0.59, z: bz }));
    });
    crate(k, W / 2 + 0.5, D / 2 + 0.7, 0.7, 0.3); flowers(k, 0.9, D / 2 + 0.9, 3);
    return 3.6;
  },
  well(g, k) {
    stoneRing(k, 0.72, 3, 0.22, 0);
    stoneRing(k, 0.76, 1, 0.1, 0.66, false);
    k.add('stone', place(paint(new THREE.CylinderGeometry(0.58, 0.58, 0.5, 14, 1, true), C.stoneDark, 0.02, 0.6), { y: 0.4 }));
    k.add('plain', place(paint(new THREE.CylinderGeometry(0.58, 0.58, 0.04, 16), '#1f4a5e', 0.02), { y: 0.3 }));
    for (const x of [-0.82, 0.82]) k.add('wood', place(paint(rbox(0.16, 1.6, 0.16, 0.03), C.wood), { x, y: 0.9 }));
    gableRoof(k, 2.0, 0.75, 1.35, 1.6, C.shingle, null);
    for (let i = 0; i < 4; i++) moss(k, (rand() < 0.5 ? -1 : 1) * R(0.2, 0.8), 1.6 + R(0.2, 0.6), R(-0.5, 0.5), 0.9, 0.3);
    k.add('wood', place(paint(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 7), C.woodDark), { y: 1.35, rz: Math.PI / 2 }));
    k.add('plain', place(paint(new THREE.CylinderGeometry(0.01, 0.01, 0.35, 4), '#d9c9a0'), { y: 1.15 }));
    const pts = []; for (let i = 0; i <= 5; i++) pts.push(new THREE.Vector2(0.13 + i * 0.008, i * 0.05));
    k.add('wood', place(paint(new THREE.LatheGeometry(pts, 12), C.wood), { y: 0.75 }));
    k.add('metal', place(paint(new THREE.TorusGeometry(0.16, 0.012, 4, 12), C.metal), { y: 0.85, rx: Math.PI / 2 }));
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + R(-0.1, 0.1); k.add('stone', place(paint(rbox(R(0.3, 0.42), 0.06, R(0.25, 0.35), 0.03), pick([C.stone, C.stoneLight]), 0.05), { x: Math.cos(a) * 1.05, y: 0.03, z: Math.sin(a) * 1.05, ry: R(0, 3) })); }
    flowers(k, 0.75, 0.75, 2, ['#a24ee0']);
    return 2.6;
  },
};

export function createVillage(container, sites, hooks = {}) {
  const mobile = matchMedia('(max-width: 760px)').matches;

  // ── renderer / scene / camera ───────────────────────────────
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(DAY.bg);
  scene.fog = new THREE.Fog(DAY.bg, 70, 150);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.5, 600);
  const HOME_DIR = new THREE.Vector3(0, 1.25, 0.95).normalize();
  const HOME_TARGET = new THREE.Vector3();
  let TOWN_EXTENT = 30, HOME_DIST = 90;

  const controls = new MapControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 7;
  controls.maxDistance = 140;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = 1.1;
  controls.screenSpacePanning = false;
  controls.zoomToCursor = true;
  controls.addEventListener('change', () => {
    const t = controls.target, dx0 = t.x - HOME_TARGET.x, dz0 = t.z - HOME_TARGET.z;
    const r = Math.hypot(dx0, dz0), lim = TOWN_EXTENT + 12;
    if (r > lim) { const k = lim / r; const dx = dx0 * (k - 1), dz = dz0 * (k - 1); t.x += dx; t.z += dz; camera.position.x += dx; camera.position.z += dz; }
  });

  // ── lights ──────────────────────────────────────────────────
  const hemi = new THREE.HemisphereLight(DAY.hemiSky, DAY.hemiGround, DAY.hemiI);
  const sun = new THREE.DirectionalLight(DAY.sun, DAY.sunI);
  sun.position.set(-26, 46, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 2048 : 4096, mobile ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 180 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(hemi, sun, sun.target);

  // ── ground ──────────────────────────────────────────────────
  const groundMat = new THREE.MeshStandardMaterial({ color: DAY.ground, map: textures.grass, roughness: 1 });
  const clearingMat = new THREE.MeshStandardMaterial({ color: DAY.clearing, map: textures.grass, roughness: 1 });
  const waterMat = new THREE.MeshStandardMaterial({ color: DAY.water, roughness: 0.3, side: THREE.DoubleSide });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(220, 64), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const V = (x, z) => new THREE.Vector3(x, 0, z);

  const dummy = new THREE.Object3D();
  const instMat = (map, flat = false) => new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, map, roughness: 0.9, flatShading: flat });
  function instanced(geo, material, items, palette, { cast = true, receive = true } = {}) {
    const im = new THREE.InstancedMesh(geo, material, Math.max(1, items.length));
    im.count = items.length;
    const c = new THREE.Color();
    items.forEach((t, i) => {
      dummy.position.set(t.x, t.y || 0, t.z); dummy.rotation.set(t.rx || 0, t.ry ?? rand() * 6.28, t.rz || 0);
      dummy.scale.set(t.sx ?? t.s ?? 1, t.sy ?? t.s ?? 1, t.sz ?? t.s ?? 1); dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      im.setColorAt(i, c.set(t.color || pick(palette)).offsetHSL(R(-0.012, 0.012), 0, R(-0.035, 0.035)));
    });
    im.castShadow = cast; im.receiveShadow = receive;
    scene.add(im);
    return im;
  }
  // flat ribbon following a list of points (paths, river, beach)
  function ribbonPts(pts, halfW, y, m, wobble = 0, seed = 0) {
    const pos = [], idx = [], n = new THREE.Vector3();
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      n.set(-(b.z - a.z), 0, b.x - a.x).normalize();
      const w = halfW + Math.sin(i * 0.7 + seed) * wobble + Math.sin(i * 1.9 + seed * 2) * wobble * 0.5;
      pos.push(pts[i].x + n.x * w, y, pts[i].z + n.z * w, pts[i].x - n.x * w, y, pts[i].z - n.z * w);
      if (i < pts.length - 1) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    m.side = THREE.DoubleSide;
    const o = new THREE.Mesh(g, m);
    o.receiveShadow = true;
    scene.add(o);
    return o;
  }
  function blob(cx, cz, r, y, m, seg = 28) {
    const sh = new THREE.Shape(), ph = rand() * 6;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2, rr = r * (1 + Math.sin(a * 3 + ph) * 0.12 + Math.sin(a * 7 + ph * 2) * 0.06);
      i ? sh.lineTo(cx + Math.cos(a) * rr, -cz - Math.sin(a) * rr) : sh.moveTo(cx + Math.cos(a) * rr, -cz - Math.sin(a) * rr);
    }
    const g = new THREE.ShapeGeometry(sh);
    const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 440 + 0.5, p.getY(i) / 440 + 0.5);
    const o = new THREE.Mesh(g, m);
    o.rotation.x = -Math.PI / 2; o.position.y = y; o.receiveShadow = true;
    scene.add(o);
    return o;
  }

  // ── sea along the north edge ────────────────────────────────
  const coastZ = (x) => -27 + Math.sin(x * 0.07) * 2.5 + Math.sin(x * 0.19 + 1) * 1.2;
  const coastPts = []; for (let x = -220; x <= 220; x += 1.5) coastPts.push(V(x, coastZ(x)));
  { // the sea: a flat strip from the coastline straight out to the horizon (no folding)
    const pos = [], idx = [];
    coastPts.forEach((p, i) => {
      pos.push(p.x, 0.05, p.z, p.x, 0.05, -260);
      if (i < coastPts.length - 1) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setIndex(idx);
    scene.add(new THREE.Mesh(g, waterMat));
  }
  ribbonPts(coastPts.map((p) => V(p.x, p.z + 1.4)), 2.2, 0.035, new THREE.MeshStandardMaterial({ color: '#e8d5a2', roughness: 1 }), 0.35); // beach
  ribbonPts(coastPts.map((p) => V(p.x, p.z - 0.15)), 0.18, 0.062, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5 }), 0.08); // surf line
  const inSea = (x, z, m = 0) => z < coastZ(x) + m;

  // ── river from the south hills into the sea (east side) ────
  const river = new THREE.CatmullRomCurve3([V(40, 140), V(44, 80), V(38, 45), V(43, 18), V(37, -6), V(40, coastZ(40) - 3)]);
  const riverSamples = river.getSpacedPoints(400);
  ribbonPts(riverSamples, 2.35, 0.03, new THREE.MeshStandardMaterial({ color: '#7fa83a', roughness: 1 }), 0.25);
  ribbonPts(riverSamples, 1.75, 0.055, waterMat, 0.2);
  const nearRiver = (x, z, d) => riverSamples.some((p) => (p.x - x) ** 2 + (p.z - z) ** 2 < d * d);
  const bankRocks = [];
  for (let i = 0; i < 90; i++) { const t = rand() * 0.9, p = river.getPointAt(t), tan = river.getTangentAt(t), sd = rand() < 0.5 ? -1 : 1, off = R(1.7, 2.6) * sd; bankRocks.push({ x: p.x - tan.z * off, z: p.z + tan.x * off, s: R(0.4, 1.1), sy: R(0.4, 0.9) }); }
  const rockGeo = rockGeometry();
  instanced(rockGeo, instMat(textures.stone, true), bankRocks, ['#ffffff', '#eeeeee', '#f6f1ea']);
  const FOAM = 200;
  const foam = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.02, 0.1), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4 }), FOAM);
  const foamData = Array.from({ length: FOAM }, () => ({ t: rand() * 0.97, off: R(-1.4, 1.4), sp: R(0.006, 0.012) }));
  scene.add(foam);

  // ── organic house placement ─────────────────────────────────
  const ringSites = sites.filter((s) => !s.center);
  const PLAZA = V(0, 2);
  sites.filter((s) => s.center).forEach((s) => { s.pos = PLAZA.clone(); s.facing = V(0, 1); });
  const spots = [];
  let minGap = 10;
  for (let t = 0; spots.length < ringSites.length && t < 40000; t++) {
    if (t && t % 4000 === 0) minGap -= 0.5;
    const x = R(-27, 27), z = R(coastZ(x) + 9, 27);
    if (Math.hypot(x - PLAZA.x, z - PLAZA.z) < 8.5) continue;
    if (spots.some((p) => Math.hypot(p.x - x, p.z - z) < minGap)) continue;
    spots.push(V(x, z));
  }
  // number the houses clockwise around the plaza, starting top-left
  spots.sort((a, b) => {
    const ang = (p) => (Math.atan2(p.z - PLAZA.z, p.x - PLAZA.x) + Math.PI * 2.75) % (Math.PI * 2);
    return ang(a) - ang(b);
  });
  ringSites.forEach((s, i) => { s.pos = spots[i]; });

  // ── path network: tree from the plaza + a few loops ─────────
  const nodes = [sites.find((s) => s.center), ...ringSites];
  const parent = new Array(nodes.length).fill(-1), inTree = [true];
  for (let k = 1; k < nodes.length; k++) {
    let best = null;
    for (let i = 0; i < nodes.length; i++) if (inTree[i]) for (let j = 0; j < nodes.length; j++) if (!inTree[j]) {
      const d = nodes[i].pos.distanceTo(nodes[j].pos) + (i === 0 ? -2 : 0);
      if (!best || d < best.d) best = { i, j, d };
    }
    inTree[best.j] = true; parent[best.j] = best.i;
  }
  const edgeList = [];
  for (let j = 1; j < nodes.length; j++) edgeList.push([parent[j], j]);
  // houses face the path they hang off
  ringSites.forEach((s, i) => { const p = nodes[parent[i + 1]].pos; s.facing = p.clone().sub(s.pos).setY(0).normalize(); });
  const doorOf = (i, towards) => i === 0
    ? PLAZA.clone().addScaledVector(towards.clone().sub(PLAZA).setY(0).normalize(), 3.6)
    : nodes[i].pos.clone().addScaledVector(nodes[i].facing, 2.2);
  const deg = nodes.map((_, i) => edgeList.filter((e) => e.includes(i)).length);
  const extra = [];
  for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
    const d = nodes[i].pos.distanceTo(nodes[j].pos);
    if (d < (i === 0 ? 19 : 14.5) && !edgeList.some((e) => e.includes(i) && e.includes(j))) extra.push([i, j, d]);
  }
  extra.sort((a, b) => a[2] - b[2]);
  for (const [i, j] of extra) { if (edgeList.length >= nodes.length + 6) break; if ((i === 0 ? deg[i] < 9 : deg[i] < 3) && deg[j] < 3) { edgeList.push([i, j]); deg[i]++; deg[j]++; } }

  // ── path routing on a grid (A*) that blocks every house footprint ──
  // footprint radius per house type, props included (parked rover, water tower, hay...)
  const FOOT = { garage: 3.5, lab: 3.8, barn: 3.4, windmill: 2.7, tower: 2.7, cottage: 2.6, dome: 2.7, house: 3.0, hut: 2.6 };
  const footOf = (s) => FOOT[s.house] || 3.0;
  const GX0 = -52, GZ0 = -36, CS = 0.8, NX = Math.ceil(104 / CS) + 1, NZ = Math.ceil(88 / CS) + 1;
  const blockedG = new Uint8Array(NX * NZ), nearG = new Float32Array(NX * NZ), onPathG = new Uint8Array(NX * NZ);
  for (let iz = 0; iz < NZ; iz++) for (let ix = 0; ix < NX; ix++) {
    const x = GX0 + ix * CS, z = GZ0 + iz * CS, i = iz * NX + ix;
    let b = inSea(x, z, 1.6) || Math.hypot(x - PLAZA.x, z - PLAZA.z) < 2.0, pen = 0;
    for (const s of ringSites) {
      const d = Math.hypot(x - s.pos.x, z - s.pos.z), r = footOf(s) + 1.0;
      if (d < r) b = true; else if (d < r + 2.5) pen = Math.max(pen, (r + 2.5 - d) / 2.5);
    }
    if (!b && x > 25 && nearRiver(x, z, 3.3)) b = true;
    blockedG[i] = b ? 1 : 0; nearG[i] = pen;
  }
  const cellOf = (x, z) => Math.min(NZ - 1, Math.max(0, Math.round((z - GZ0) / CS))) * NX + Math.min(NX - 1, Math.max(0, Math.round((x - GX0) / CS)));
  // exact test used to validate smoothed paths (slightly looser than the grid margin)
  const ptBlocked = (p) => inSea(p.x, p.z, 1.2) || Math.hypot(p.x - PLAZA.x, p.z - PLAZA.z) < 1.7 || ringSites.some((s) => Math.hypot(p.x - s.pos.x, p.z - s.pos.z) < footOf(s) + 0.7);
  function astar(A, B) {
    const start = cellOf(A.x, A.z), goal = cellOf(B.x, B.z);
    const g = new Float32Array(NX * NZ).fill(Infinity), came = new Int32Array(NX * NZ).fill(-1), closed = new Uint8Array(NX * NZ);
    const heap = [];
    const push = (f, i) => { heap.push([f, i]); let c = heap.length - 1; while (c > 0) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let c = 0; for (;;) { const l = c * 2 + 1, r = l + 1; let m = c; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m; } } return top; };
    const gx = goal % NX, gz = Math.floor(goal / NX);
    const h = (i) => Math.hypot((i % NX) - gx, Math.floor(i / NX) - gz) * CS * 0.5;
    g[start] = 0; push(h(start), start);
    while (heap.length) {
      const [, i] = pop();
      if (closed[i]) continue;
      closed[i] = 1;
      if (i === goal) break;
      const ix = i % NX, iz = Math.floor(i / NX);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dz) continue;
        const nx = ix + dx, nz = iz + dz;
        if (nx < 0 || nz < 0 || nx >= NX || nz >= NZ) continue;
        const ni = nz * NX + nx;
        if (blockedG[ni] && ni !== goal) continue;
        if (dx && dz && (blockedG[iz * NX + nx] || blockedG[nz * NX + ix])) continue;   // no corner cutting
        const cost = (dx && dz ? 1.414 : 1) * CS * (onPathG[ni] ? 0.5 : 1) * (1 + nearG[ni] * 1.5);
        if (g[i] + cost < g[ni]) { g[ni] = g[i] + cost; came[ni] = i; push(g[ni] + h(ni), ni); }
      }
    }
    if (came[goal] < 0 && goal !== start) return null;
    const cells = []; for (let i = goal; i >= 0; i = came[i]) { cells.unshift(V(GX0 + (i % NX) * CS, GZ0 + Math.floor(i / NX) * CS)); if (i === start) break; }
    cells[0] = A.clone(); cells[cells.length - 1] = B.clone();
    return cells;
  }
  const chaikin = (pts, it) => { for (let n = 0; n < it; n++) { const o = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { o.push(pts[i].clone().lerp(pts[i + 1], 0.25), pts[i].clone().lerp(pts[i + 1], 0.75)); } o.push(pts[pts.length - 1]); pts = o; } return pts; };
  const resample = (pts, step) => {
    const out = [pts[0].clone()]; let carry = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], L = a.distanceTo(b);
      let t = step - carry;
      while (t <= L) { out.push(a.clone().lerp(b, t / L)); t += step; }
      carry = L - (t - step);
    }
    if (out[out.length - 1].distanceTo(pts[pts.length - 1]) > 0.05) out.push(pts[pts.length - 1].clone());
    return out;
  };
  const polyLen = (pts) => pts.reduce((L, p, n) => L + (n ? p.distanceTo(pts[n - 1]) : 0), 0);
  function routeEdge(i, j, seed) {
    const A = doorOf(i, nodes[j].pos), B = doorOf(j, nodes[i].pos);
    const stubA = i === 0 ? A.clone() : A.clone().addScaledVector(nodes[i].facing, 1.9);
    const stubB = j === 0 ? B.clone() : B.clone().addScaledVector(nodes[j].facing, 1.9);
    const raw = astar(stubA, stubB);
    if (!raw) return null;
    let mid = null;
    for (const it of [3, 1, 0]) {          // smooth as much as possible while staying clear
      const cand = resample(chaikin(raw, it), 0.55);
      if (cand.every((p, n) => n < 2 || n > cand.length - 3 || !ptBlocked(p))) { mid = cand; break; }
    }
    if (!mid) mid = resample(raw, 0.55);
    // gentle organic wobble, only where it stays clear
    mid = mid.map((p, n) => {
      if (n < 3 || n > mid.length - 4) return p;
      const a = mid[n - 1], b = mid[n + 1], nx = -(b.z - a.z), nz = b.x - a.x, l = Math.hypot(nx, nz) || 1;
      const q = p.clone().add(V((nx / l) * Math.sin(n * 0.33 + seed) * 0.22, (nz / l) * Math.sin(n * 0.33 + seed) * 0.22));
      return ptBlocked(q) ? p : q;
    });
    const pts = [...(i === 0 ? [] : resample([A, stubA], 0.55).slice(0, -1)), ...mid, ...(j === 0 ? [] : resample([stubB, B], 0.55).slice(1))];
    return pts;
  }
  const markPath = (pts) => pts.forEach((p) => { const c = cellOf(p.x, p.z), cx = c % NX, cz = Math.floor(c / NX); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const nx = cx + a, nz = cz + b; if (nx >= 0 && nz >= 0 && nx < NX && nz < NZ && !blockedG[nz * NX + nx]) onPathG[nz * NX + nx] = 1; } });

  const edges = [];
  const treeEdges = edgeList.slice(0, nodes.length - 1).sort((a, b) => nodes[a[0]].pos.distanceTo(nodes[a[1]].pos) - nodes[b[0]].pos.distanceTo(nodes[b[1]].pos));
  treeEdges.forEach(([i, j], n) => {
    const pts = routeEdge(i, j, n);
    if (!pts) { console.warn('no path between', nodes[i].label, nodes[j].label); return; }
    markPath(pts);
    edges.push({ a: i, b: j, pts, len: polyLen(pts) });
  });
  edgeList.slice(nodes.length - 1).forEach(([i, j], n) => {   // optional loops: keep only if they are real shortcuts
    const pts = routeEdge(i, j, 50 + n);
    if (!pts || polyLen(pts) > 1.6 * nodes[i].pos.distanceTo(nodes[j].pos)) return;
    markPath(pts);
    edges.push({ a: i, b: j, pts, len: polyLen(pts) });
  });

  // add shortcut paths where the network forces a big detour between nearby houses
  {
    const graphDist = (from) => {
      const dist = nodes.map(() => Infinity), done = new Set(); dist[from] = 0;
      for (;;) {
        let u = -1;
        for (let i = 0; i < nodes.length; i++) if (!done.has(i) && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
        if (u < 0) break; done.add(u);
        edges.forEach((e) => { if (e.a !== u && e.b !== u) return; const v = e.a === u ? e.b : e.a; if (dist[u] + e.len < dist[v]) dist[v] = dist[u] + e.len; });
      }
      return dist;
    };
    for (let added = 0, tries = 0; added < 6 && tries < 12; tries++) {
      let best = null;
      for (let i = 0; i < nodes.length; i++) {
        const gd = graphDist(i);
        for (let j = i + 1; j < nodes.length; j++) {
          const straight = nodes[i].pos.distanceTo(nodes[j].pos);
          if (straight > 22 || edges.some((e) => (e.a === i && e.b === j) || (e.a === j && e.b === i))) continue;
          const ratio = gd[j] / straight;
          if (ratio > 2.2 && (!best || ratio > best.ratio)) best = { i, j, ratio, gd: gd[j] };
        }
      }
      if (!best) break;
      const pts = routeEdge(best.i, best.j, 90 + tries);
      if (pts && polyLen(pts) < best.gd * 0.6) { markPath(pts); edges.push({ a: best.i, b: best.j, pts, len: polyLen(pts) }); added++; }
      else edges.push({ a: best.i, b: best.j, pts: null, len: Infinity, skip: true });   // remember the failed pair
    }
    for (let k = edges.length - 1; k >= 0; k--) if (edges[k].skip) edges.splice(k, 1);
  }

  // spatial hash of path points for fast "is this near a path?" tests
  const pathHash = new Map(), cell = 4;
  const hk = (x, z) => `${Math.floor(x / cell)},${Math.floor(z / cell)}`;
  edges.forEach((e) => e.pts.forEach((p) => { const k = hk(p.x, p.z); (pathHash.get(k) || pathHash.set(k, []).get(k)).push(p); }));
  const nearPath = (x, z, d) => {
    const cx = Math.floor(x / cell), cz = Math.floor(z / cell);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const p of pathHash.get(`${cx + a},${cz + b}`) || []) if ((p.x - x) ** 2 + (p.z - z) ** 2 < d * d) return true;
    return Math.hypot(x - PLAZA.x, z - PLAZA.z) < 4.6 + d;
  };

  // draw: grass patch per house, dirt paths with darker edges, plaza
  ringSites.forEach((s) => blob(s.pos.x, s.pos.z, 4.6, 0.012, clearingMat));
  blob(PLAZA.x, PLAZA.z, 7, 0.012, clearingMat);
  const dirtEdge = new THREE.MeshStandardMaterial({ color: '#b7a172', roughness: 1 });
  const dirt = new THREE.MeshStandardMaterial({ color: '#d9c597', roughness: 1 });
  // paths are stamped as overlapping flat discs along each route: bends round off
  // naturally and nothing can fold over itself (strips glitch on sharp turns)
  {
    const stamps = [];
    edges.forEach((e) => {
      for (let i = 1; i < e.pts.length; i++) {
        const a = e.pts[i - 1], b = e.pts[i], L = a.distanceTo(b), n = Math.max(1, Math.ceil(L / 0.32));
        for (let k = 0; k < n; k++) { const p = a.clone().lerp(b, k / n); stamps.push({ x: p.x, z: p.z, w: 0.92 + Math.sin(stamps.length * 0.37) * 0.07 + Math.sin(stamps.length * 1.13) * 0.04 }); }
      }
      const last = e.pts[e.pts.length - 1]; stamps.push({ x: last.x, z: last.z, w: 0.95 });
    });
    const disc = new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2);
    const layer = (mat, scale, y) => {
      const im = new THREE.InstancedMesh(disc, mat, stamps.length);
      stamps.forEach((st, i) => { dummy.position.set(st.x, y, st.z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(st.w * scale); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
      im.receiveShadow = true;
      scene.add(im);
    };
    layer(dirtEdge, 1.08, 0.021);
    layer(dirt, 0.88, 0.028);
  }
  blob(PLAZA.x, PLAZA.z, 4.9, 0.03, dirtEdge, 36);
  blob(PLAZA.x, PLAZA.z, 4.6, 0.036, dirt, 36);
  const stones = [];
  edges.forEach((e) => e.pts.forEach((p, n) => { if (rand() < 0.35) { const a = n ? Math.atan2(p.z - e.pts[n - 1].z, p.x - e.pts[n - 1].x) : 0, o = R(-0.6, 0.6); stones.push({ x: p.x - Math.sin(a) * o, y: 0.035, z: p.z + Math.cos(a) * o, s: R(0.45, 0.9) }); } }));
  for (let i = 0; i < 70; i++) { const a = (i / 70) * Math.PI * 2; stones.push({ x: PLAZA.x + Math.cos(a) * 4.7, y: 0.04, z: PLAZA.z + Math.sin(a) * 4.7, s: R(0.7, 1.0) }); }
  for (let i = 0; i < 60; i++) { const a = rand() * 6.28, r = R(2.2, 4.2); stones.push({ x: PLAZA.x + Math.cos(a) * r, y: 0.04, z: PLAZA.z + Math.sin(a) * r, s: R(0.5, 0.9) }); }
  instanced(pathStoneGeometry(), instMat(textures.stone), stones, ['#b99e8b', '#a98f80', '#c5ad9a', '#9e8779'], { cast: false });

  // ── farm field beside the barn, lamp posts along the paths ──
  const obstacles = [];
  MATS.lampGlow = lampMat;
  const deco = new Kit();
  const barnSite = ringSites.find((s) => s.house === 'barn') || ringSites[0];
  {
    const side = V(-barnSite.facing.z, barnSite.facing.x);
    let c = barnSite.pos.clone().addScaledVector(side, 6.2).addScaledVector(barnSite.facing, -1);
    if (nearPath(c.x, c.z, 4) || inSea(c.x, c.z, 6)) c = barnSite.pos.clone().addScaledVector(side, -6.2).addScaledVector(barnSite.facing, -1);
    const fieldOk = !nearPath(c.x, c.z, 4) && !inSea(c.x, c.z, 6) && sites.every((st) => st === barnSite || st.pos.distanceTo(c) > footOf(st) + 3.5);
    const ry = Math.atan2(barnSite.facing.x, barnSite.facing.z);
    const rot = new THREE.Matrix4().makeRotationY(ry);
    const add = (key, geo) => { if (!fieldOk) return; geo.applyMatrix4(rot); geo.translate(c.x, 0, c.z); deco.add(key, geo); };
    add('plain', place(paint(new THREE.BoxGeometry(4.6, 0.08, 3.6), '#8a5a36', 0.02), { y: 0.04 }));
    for (let r = 0; r < 6; r++) {
      add('plain', place(paint(new THREE.BoxGeometry(4.2, 0.1, 0.22), '#6e4428', 0.02), { y: 0.1, z: -1.5 + r * 0.6 }));
      for (let q = 0; q < 9; q++) add('moss', place(paint(new THREE.IcosahedronGeometry(0.17, 0), pick(['#79b33a', '#8cc444', '#5f9c2e']), 0.04), { x: -1.9 + q * 0.47 + R(-0.05, 0.05), y: 0.25, z: -1.5 + r * 0.6, sy: 1.3 }));
    }
    const corners = [[-2.6, -2.1], [2.6, -2.1], [2.6, 2.1], [-2.6, 2.1]];
    for (let q = 0; q < 3; q++) { const fk = new Kit(); fence(fk, ...corners[q], ...corners[q + 1]); Object.values(fk.parts).flat().forEach((g) => add('wood', g)); }
    if (fieldOk) obstacles.push({ x: c.x, z: c.z, r: 3.6 });
  }
  edges.forEach((e) => {
    for (let d = 5; d < e.pts.length - 5; d += 14) {
      const p = e.pts[d], q = e.pts[d + 1], a = Math.atan2(q.z - p.z, q.x - p.x), sd = d % 28 < 14 ? 1 : -1;
      const x = p.x - Math.sin(a) * 1.35 * sd, z = p.z + Math.cos(a) * 1.35 * sd;
      if (!sites.every((s) => s.pos.distanceTo(V(x, z)) > 3)) continue;
      deco.add('wood', place(paint(rbox(0.1, 1.3, 0.1, 0.02), C.woodDark), { x, y: 0.65, z }));
      deco.add('wood', place(paint(rbox(0.26, 0.06, 0.06, 0.02), C.woodDark), { x, y: 1.3, z }));
      deco.add('lampGlow', place(new THREE.BoxGeometry(0.15, 0.2, 0.15), { x, y: 1.17, z }));
      obstacles.push({ x, z, r: 0.8 });
    }
  });
  scene.add(deco.build());

  // ── trees fill everything that isn't house, path, water ─────
  const housesClear = (x, z, d) => sites.every((s) => (s.pos.x - x) ** 2 + (s.pos.z - z) ** 2 > d * d);
  const free = (x, z, dHouse, dPath) => !inSea(x, z, 2.6) && !nearRiver(x, z, 3.4) && housesClear(x, z, dHouse) && !nearPath(x, z, dPath) && obstacles.every((o) => (o.x - x) ** 2 + (o.z - z) ** 2 > o.r * o.r);
  const treeSpots = [];
  for (let gx = -96; gx <= 96; gx += 2.5) for (let gz = -40; gz <= 100; gz += 2.5) {
    const x = gx + R(-1.1, 1.1), z = gz + R(-1.1, 1.1);
    const town = Math.abs(x) < 33 && z < 33;
    if (rand() > (town ? 0.62 : 0.8)) continue;
    if (!free(x, z, 4.3, 1.9)) continue;
    // keep the camera's view of each house clear (camera looks from the south / +z)
    if (sites.some((st) => { const dz = z - st.pos.z; return dz > -1 && dz < 11 && Math.abs(x - st.pos.x) < 3.6 + dz * 0.25; })) continue;
    treeSpots.push({ x, z, r: Math.hypot(x, z - 4), s: R(0.8, 1.55), ry: rand() * 6.28 });
  }
  treeSpots.sort((a, b) => a.r - b.r);
  const pines = [], rounds = [];
  treeSpots.slice(0, mobile ? 1000 : 1700).forEach((t) => (rand() < 0.5 ? pines : rounds).push(t));
  // palm trees on the beach
  for (let x = -60; x < 34; x += R(5, 11)) { const z = coastZ(x) + R(1.2, 2.6); if (!nearPath(x, z, 2) && !nearRiver(x, z, 3)) rounds.push({ x, z, s: R(0.7, 1.0), ry: rand() * 6.28 }); }
  const foliageMat = instMat(textures.leaf, true);
  const trunkMat = instMat(textures.wood);
  instanced(pineGeometry(), foliageMat, pines, ['#3f8f3a', '#357f35', '#4a9a3c', '#2f7432', '#3d8a30']);
  instanced(trunkGeometry(false), trunkMat, pines.map((p) => ({ ...p, sy: p.s * 0.8 })), ['#ffffff']);
  instanced(roundTreeGeometry(), foliageMat, rounds, ['#8cc63f', '#9bd148', '#7cba3a', '#a8d84f', '#86c23c']);
  instanced(trunkGeometry(true), trunkMat, rounds, ['#ffffff']);

  const townPlace = (n, dHouse, dPath, fn) => { const out = []; for (let t = 0; t < n * 25 && out.length < n; t++) { const x = R(-38, 38), z = R(-28, 38); if (!free(x, z, dHouse, dPath)) continue; out.push(fn ? fn(x, z) : { x, z }); } return out; };
  const nearHouse = (n, spread) => { const out = []; for (let t = 0; t < n * 20 && out.length < n; t++) { const s = pick(ringSites), a = rand() * 6.28, r = R(2.2, spread), x = s.pos.x + Math.cos(a) * r, z = s.pos.z + Math.sin(a) * r; if (!housesClear(x, z, 2.0) || nearPath(x, z, 0.9)) continue; out.push({ x, z }); } return out; };

  instanced(bushGeometry(), foliageMat, [...townPlace(260, 3.2, 1.3), ...nearHouse(50, 3.6)].map((p) => ({ ...p, s: R(0.7, 1.4) })), ['#5e9e34', '#6fb03c', '#4f8f30', '#78b843']);
  instanced(rockGeo, instMat(textures.stone, true), townPlace(60, 3.2, 1.5).map((p) => ({ ...p, s: R(0.6, 1.6), sy: R(0.5, 1.2) })), ['#ffffff', '#eeeeee']);
  const flowerGeo = new THREE.IcosahedronGeometry(0.075, 0).scale(1, 0.6, 1).translate(0, 0.1, 0);
  instanced(flowerGeo, new THREE.MeshStandardMaterial({ color: '#fff', roughness: 0.7 }), [...nearHouse(420, 4.2), ...townPlace(300, 2.6, 1.1)].map((p) => ({ ...p, s: R(0.8, 1.5) })), ['#e2468a', '#ffffff', '#a24ee0', '#ffd25c', '#ff8a6a'], { cast: false });
  instanced(grassTuftGeometry(), new THREE.MeshStandardMaterial({ color: '#fff', vertexColors: true, roughness: 1 }),
    townPlace(mobile ? 300 : 600, 2.4, 1.0).map((p) => ({ ...p, s: R(0.8, 1.6) })), ['#86bd3a', '#93c844', '#7cb335'], { cast: false });

  // ── camera framing for the whole town ───────────────────────
  {
    const xs = sites.map((s) => s.pos.x), zs = sites.map((s) => s.pos.z);
    HOME_TARGET.set((Math.min(...xs) + Math.max(...xs)) / 2, 0, (Math.min(...zs) + Math.max(...zs)) / 2 + 3);
    TOWN_EXTENT = Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...zs) - Math.min(...zs)) * 1.25) / 2 + 6;
  }

  // ── place sites ─────────────────────────────────────────────
  const siteGroups = [];
  const blades = [];
  const lampLights = [];
  const glowMats = [];
  let pickables = [];
  const refreshPickables = () => { pickables = []; siteGroups.forEach((g) => g.traverse((o) => { if (o.isMesh) pickables.push(o); })); };

  sites.forEach((s) => {
    const g = new THREE.Group();
    const k = new Kit();
    s.height = (BUILDERS[s.house] || BUILDERS.house)(g, k, s);
    k.build(g);
    g.position.copy(s.pos);
    g.lookAt(s.pos.clone().add(s.facing));
    g.userData.siteId = s.id;
    if (s.blades) blades.push(s.blades);
    scene.add(g);
    siteGroups.push(g);

    // lantern post beside the door
    const fwd = s.facing;
    const side = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const lp = s.pos.clone().addScaledVector(fwd, s.center ? 1.7 : 2.0).addScaledVector(side, 1.05);
    const lk = new Kit();
    lk.add('wood', place(paint(rbox(0.1, 1.3, 0.1, 0.02), C.woodDark), { y: 0.65 }));
    lk.add('wood', place(paint(rbox(0.3, 0.06, 0.06, 0.02), C.woodDark), { x: 0.12, y: 1.28 }));
    lk.add('metal', place(paint(new THREE.ConeGeometry(0.16, 0.12, 4), C.metal), { x: 0.25, y: 1.2, ry: Math.PI / 4 }));
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.2, 0.15), lampMat);
    lamp.position.set(0.25, 1.04, 0);
    lk.mesh(lamp);
    const post = lk.build();
    post.position.copy(lp);
    post.lookAt(lp.clone().add(side));
    scene.add(post);
    const pl = new THREE.PointLight('#ffb35a', 0, 9, 1.6);
    pl.position.set(lp.x, 1.3, lp.z);
    scene.add(pl);
    lampLights.push(pl);

    s.door = s.center ? PLAZA.clone().add(V(0, 3.6)) : s.pos.clone().addScaledVector(fwd, 2.2);
    s.group = g;
  });
  refreshPickables();

  // ── your own .glb models replace the procedural houses ──────
  const loader = new GLTFLoader();
  sites.filter((s) => s.model).forEach((s) => {
    loader.load(s.model, (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const target = s.modelSize || 3.2;
      const k = target / Math.max(size.x, size.z, size.y * 0.8);
      model.scale.setScalar(k);
      box.setFromObject(model);
      const c = box.getCenter(new THREE.Vector3());
      model.position.set(-c.x, -box.min.y, -c.z);
      if (s.modelRotation) model.rotation.y = (s.modelRotation * Math.PI) / 180;
      model.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = o.receiveShadow = true;
        [].concat(o.material).forEach((m) => { if (m.emissive && (m.emissiveMap || /window|glass|light|lamp|emiss|fire|glow/i.test(m.name))) { m.userData.baseGlow = m.emissiveIntensity || 1; glowMats.push(m); } });
      });
      s.group.clear();
      s.blades = null;
      s.group.add(model);
      s.height = box.max.y - box.min.y + 0.3;
      blades.length = 0; sites.forEach((x) => x.blades && blades.push(x.blades));
      refreshPickables();
      applyNight(nightT);
    }, undefined, () => console.info(`Model not found yet for "${s.label}": ${s.model} (using the built-in house)`));
  });

  // ── fireflies ───────────────────────────────────────────────
  const FF = 220;
  const ffPos = new Float32Array(FF * 3), ffBase = [];
  for (let i = 0; i < FF; i++) {
    const a = rand() * 6.28, r = R(3, 32);
    ffBase.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: R(0.4, 3), p: rand() * 6.28 });
  }
  const ffGeo = new THREE.BufferGeometry();
  ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
  const ffMat = new THREE.PointsMaterial({ color: '#ffd27a', size: 0.22, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  scene.add(new THREE.Points(ffGeo, ffMat));

  // ── airship drifting over the town ──────────────────────────
  const airship = buildAirship();
  airship.root.scale.setScalar(1.6);
  airship.root.rotation.order = 'YXZ';
  scene.add(airship.root);
  // night lights: warm glow around the gondola + a searchlight sweeping the ground
  const shipGlow = new THREE.PointLight('#ffb35a', 0, 14, 1.4);
  shipGlow.position.set(0, -2.4, 0.3);
  airship.root.add(shipGlow);
  const searchlight = new THREE.SpotLight('#ffd89a', 0, 70, 0.24, 0.85, 1.1);
  searchlight.position.set(0, -2.5, 0.8);
  const searchTarget = new THREE.Object3D();
  searchTarget.position.set(0, -20, 3.5);
  airship.root.add(searchlight, searchTarget);
  searchlight.target = searchTarget;
  let airT = 0.6, shipNight = 0;
  function flyAirship(dt, time) {
    airT += dt * 0.085;                                   // one loop ≈ 74 s
    const a = TOWN_EXTENT * 0.95, b = TOWN_EXTENT * 0.7;
    const x = HOME_TARGET.x + Math.cos(airT) * a, z = HOME_TARGET.z + Math.sin(airT) * b - 4;
    airship.root.position.set(x, 17 + Math.sin(time * 0.7) * 0.6, z);
    airship.root.rotation.y = Math.atan2(-Math.sin(airT) * a, Math.cos(airT) * b);
    airship.root.rotation.z = -0.1;                        // bank into the turn
    airship.root.rotation.x = Math.sin(time * 0.7 + 1) * 0.03;
    airship.prop.rotation.z += dt * 9;
    // lights follow day/night; nav lights blink, tail strobe flashes
    const nk = shipNight, nl = airship.navLights;
    shipGlow.intensity = nk * 9;
    searchlight.intensity = nk * 150;
    searchTarget.position.x = Math.sin(time * 0.5) * 3;            // slow sweep
    MATS.facet.emissive.set('#ff5a2a');
    MATS.facet.emissiveIntensity = nk * 0.22;
    const blink = Math.sin(time * 3) > 0 ? 1 : 0.15;
    nl.red.emissiveIntensity = 0.2 + nk * 3.5 * blink;
    nl.green.emissiveIntensity = 0.2 + nk * 3.5 * blink;
    nl.white.emissiveIntensity = 0.2 + nk * (time % 1.6 < 0.12 ? 6 : 0.3);
    nl.nose.emissiveIntensity = 0.2 + nk * 2.5;
  }
  flyAirship(0, 0);

  // ── clouds drifting in lanes around (not over) the town ─────
  const cloudShapes = Array.from({ length: 5 }, () => cloudGeometry());
  const clouds = [];
  const zTop = Math.min(...sites.map((s) => s.pos.z)), zBot = Math.max(...sites.map((s) => s.pos.z));
  // clouds sit high, so on screen they appear shifted "north" of their ground position;
  // lanes are placed so they frame the view: shoreline (top), both sides, forest band (bottom)
  const lanes = [
    { n: 7, axis: 'x', z: [coastZ(0) - 8, coastZ(0) + 1], y: [13, 17], s: [1.1, 1.8] },                                   // over the shore
    { n: 5, axis: 'x', z: [zBot + 17, zBot + 28], y: [12, 15], s: [1.0, 1.7] },                                           // bottom forest band
    { n: 3, axis: 'z', x: [HOME_TARGET.x - TOWN_EXTENT - 10, HOME_TARGET.x - TOWN_EXTENT - 3], y: [13, 17], s: [1.0, 1.5] }, // west edge
    { n: 3, axis: 'z', x: [HOME_TARGET.x + TOWN_EXTENT + 1, HOME_TARGET.x + TOWN_EXTENT + 8], y: [13, 17], s: [1.0, 1.5] }, // east edge
  ];
  const SPAN = 120;
  lanes.forEach((L) => {
    for (let i = 0; i < L.n; i++) {
      const m = new THREE.Mesh(pick(cloudShapes), cloudMat);
      const sc = R(...L.s);
      m.scale.set(sc, sc * R(0.8, 1.05), sc * R(0.8, 1.1));
      m.rotation.y = rand() * Math.PI;
      const along = -SPAN / 2 + ((i + rand() * 0.8) / L.n) * SPAN;
      if (L.axis === 'x') m.position.set(HOME_TARGET.x + along, R(...L.y), R(...L.z));
      else m.position.set(R(...L.x), R(...L.y), HOME_TARGET.z + along);
      m.userData = { axis: L.axis, speed: R(0.5, 1.1), bob: rand() * 6.28 };
      scene.add(m);
      clouds.push(m);
    }
  });
  function driftClouds(dt, time) {
    clouds.forEach((m) => {
      const u = m.userData, c = u.axis === 'x' ? HOME_TARGET.x : HOME_TARGET.z;
      if (u.axis === 'x') { m.position.x += u.speed * dt; if (m.position.x > c + SPAN / 2) m.position.x -= SPAN; }
      else { m.position.z += u.speed * 0.6 * dt; if (m.position.z > c + SPAN / 2) m.position.z -= SPAN; }
      m.position.y += Math.sin(time * 0.3 + u.bob) * 0.002;
    });
  }

  // ── walker: stylized villager ──────────────────────────────
  const hero = buildHero();
  const walker = hero.root, { body: heroBody, legL, legR, armL, armR } = hero;
  walker.position.copy(PLAZA).add(V(0.4, 3.6));
  scene.add(walker);
  let route = [], walkTarget = null, walkPhase = 0;

  // ── first-visit greeting: he turns to you, waves, and says hi ──
  const bubble = document.createElement('div');
  bubble.className = 'speech';
  bubble.setAttribute('role', 'status');
  bubble.innerHTML = '<b>Hi! <span class="wave" aria-hidden="true">👋</span></b><small>Welcome to my portfolio<br>Visit the houses</small>';
  container.appendChild(bubble);
  let greet = null;
  function startGreeting() {
    if (route.length || greet) return;
    greet = { t: 0 };
    flyTo(walker.position.clone().setY(0.9), mobile ? 11 : 8.5, 1.8, HOME_DIR.clone());
  }
  function endGreeting(goHome) {
    if (!greet) return;
    greet = null;
    bubble.classList.remove('show');
    armR.rotation.z = 0.12;
    if (goHome) home();
  }

  const adj = nodes.map(() => []);
  edges.forEach((e, k) => { adj[e.a].push(k); adj[e.b].push(k); });
  let walkerNode = 0, walkSpeed = 5;
  function pathBetween(from, to) {
    const dist = nodes.map(() => Infinity), prev = nodes.map(() => null), done = new Set();
    dist[from] = 0;
    for (;;) {
      let u = -1;
      for (let i = 0; i < nodes.length; i++) if (!done.has(i) && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
      if (u < 0 || u === to) break;
      done.add(u);
      for (const k of adj[u]) { const e = edges[k], v = e.a === u ? e.b : e.a, d = dist[u] + e.len; if (d < dist[v]) { dist[v] = d; prev[v] = k; } }
    }
    const chain = [];
    for (let v = to; v !== from && prev[v] != null;) { const e = edges[prev[v]], u = e.a === v ? e.b : e.a; chain.unshift({ e, from: u }); v = u; }
    const segs = chain.map(({ e, from: f }) => ({ pts: (f === e.a ? e.pts : [...e.pts].reverse()).map((p) => p.clone()), via: f === e.a ? e.b : e.a }));
    for (let k = 0; k < segs.length - 1; k++) {
      const n = segs[k].via;
      if (n === 0) continue;                     // the plaza is a real crossroads
      const door = nodes[n].door;                // another house we only pass by
      while (segs[k].pts.length > 2 && segs[k].pts[segs[k].pts.length - 1].distanceTo(door) < 2.6) segs[k].pts.pop();
      while (segs[k + 1].pts.length > 2 && segs[k + 1].pts[0].distanceTo(door) < 2.6) segs[k + 1].pts.shift();
    }
    return segs.flatMap((sg) => sg.pts);
  }
  // never cut across the plaza's well: walk around it on the plaza ring
  function aroundWell(pts) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const p = out[out.length - 1], q = pts[i], d = q.clone().sub(p), L = d.length();
      const t = L ? THREE.MathUtils.clamp(PLAZA.clone().sub(p).dot(d) / (L * L), 0, 1) : 0;
      if (L > 0.01 && p.clone().addScaledVector(d, t).distanceTo(PLAZA) < 2.6) {
        let a0 = Math.atan2(p.z - PLAZA.z, p.x - PLAZA.x), a1 = Math.atan2(q.z - PLAZA.z, q.x - PLAZA.x);
        let da = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));
        const n = Math.max(2, Math.ceil(Math.abs(da) / 0.25));
        for (let k = 1; k < n; k++) { const a = a0 + (da * k) / n; out.push(V(PLAZA.x + Math.cos(a) * 3.6, PLAZA.z + Math.sin(a) * 3.6)); }
      }
      out.push(q);
    }
    return out;
  }
  let walked = [], curFrom = 0, curTo = 0;
  function goTo(id) {
    const s = sites.find((x) => x.id === id);
    if (!s) return;
    endGreeting(false);
    const target = nodes.indexOf(s);
    let pts;
    if (walkTarget && route.length) {
      // interrupted mid-walk: either carry on to where we were heading, or turn back
      // along the path we came by, whichever is shorter. Never leave the path.
      const fwd = [...route, ...pathBetween(curTo, target)];
      const back = [...walked].reverse().concat(pathBetween(curFrom, target));
      const len = (arr) => polyLen([walker.position, ...arr]);
      pts = len(fwd) <= len(back) ? fwd : back;
      curFrom = len(fwd) <= len(back) ? curTo : curFrom;
    } else {
      pts = pathBetween(walkerNode, target);
      curFrom = walkerNode;
    }
    curTo = target;
    route = aroundWell([walker.position.clone(), ...pts, s.door.clone()]).slice(1);
    walked = [walker.position.clone()];
    walkSpeed = THREE.MathUtils.clamp(polyLen([walker.position, ...route]) / 5.5, 4.5, 12);
    walkTarget = s;
    hooks.onWalkStart?.(s);
    hooks.onHover?.(null);
    tween = null;
    follow = { dist: camera.position.distanceTo(controls.target) };
  }

  // ── camera moves ────────────────────────────────────────────
  let tween = null;
  function flyTo(target, dist, dur = 1.6, dir) {
    const d = (dir || camera.position.clone().sub(controls.target)).normalize();
    tween = { t: 0, dur, fromT: controls.target.clone(), toT: target.clone(), fromP: camera.position.clone(), toP: target.clone().addScaledVector(d, dist) };
  }
  let follow = null;   // camera trails the walking character
  controls.addEventListener('start', () => { tween = null; follow = null; endGreeting(false); });
  function focus(s, dur = 2.0) {
    const t = s.pos.clone().setY(0.8);
    if (!mobile) t.x += 3.4; else t.z += 2.6;
    flyTo(t, mobile ? 26 : 19, dur, HOME_DIR.clone());
  }
  const home = () => flyTo(HOME_TARGET.clone(), HOME_DIST, 1.6, HOME_DIR.clone());
  const zoom = (f) => {
    const dist = THREE.MathUtils.clamp(camera.position.distanceTo(controls.target) * f, controls.minDistance, controls.maxDistance);
    flyTo(controls.target.clone(), dist, 0.5);
  };

  // ── day / night ─────────────────────────────────────────────
  let nightT = 0, nightGoal = 0;
  const cA = new THREE.Color(), cB = new THREE.Color();
  const lerpC = (target, a, b, t) => target.copy(cA.set(a)).lerp(cB.set(b), t);
  const L = THREE.MathUtils.lerp;
  function applyNight(t) {
    const k = ease(t);
    lerpC(scene.background, DAY.bg, NIGHT.bg, k);
    scene.fog.color.copy(scene.background);
    lerpC(groundMat.color, DAY.ground, NIGHT.ground, k);
    lerpC(clearingMat.color, DAY.clearing, NIGHT.clearing, k);
    lerpC(waterMat.color, DAY.water, NIGHT.water, k);
    lerpC(hemi.color, DAY.hemiSky, NIGHT.hemiSky, k);
    lerpC(hemi.groundColor, DAY.hemiGround, NIGHT.hemiGround, k);
    hemi.intensity = L(DAY.hemiI, NIGHT.hemiI, k);
    lerpC(sun.color, DAY.sun, NIGHT.sun, k);
    sun.intensity = L(DAY.sunI, NIGHT.sunI, k);
    glassMat.emissiveIntensity = L(DAY.glow, NIGHT.glow, k);
    lampMat.emissiveIntensity = L(0.15, 3, k);
    fireMat.emissiveIntensity = L(1.2, 3, k);
    glowMats.forEach((m) => (m.emissiveIntensity = m.userData.baseGlow * L(0.15, 2.5, k)));
    lampLights.forEach((l) => (l.intensity = L(DAY.lamp, NIGHT.lamp, k)));
    ffMat.opacity = k * 0.95;
    cloudMat.emissiveIntensity = L(0.12, 0.02, k);
    shipNight = k;
    renderer.toneMappingExposure = L(DAY.exposure, NIGHT.exposure, k);
  }
  const setNight = (on) => { nightGoal = on ? 1 : 0; };

  // ── labels ──────────────────────────────────────────────────
  const labelLayer = document.createElement('div');
  labelLayer.className = 'labels';
  container.appendChild(labelLayer);
  const tmp = new THREE.Vector3();
  sites.forEach((s) => {
    const b = document.createElement('button');
    b.className = 'label';
    b.innerHTML = `<span class="badge">${s.badge}</span><span class="name">${s.label}</span>`;
    b.title = s.label;
    b.addEventListener('click', () => hooks.onPick?.(s.id));
    b.addEventListener('pointerenter', () => { hoverId = s.id; });
    b.addEventListener('pointerleave', () => { if (hoverId === s.id) hoverId = null; });
    labelLayer.appendChild(b);
    s.labelEl = b;
    s.compact = false;
  });
  let activeId = null, hoverId = null;
  function setActive(id) { activeId = id; sites.forEach((s) => s.labelEl.classList.toggle('active', s.id === id)); }

  // label sizes (full pill vs. badge-only), measured once fonts are ready
  const LABEL_H = 32, BADGE_W = 32, PAD = 6;
  function measureLabels() {
    sites.forEach((s) => { s.fullW = BADGE_W + 7 + 12 + s.labelEl.querySelector('.name').scrollWidth; });
  }
  measureLabels();
  document.fonts?.ready.then(measureLabels);

  // place labels nearest-first; any label that would overlap one already
  // placed collapses to its number badge (full name shows on hover)
  const placed = [];
  function layoutLabels(w, h) {
    const items = [];
    sites.forEach((s) => {
      tmp.copy(s.pos).setY(s.height + 0.5).project(camera);
      const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.2 && Math.abs(tmp.y) < 1.2;
      items.push({ s, vis, x: ((tmp.x + 1) / 2) * w, y: ((1 - tmp.y) / 2) * h, z: tmp.z });
    });
    const rank = (it) => (it.s.id === hoverId ? -3 : it.s.id === activeId ? -2 : it.z);
    items.sort((a, b) => rank(a) - rank(b));
    placed.length = 0;
    // on-screen UI (menu, zoom buttons, open info panel) counts as occupied space
    document.querySelectorAll('.hud > *, .pill-col, .panel.open').forEach((n) => {
      const b = n.getBoundingClientRect();
      if (b.width) placed.push([b.left, b.top, b.right, b.bottom]);
    });
    const hits = (r, g) => placed.some((p) => r[0] < p[2] + g && r[2] + g > p[0] && r[1] < p[3] + g && r[3] + g > p[1]);
    for (const it of items) {
      const { s } = it;
      s.labelEl.style.opacity = it.vis ? '' : '0';
      s.labelEl.style.transform = `translate(${it.x}px, ${it.y}px) translate(-50%, -100%)`;
      if (!it.vis) continue;
      const rect = (wd) => [it.x - wd / 2, it.y - LABEL_H, it.x + wd / 2, it.y];
      let compact = false;
      let r = rect(s.fullW || 120);
      if (s.id !== hoverId && s.id !== activeId && hits(r, s.compact ? PAD + 10 : PAD)) { compact = true; r = rect(BADGE_W); }
      placed.push(r);
      if (compact !== s.compact) { s.compact = compact; s.labelEl.classList.toggle('compact', compact); }
      s.labelEl.style.zIndex = s.id === hoverId ? 3 : s.id === activeId ? 2 : compact ? 0 : 1;
    }
  }

  // ── picking ─────────────────────────────────────────────────
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let downAt = null;
  const el = renderer.domElement;
  function hit(e) {
    const r = el.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(pickables, false)[0];
    if (!h) return null;
    let o = h.object; while (o && !o.userData.siteId) o = o.parent;
    return o?.userData.siteId || null;
  }
  el.addEventListener('pointerdown', (e) => (downAt = [e.clientX, e.clientY]));
  el.addEventListener('pointerleave', () => hooks.onHover?.(null));
  el.addEventListener('pointerup', (e) => {
    if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
    const id = hit(e);
    if (id) hooks.onPick?.(id);
  });
  el.addEventListener('pointermove', (e) => {
    if (e.buttons || e.pointerType !== 'mouse') return;
    const id = hit(e);
    hooks.onHover?.(id);
    if (!document.documentElement.classList.contains('has-cursor')) el.style.cursor = id ? 'pointer' : '';
  });

  // ── loop ────────────────────────────────────────────────────
  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), time = clock.elapsedTime;

    if (tween) {
      tween.t += dt / tween.dur;
      const k = ease(Math.min(tween.t, 1));
      controls.target.lerpVectors(tween.fromT, tween.toT, k);
      camera.position.lerpVectors(tween.fromP, tween.toP, k);
      if (tween.t >= 1) tween = null;
    }
    if (follow) {
      const ease1 = (rate) => 1 - Math.exp(-dt * rate);
      follow.dist += ((mobile ? 24 : 17) - follow.dist) * ease1(2.2);
      const goal = walker.position.clone().setY(0.8);
      if (route.length) goal.lerp(route[0].clone().setY(0.8), 0.15);     // look slightly ahead
      controls.target.lerp(goal, ease1(3.2));
      camera.position.copy(controls.target).addScaledVector(HOME_DIR, follow.dist);
    }
    controls.update();

    if (nightT !== nightGoal) {
      nightT = nightGoal > nightT ? Math.min(1, nightT + dt / 1.4) : Math.max(0, nightT - dt / 1.4);
      applyNight(nightT);
    }

    if (route.length) {
      const next = route[0];
      const delta = next.clone().sub(walker.position).setY(0);
      const step = walkSpeed * dt;
      if (delta.length() <= step) { walker.position.copy(next); walked.push(route.shift()); }
      else walker.position.addScaledVector(delta.normalize(), step);
      const yaw = Math.atan2(delta.x, delta.z);
      walker.rotation.y += Math.atan2(Math.sin(yaw - walker.rotation.y), Math.cos(yaw - walker.rotation.y)) * Math.min(1, dt * 12);
      walkPhase += dt * (7 + walkSpeed * 1.1);
      const sw = Math.sin(walkPhase);
      legL.rotation.x = sw * 0.7; legR.rotation.x = -sw * 0.7;
      armL.rotation.x = -sw * 0.65; armR.rotation.x = sw * 0.65;
      heroBody.position.y = Math.abs(sw) * 0.045;
      heroBody.rotation.z = sw * 0.035;
      heroBody.rotation.x = 0.06;
      if (!route.length && walkTarget) {
        const s = walkTarget; walkTarget = null; walkerNode = nodes.indexOf(s);
        legL.rotation.x = legR.rotation.x = armL.rotation.x = armR.rotation.x = 0;
        heroBody.position.y = 0; heroBody.rotation.set(0, 0, 0);
        const face = s.pos.clone().sub(walker.position);
        walker.rotation.y = Math.atan2(face.x, face.z);
        follow = null;
        focus(s, 1.2);
        hooks.onArrive?.(s);
      }
    } else {
      heroBody.position.y = Math.sin(time * 2) * 0.008;            // breathing
      armL.rotation.x = Math.sin(time * 1.6) * 0.05; armR.rotation.x = -Math.sin(time * 1.6) * 0.05;
      if (greet) {
        greet.t += dt;
        const yaw = Math.atan2(camera.position.x - walker.position.x, camera.position.z - walker.position.z);
        walker.rotation.y += Math.atan2(Math.sin(yaw - walker.rotation.y), Math.cos(yaw - walker.rotation.y)) * Math.min(1, dt * 5);
        const waving = greet.t > 1.1 && greet.t < 5.4;
        const goal = waving ? 2.55 + Math.sin(greet.t * 9) * 0.38 : 0.12;   // raise the right arm and wave
        armR.rotation.z += (goal - armR.rotation.z) * Math.min(1, dt * (waving ? 14 : 6));
        armR.rotation.x = 0;
        heroBody.rotation.z = waving ? Math.sin(greet.t * 4.5) * 0.04 : 0;
        if (greet.t > 1.2) bubble.classList.add('show');
        if (greet.t > 5.6) bubble.classList.remove('show');
        if (greet.t > 6.2) endGreeting(true);
      }
    }

    blades.forEach((b) => (b.rotation.z += dt * 0.6));
    flyAirship(dt, time);
    driftClouds(dt, time);
    foamData.forEach((f, i) => {
      f.t = (f.t + f.sp * dt) % 1;
      const p = river.getPointAt(f.t), tan = river.getTangentAt(f.t);
      dummy.position.set(p.x - tan.z * f.off, 0.08, p.z + tan.x * f.off);
      dummy.rotation.set(0, Math.atan2(tan.x, tan.z) + Math.PI / 2, 0);
      dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      foam.setMatrixAt(i, dummy.matrix);
    });
    foam.instanceMatrix.needsUpdate = true;

    if (ffMat.opacity > 0.01) {
      ffBase.forEach((f, i) => {
        ffPos[i * 3] = f.x + Math.sin(time * 0.6 + f.p) * 0.8;
        ffPos[i * 3 + 1] = f.y + Math.sin(time * 1.3 + f.p * 2) * 0.4;
        ffPos[i * 3 + 2] = f.z + Math.cos(time * 0.5 + f.p) * 0.8;
      });
      ffGeo.attributes.position.needsUpdate = true;
    }

    layoutLabels(el.clientWidth, el.clientHeight);
    if (greet) {   // keep the speech bubble just above his head
      tmp.copy(walker.position).setY(1.95).project(camera);
      bubble.style.transform = `translate(${((tmp.x + 1) / 2) * el.clientWidth}px, ${((1 - tmp.y) / 2) * el.clientHeight}px) translate(-50%, -100%)`;
    }

    renderer.render(scene, camera);
  }

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    // portrait phones: zoom in closer (sides crop slightly, visitors can pan) so houses stay readable
    HOME_DIST = TOWN_EXTENT * 3.35 * (camera.aspect >= 1.5 ? 1 : camera.aspect >= 1 ? (1.5 / camera.aspect) ** 0.85 : (1.5 ** 0.85) * (1 / camera.aspect) ** 0.5);
    scene.fog.near = HOME_DIST * 1.05; scene.fog.far = HOME_DIST * 2.4;
    controls.maxDistance = HOME_DIST * 1.35;
  }
  let framed = false;
  function frameHome() { if (framed) return; framed = true; controls.target.copy(HOME_TARGET); camera.position.copy(HOME_TARGET).addScaledVector(HOME_DIR, HOME_DIST); controls.update(); }
  new ResizeObserver(resize).observe(container);
  resize();
  frameHome();
  applyNight(0);

  let running = false;
  const start = () => { if (!running) { running = true; clock.getDelta(); renderer.setAnimationLoop(frame); } };
  const stop = () => { running = false; renderer.setAnimationLoop(null); };
  start();
  frame();

  const closeUp = (id, dist = 8, dir = [0.35, 0.9, 1]) => { const s = typeof id === 'object' ? { pos: V(id.x, id.z), facing: V(0, 1) } : id === 'walker' ? { pos: walker.position } : id === 'airship' ? { pos: airship.root.position } : sites.find((x) => x.id === id); tween = null; controls.target.copy(s.pos); if (id !== 'airship') controls.target.setY(id === 'walker' ? 0.8 : 1.2); camera.position.copy(controls.target).addScaledVector(HOME_DIR.clone().set(...(dir === 'front' ? [s.facing.x, 0.75, s.facing.z] : dir)).normalize(), dist); controls.update(); renderer.render(scene, camera); };
  const debug = () => ({ edges, nodes, footOf, pathBetween, aroundWell, PLAZA, walker, camera, controls, isWalking: () => route.length > 0 });
  return { greet: startGreeting, debug, closeUp, goTo, home, zoom, setNight, setActive, start, stop, focus: (id) => focus(sites.find((s) => s.id === id)) };
}
