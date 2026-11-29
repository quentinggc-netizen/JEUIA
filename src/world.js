import * as THREE from 'three';
import { GLTFLoader } from '../lib/jsm/loaders/GLTFLoader.js';
import { clone as skeletonClone } from '../lib/jsm/utils/SkeletonUtils.js';

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const SKY_MODES = {
  night: { bg: 0x04050d, fog: 0x04050d, hemi: 0.35, stars: 1.0, sun: 0.0, sunColor: 0xffffff, moon: 0.8 },
  day: { bg: 0x8fbde8, fog: 0x9cc3e8, hemi: 1.1, stars: 0.0, sun: 2.4, sunColor: 0xfff4e0, moon: 0.0 },
  dawn: { bg: 0x4a3560, fog: 0x4a3560, hemi: 0.6, stars: 0.25, sun: 0.9, sunColor: 0xffb0c0, moon: 0.25 },
  dusk: { bg: 0x5a2b1e, fog: 0x5a2b1e, hemi: 0.55, stars: 0.2, sun: 1.3, sunColor: 0xff8844, moon: 0.15 },
};

const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, metalness: 0.05, ...opts });

const BUILDERS = {
  tree() {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 1.6, 7), mat(0x6b4a2b));
    trunk.position.y = 0.8;
    g.add(trunk);
    const leafMat = mat(pick([0x2e7d32, 0x388e3c, 0x1b5e20, 0x4caf50]));
    for (const [x, y, z, r] of [[0, 2.2, 0, 1.15], [0.55, 1.8, 0.2, 0.8], [-0.5, 1.85, -0.25, 0.75], [0.1, 2.85, -0.3, 0.7]]) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafMat);
      b.position.set(x, y, z);
      g.add(b);
    }
    return g;
  },
  rock() {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat(0x8a8a92));
    m.scale.set(rand(0.6, 2.2), rand(0.5, 1.6), rand(0.6, 2.2));
    m.rotation.set(rand(0, 3), rand(0, 3), 0);
    return m;
  },
  mountain() {
    const g = new THREE.Group();
    const h = rand(10, 18);
    const base = new THREE.Mesh(new THREE.ConeGeometry(rand(5, 9), h, 7), mat(0x6f6a63));
    base.position.y = h / 2;
    g.add(base);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(rand(1.6, 2.6), h * 0.3, 7), mat(0xe8ecf2, { roughness: 0.6 }));
    cap.position.y = h - h * 0.15;
    g.add(cap);
    return g;
  },
  house() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 2), mat(pick([0xcbb89a, 0xb0a08a, 0x9aa5b1, 0xc9a227])));
    body.position.y = 0.9;
    g.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.8, 1.3, 4), mat(0x8a4b3a));
    roof.position.y = 2.45;
    roof.rotation.y = Math.PI / 4;
    g.add(roof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.95, 0.08), mat(0x4a3226));
    door.position.set(-0.5, 0.48, 1.01);
    g.add(door);
    const winMat = new THREE.MeshStandardMaterial({ color: 0xffe9a8, emissive: 0xffca66, emissiveIntensity: 0.9 });
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.45, 0.06), winMat);
    win.position.set(0.5, 1.15, 1.01);
    g.add(win);
    return g;
  },
  flower() {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.7, 5), mat(0x3f7d3a));
    stem.position.y = 0.35;
    g.add(stem);
    const petalMat = mat(pick([0xff5f8f, 0xffffff, 0xb388ff, 0xff8a65]), { emissive: 0x552244, emissiveIntensity: 0.5 });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), petalMat);
      p.position.set(Math.cos(a) * 0.13, 0.75, Math.sin(a) * 0.13);
      g.add(p);
    }
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), mat(0xffd54f, { emissive: 0xaa7711, emissiveIntensity: 0.6 }));
    center.position.y = 0.75;
    g.add(center);
    return g;
  },
  river() {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(5, 40),
      new THREE.MeshStandardMaterial({ color: 0x2a6fd4, roughness: 0.3, metalness: 0.1, emissive: 0x0a2a66, emissiveIntensity: 0.5 })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.05;
    return m;
  },
  lake() {
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(rand(5, 9), 24),
      new THREE.MeshStandardMaterial({ color: 0x2a6fd4, roughness: 0.25, emissive: 0x0a2a66, emissiveIntensity: 0.5 })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.04;
    return m;
  },
  star() {
    const n = 250;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = rand(250, 500);
      const th = rand(0, Math.PI * 2);
      const ph = rand(0.05, Math.PI / 2);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph);
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
  },
  moon() {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.SphereGeometry(4, 24, 16), new THREE.MeshStandardMaterial({ color: 0xe8e8f0, emissive: 0xbfc4d8, emissiveIntensity: 0.9 }));
    m.position.set(70, 60, -90);
    g.add(m);
    const l = new THREE.PointLight(0x9fb4ff, 300, 600, 1.8);
    l.position.copy(m.position);
    g.add(l);
    return g;
  },
  sun() {
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe066 }));
    m.position.set(50, 70, -60);
    g.add(m);
    const l = new THREE.PointLight(0xffd9a0, 800, 900, 1.6);
    l.position.copy(m.position);
    g.add(l);
    return g;
  },
  cloud() {
    const g = new THREE.Group();
    const cm = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, roughness: 1 });
    for (let i = 0; i < 4; i++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(rand(1.5, 3), 10, 8), cm);
      s.position.set(rand(-3, 3), rand(-0.4, 0.4), rand(-1.5, 1.5));
      s.scale.y = 0.5;
      g.add(s);
    }
    g.position.y = rand(14, 24);
    return g;
  },
  bird() {
    const g = new THREE.Group();
    const bm = mat(0x1a1a22);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.18), bm);
    g.add(body);
    const wl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.22), bm);
    wl.position.set(0, 0.02, 0.18);
    g.add(wl);
    const wr = wl.clone();
    wr.position.z = -0.18;
    g.add(wr);
    g.position.y = rand(8, 16);
    return g;
  },
  animal() {
    const g = new THREE.Group();
    const am = mat(pick([0x7a7a82, 0x6b5a4a, 0x9a9a9a]));
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.7, 0.55), am);
    body.position.y = 0.75;
    g.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.5, 0.5), am);
    head.position.set(0.85, 1.0, 0);
    g.add(head);
    for (const [x, z] of [[0.5, 0.2], [0.5, -0.2], [-0.5, 0.2], [-0.5, -0.2]]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.45, 5), am);
      leg.position.set(x, 0.22, z);
      g.add(leg);
    }
    return g;
  },
  fire() {
    const g = new THREE.Group();
    const l = new THREE.PointLight(0xff6a22, 60, 18, 2);
    l.position.y = 0.8;
    g.add(l);
    const n = 60;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = rand(-0.3, 0.3);
      pos[i * 3 + 1] = rand(0, 2);
      pos[i * 3 + 2] = rand(-0.3, 0.3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffa040, size: 0.18, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.add(pts);
    g.userData.particles = pts;
    const logs = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.8, 6), mat(0x4a2f1d));
    logs.rotation.z = Math.PI / 2;
    logs.position.y = 0.12;
    g.add(logs);
    return g;
  },
  pyramid() {
    const m = new THREE.Mesh(new THREE.ConeGeometry(7, 9, 4), mat(0xcbb37a));
    m.rotation.y = Math.PI / 4;
    return m;
  },
  column() {
    const g = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 5.5, 10), mat(0xb8b8c0));
    shaft.position.y = 2.75;
    g.add(shaft);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 1.1), mat(0xc8c8d0));
    cap.position.y = 5.6;
    g.add(cap);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 1.2), mat(0xc8c8d0));
    base.position.y = 0.15;
    g.add(base);
    return g;
  },
  statue() {
    const g = new THREE.Group();
    const sm = mat(0x9a9aa2);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.4, 1.4), sm);
    base.position.y = 0.2;
    g.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 2.2, 8), sm);
    body.position.y = 1.5;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), sm);
    head.position.y = 2.9;
    g.add(head);
    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.6, 0.18), sm);
    armL.position.set(-0.6, 1.7, 0);
    armL.rotation.z = 0.3;
    g.add(armL);
    const armR = armL.clone();
    armR.position.x = 0.6;
    armR.rotation.z = -0.3;
    g.add(armR);
    return g;
  },
  bridge() {
    const g = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.3, 12), mat(0x7a5c3e));
    deck.position.y = 0.6;
    g.add(deck);
    for (const x of [1.0, -1.0]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.8, 12), mat(0x5e452e));
      rail.position.set(x, 1.1, 0);
      g.add(rail);
    }
    return g;
  },
  castle() {
    const g = new THREE.Group();
    const wallMat = mat(0x9a9aa2);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 2), wallMat);
    wall.position.y = 1.5;
    g.add(wall);
    for (const x of [-3, 3]) {
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1, 4.5, 8), wallMat);
      t.position.set(x, 2.25, 0);
      g.add(t);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.2, 8), mat(0x5a5a66));
      cap.position.set(x, 5.1, 0);
      g.add(cap);
    }
    const gate = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, 0.2), mat(0x2c2c34));
    gate.position.set(0, 0.9, 1.01);
    g.add(gate);
    return g;
  },
  windmill() {
    const g = new THREE.Group();
    const tower = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 6, 8), mat(0xb8a888));
    tower.position.y = 3;
    g.add(tower);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.4, 1.4, 8), mat(0x7a4a3a));
    roof.position.y = 6.7;
    g.add(roof);
    const blades = new THREE.Group();
    const bm = mat(0xe8e0cc);
    for (let i = 0; i < 4; i++) {
      const holder = new THREE.Group();
      holder.rotation.z = (i / 4) * Math.PI * 2;
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 0.08), bm);
      b.position.y = 1.7;
      holder.add(b);
      blades.add(holder);
    }
    blades.position.set(0, 5.2, 1.7);
    g.add(blades);
    g.userData.blades = blades;
    return g;
  },
  lighthouse() {
    const g = new THREE.Group();
    const w1 = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.1, 2, 12), mat(0xf0f0f0));
    w1.position.y = 1;
    g.add(w1);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 2, 12), mat(0xcc3333));
    r.position.y = 3;
    g.add(r);
    const w2 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.75, 2, 12), mat(0xf0f0f0));
    w2.position.y = 5;
    g.add(w2);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1, 12), mat(0x333340));
    top.position.y = 6.5;
    g.add(top);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffee88, emissive: 0xffdd55, emissiveIntensity: 1.6 }));
    lamp.position.y = 6.5;
    g.add(lamp);
    const l = new THREE.PointLight(0xffdd88, 40, 30, 1.8);
    l.position.y = 6.5;
    g.add(l);
    return g;
  },
  fountain() {
    const g = new THREE.Group();
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.4, 0.5, 16), mat(0x8a8a92));
    basin.position.y = 0.25;
    g.add(basin);
    const water = new THREE.Mesh(new THREE.CircleGeometry(2.0, 20), new THREE.MeshStandardMaterial({ color: 0x2a6fd4, roughness: 0.2, emissive: 0x0a2a66, emissiveIntensity: 0.6 }));
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.52;
    g.add(water);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 1.6, 8), mat(0x9a9aa2));
    col.position.y = 1.3;
    g.add(col);
    const top = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), mat(0x2a6fd4, { emissive: 0x0a2a66, emissiveIntensity: 0.8 }));
    top.position.y = 2.2;
    g.add(top);
    return g;
  },
  boat() {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 3), mat(0x7a5c3e));
    hull.position.y = 0.25;
    g.add(hull);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), mat(0x5e452e));
    mast.position.set(0, 1.5, 0);
    g.add(mast);
    const sail = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.8, 4), new THREE.MeshStandardMaterial({ color: 0xf5f0e0, side: THREE.DoubleSide }));
    sail.scale.z = 0.12;
    sail.position.set(0, 1.6, 0.1);
    sail.rotation.y = Math.PI / 4;
    g.add(sail);
    return g;
  },
  lamppost() {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 8), mat(0x2c2c34));
    pole.position.y = 1.7;
    g.add(pole);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffeeaa, emissive: 0xffd966, emissiveIntensity: 1.8 }));
    lamp.position.y = 3.5;
    g.add(lamp);
    const l = new THREE.PointLight(0xffd966, 30, 20, 1.8);
    l.position.y = 3.5;
    g.add(l);
    return g;
  },
  robot() {
    const g = new THREE.Group();
    const bm = mat(0x8a93a8, { metalness: 0.6, roughness: 0.4 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.1, 0.5), bm);
    body.position.y = 1.0;
    g.add(body);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 0.5), bm);
    head.position.y = 1.85;
    g.add(head);
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x66ffee, emissive: 0x2affcc, emissiveIntensity: 2 });
    for (const ex of [-0.15, 0.15]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), eyeMat);
      eye.position.set(ex, 1.88, 0.26);
      g.add(eye);
    }
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.35, 5), bm);
    ant.position.set(0, 2.25, 0);
    g.add(ant);
    for (const ax of [-0.55, 0.55]) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.8, 0.18), bm);
      arm.position.set(ax, 1.0, 0);
      g.add(arm);
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.45, 0.22), bm);
      leg.position.set(ax * 0.8, 0.22, 0);
      g.add(leg);
    }
    return g;
  },
  rocket() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 2.6, 12), mat(0xd8dde6, { metalness: 0.5, roughness: 0.35 }));
    body.position.y = 1.3;
    g.add(body);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.0, 12), mat(0xcc3333));
    nose.position.y = 3.1;
    g.add(nose);
    const win = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), new THREE.MeshStandardMaterial({ color: 0x88ccff, emissive: 0x3388cc, emissiveIntensity: 1.2 }));
    win.position.set(0, 1.8, 0.42);
    g.add(win);
    for (let i = 0; i < 3; i++) {
      const holder = new THREE.Group();
      holder.rotation.y = (i / 3) * Math.PI * 2;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.5), mat(0xcc3333));
      fin.position.set(0.45, 0.45, 0);
      holder.add(fin);
      g.add(holder);
    }
    return g;
  },
  villager() {
    const g = new THREE.Group();
    const skin = mat(pick([0xe8b88a, 0xc98d5e, 0x8a5a3b, 0xf0c8a0]));
    const shirt = mat(pick([0x4a6fa5, 0x7a4a3a, 0x4a7a5a, 0x8a5a8a, 0xb0a080]));
    const pants = mat(pick([0x3a3a44, 0x5a4a3a, 0x2f3b2f]));
    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.55, 6), pants);
    legL.position.set(-0.12, 0.275, 0);
    g.add(legL);
    const legR = legL.clone();
    legR.position.x = 0.12;
    g.add(legR);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.65, 0.3), shirt);
    torso.position.y = 0.875;
    g.add(torso);
    const armGeo = new THREE.BoxGeometry(0.12, 0.5, 0.12);
    armGeo.translate(0, -0.2, 0);
    const armL = new THREE.Mesh(armGeo, shirt);
    armL.position.set(-0.32, 1.15, 0);
    g.add(armL);
    const armR = new THREE.Mesh(armGeo, shirt);
    armR.position.set(0.32, 1.15, 0);
    g.add(armR);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), skin);
    head.position.y = 1.45;
    g.add(head);
    const eyeMat = mat(0x222228);
    for (const ex of [-0.07, 0.07]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), eyeMat);
      eye.position.set(ex, 1.48, 0.17);
      g.add(eye);
    }
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.18, 8), mat(pick([0x6b4a2b, 0x8a3a3a, 0x3a5a3a])));
    hat.position.y = 1.66;
    g.add(hat);
    g.userData.armL = armL;
    g.userData.armR = armR;
    return g;
  },
  well() {
    const g = new THREE.Group();
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.9, 0.9, 12), mat(0x8a8a92));
    wall.position.y = 0.45;
    g.add(wall);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.7, 12), new THREE.MeshStandardMaterial({ color: 0x2a6fd4, roughness: 0.2, emissive: 0x0a2a66, emissiveIntensity: 0.6 }));
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.75;
    g.add(water);
    for (const x of [-0.8, 0.8]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 6), mat(0x6b4a2b));
      post.position.set(x, 0.8, 0);
      g.add(post);
    }
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.6, 4), mat(0x8a4b3a));
    roof.position.y = 1.9;
    roof.rotation.y = Math.PI / 4;
    g.add(roof);
    return g;
  },
  garden() {
    const g = new THREE.Group();
    const soil = new THREE.Mesh(new THREE.BoxGeometry(3, 0.1, 3), mat(0x5a4632));
    soil.position.y = 0.05;
    g.add(soil);
    for (let i = 0; i < 6; i++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), mat(pick([0xff5f8f, 0xffd54f, 0xb388ff])));
      f.position.set(rand(-1.2, 1.2), 0.18, rand(-1.2, 1.2));
      g.add(f);
    }
    const fenceMat = mat(0x7a5c3e);
    for (const [x, z, ry] of [[0, -1.6, 0], [0, 1.6, 0], [-1.6, 0, Math.PI / 2], [1.6, 0, Math.PI / 2]]) {
      const fence = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.5, 0.08), fenceMat);
      fence.position.set(x, 0.25, z);
      fence.rotation.y = ry;
      g.add(fence);
    }
    return g;
  },
  villager_f() {
    const g = new THREE.Group();
    const skin = mat(pick([0xe8b88a, 0xc98d5e, 0xf0c8a0]));
    const dress = mat(pick([0xa54a6f, 0x4a7a5a, 0x6f5aa5, 0xb0763a]));
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 8), dress);
    skirt.position.y = 0.55;
    g.add(skirt);
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.5, 0.28), dress);
    torso.position.y = 1.05;
    g.add(torso);
    const armGeo = new THREE.BoxGeometry(0.11, 0.45, 0.11);
    armGeo.translate(0, -0.18, 0);
    const armL = new THREE.Mesh(armGeo, dress);
    armL.position.set(-0.29, 1.25, 0);
    g.add(armL);
    const armR = new THREE.Mesh(armGeo, dress);
    armR.position.set(0.29, 1.25, 0);
    g.add(armR);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), skin);
    head.position.y = 1.5;
    g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 8), mat(pick([0x3a2a1a, 0x6b4a2b, 0xd8b060])));
    hair.position.set(0, 1.56, -0.05);
    g.add(hair);
    const eyeMat = mat(0x222228);
    for (const ex of [-0.07, 0.07]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), eyeMat);
      eye.position.set(ex, 1.52, 0.16);
      g.add(eye);
    }
    g.userData.armL = armL;
    g.userData.armR = armR;
    return g;
  },
  bench() {
    const g = new THREE.Group();
    const wm = mat(0x7a5c3e);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.12, 0.5), wm);
    seat.position.y = 0.5;
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.1), wm);
    back.position.set(0, 0.85, -0.22);
    g.add(back);
    for (const x of [-0.65, 0.65]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.45), mat(0x4a3a28));
      leg.position.set(x, 0.25, 0);
      g.add(leg);
    }
    return g;
  },
};

const FLOATING = new Set(['river', 'lake', 'star', 'cloud', 'bird', 'bridge', 'path']);

function tint(obj, color) {
  obj.traverse((m) => {
    if (m.isMesh && m.material && m.material.color) {
      m.material = m.material.clone();
      m.material.color.set(color);
    }
  });
}

function compose(parts) {
  const g = new THREE.Group();
  for (const p of parts) {
    const shape = String(p.shape || 'box').toLowerCase();
    const s = Array.isArray(p.size) ? p.size : [1];
    let geo;
    if (shape === 'sphere') geo = new THREE.SphereGeometry(s[0] || 1, 12, 8);
    else if (shape === 'icosa') geo = new THREE.IcosahedronGeometry(s[0] || 1, 0);
    else if (shape === 'cyl') geo = new THREE.CylinderGeometry(s[0] ?? 0.5, s[1] ?? s[0] ?? 0.5, s[2] ?? 1, 10);
    else if (shape === 'cone') geo = new THREE.ConeGeometry(s[0] ?? 1, s[1] ?? 2, 8);
    else geo = new THREE.BoxGeometry(s[0] ?? 1, s[1] ?? 1, s[2] ?? 1);
    const color = typeof p.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.color) ? p.color : 0x9aa0a8;
    const m = new THREE.Mesh(geo, mat(color));
    const pos = Array.isArray(p.pos) ? p.pos : [0, 0, 0];
    m.position.set(pos[0] || 0, pos[1] || 0, pos[2] || 0);
    const rot = Array.isArray(p.rot) ? p.rot : [0, 0, 0];
    m.rotation.set(rot[0] || 0, rot[1] || 0, rot[2] || 0);
    g.add(m);
  }
  return g;
}

export class World {
  constructor(scene) {
    this.scene = scene;
    this.dynamics = new Set();
    this.weather = null;
    this.time = 0;
    this.pulseAmount = 0;
    this.modelLibrary = new Map();
    this.statics = [];
    this.terrain = null;
    this._h = () => 0;
    this.woodStock = 0;
    this.stoneStock = 0;
    this.villageDeveloped = false;
    this.builtPaths = new Set();
    this.growTimer = 60;
    this.playerPlaced = {};
    this.popCap = 12;
    this.houseCap = 8;
    this.stoneMined = 0;
    this.rockTimer = 0;
    this._env();
    this._orb();
    this.setSky('night');
  }

  _env() {
    const scene = this.scene;
    scene.fog = new THREE.FogExp2(0x04050d, 0.01);
    this.hemi = new THREE.HemisphereLight(0x8899ff, 0x0a0a12, 0.35);
    scene.add(this.hemi);
    this.sunLight = new THREE.DirectionalLight(0xffffff, 0);
    this.sunLight.position.set(50, 80, -40);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    Object.assign(this.sunLight.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 1, far: 400 });
    scene.add(this.sunLight);
    this.moonLight = new THREE.DirectionalLight(0x9fb4ff, 0);
    this.moonLight.position.set(-60, 50, -70);
    this.moonLight.castShadow = true;
    this.moonLight.shadow.mapSize.set(1024, 1024);
    Object.assign(this.moonLight.shadow.camera, { left: -90, right: 90, top: 90, bottom: -90, near: 1, far: 400 });
    scene.add(this.moonLight);

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000), new THREE.ShadowMaterial({ opacity: 0.35 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const starN = 2500;
    const pos = new Float32Array(starN * 3);
    for (let i = 0; i < starN; i++) {
      const r = rand(400, 900);
      const th = rand(0, Math.PI * 2);
      const ph = Math.acos(rand(-1, 1));
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = Math.abs(r * Math.cos(ph)) * 0.9 + 5;
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.starMat = new THREE.PointsMaterial({ color: 0xcfe0ff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 1, depthWrite: false });
    this.stars = new THREE.Points(geo, this.starMat);
    scene.add(this.stars);

    const grid = new THREE.GridHelper(400, 80, 0x2affcc, 0x14523f);
    grid.material.transparent = true;
    grid.material.opacity = 0.35;
    scene.add(grid);
    this.grid = grid;
  }

  _orb() {
    const g = new THREE.Group();
    this.orbCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.8, 1),
      new THREE.MeshStandardMaterial({ color: 0x66ffee, emissive: 0x2affcc, emissiveIntensity: 1.4, flatShading: true })
    );
    g.add(this.orbCore);
    const n = 350;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = rand(1.2, 2.4);
      const th = rand(0, Math.PI * 2);
      const ph = Math.acos(rand(-1, 1));
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph);
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.orbHalo = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0x66ffee, size: 0.06, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.add(this.orbHalo);
    this.orbLight = new THREE.PointLight(0x66ffee, 90, 80, 1.8);
    g.add(this.orbLight);
    g.position.set(0, 2.2, -4);
    this.scene.add(g);
    this.orb = g;
  }

  pulse() {
    this.pulseAmount = 1;
  }

  setSky(mode) {
    const s = SKY_MODES[mode] || SKY_MODES.night;
    this.skyMode = SKY_MODES[mode] ? mode : 'night';
    this.scene.background = new THREE.Color(s.bg);
    this.scene.fog.color.setHex(s.fog);
    this.hemi.intensity = s.hemi;
    this.starMat.opacity = s.stars;
    this.sunLight.intensity = s.sun;
    this.sunLight.color.setHex(s.sunColor);
    this.moonLight.intensity = s.moon;
  }

  setWeather(kind) {
    this._clearWeather();
    if (!kind || kind === 'clear') return;
    const rain = kind === 'rain';
    const n = rain ? 1000 : 600;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = rand(-40, 40);
      pos[i * 3 + 1] = rand(0, 40);
      pos[i * 3 + 2] = rand(-40, 40);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: rain ? 0x88aaff : 0xffffff, size: rain ? 0.09 : 0.14, transparent: true, opacity: rain ? 0.7 : 0.9, depthWrite: false });
    const pts = new THREE.Points(geo, pm);
    this.scene.add(pts);
    this.weather = { pts, kind, speed: rain ? 22 : 4 };
  }

  _clearWeather() {
    if (this.weather) {
      this.scene.remove(this.weather.pts);
      this.weather = null;
    }
  }

  setFog(d) {
    this.scene.fog.density = Math.min(Math.max(Number(d) || 0, 0), 0.2);
  }

  async loadModels(manifest) {
    const loader = new GLTFLoader();
    await Promise.all((manifest || []).map(async (entry) => {
      try {
        const gltf = await loader.loadAsync(entry.file);
        const scene = gltf.scene;
        const box = new THREE.Box3().setFromObject(scene);
        const size = box.getSize(new THREE.Vector3());
        const s = (entry.size || 3) / Math.max(size.x, size.y, size.z, 0.001);
        scene.scale.setScalar(s);
        const wrap = new THREE.Group();
        wrap.add(scene);
        const box2 = new THREE.Box3().setFromObject(wrap);
        const c = box2.getCenter(new THREE.Vector3());
        wrap.position.set(-c.x, -box2.min.y, -c.z);
        this.modelLibrary.set(entry.name, { wrap, keywords: entry.keywords || [], label: entry.name, clips: gltf.animations || [], wander: !!entry.wander });
      } catch (err) {
        console.warn('échec chargement modèle', entry.name, err?.message || err);
      }
    }));
  }

  modelList() {
    return [...this.modelLibrary.values()].map((m) => `${m.label} [${m.keywords.join(', ')}]`).join('; ');
  }

  matchModel(query) {
    const q = String(query || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (!q) return null;
    for (const [name, m] of this.modelLibrary) {
      if (name === q) return name;
    }
    for (const [name, m] of this.modelLibrary) {
      if (m.keywords.some((k) => q.includes(k))) return name;
    }
    return null;
  }

  static parseOpts(a) {
    const opts = {};
    if (a && typeof a.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(a.color)) opts.color = a.color;
    if (a && typeof a.scale === 'number') opts.scale = a.scale;
    if (a && a.at && typeof a.at === 'object') opts.at = { x: Number(a.at.x) || 0, z: Number(a.at.z) || 0 };
    return opts;
  }

  makeFromAction(a) {
    const opts = World.parseOpts(a);
    if (a.type === 'model') {
      const libName = this.matchModel(String(a.name || a.object || ''));
      if (!libName) return null;
      const lib = this.modelLibrary.get(libName);
      return { kind: 'model:' + libName, lib, opts, make: () => skeletonClone(lib.wrap) };
    }
    if (a.type === 'build') {
      const parts = Array.isArray(a.parts) ? a.parts.filter((p) => p && typeof p === 'object').slice(0, 60) : [];
      if (!parts.length) return null;
      return { kind: 'custom', opts, make: () => compose(parts) };
    }
    const object = String(a.object || '');
    if (this.modelLibrary.size) {
      const m = this.matchModel(object);
      if (m) {
        const lib = this.modelLibrary.get(m);
        return { kind: 'model:' + m, lib, opts, make: () => skeletonClone(lib.wrap) };
      }
    }
    const builder = BUILDERS[object];
    if (!builder) return null;
    return { kind: object, opts, make: () => builder() };
  }

  _position(obj, origin, radius, opts) {
    const ox = origin ? origin.x : 0;
    const oz = origin ? origin.z : 0;
    if (opts.at && typeof opts.at.x === 'number') {
      obj.position.x = ox + opts.at.x;
      obj.position.z = oz + (typeof opts.at.z === 'number' ? opts.at.z : 0);
    } else {
      const ang = rand(0, Math.PI * 2);
      const dist = rand(radius * 0.35, radius);
      obj.position.x = ox + Math.cos(ang) * dist;
      obj.position.z = oz + Math.sin(ang) * dist;
    }
    obj.rotation.y = rand(0, Math.PI * 2);
  }

  spawn(object, count = 1, radius = 15, origin, opts = {}) {
    const inst = this.makeFromAction({ type: 'spawn', object, ...opts });
    if (!inst) return;
    for (let i = 0; i < count; i++) {
      const obj = inst.make();
      this._position(obj, origin, radius, inst.opts);
      this._placeAt(obj, inst.kind, inst.opts, inst.lib);
    }
  }

  spawnModel(name, count = 1, radius = 15, origin, opts = {}) {
    const inst = this.makeFromAction({ type: 'model', name, ...opts });
    if (!inst) return false;
    for (let i = 0; i < count; i++) {
      const obj = inst.make();
      this._position(obj, origin, radius, inst.opts);
      this._placeAt(obj, inst.kind, inst.opts, inst.lib);
    }
    return true;
  }

  spawnParts(parts, count = 1, radius = 15, origin, opts = {}) {
    const inst = this.makeFromAction({ type: 'build', parts, ...opts });
    if (!inst) return;
    for (let i = 0; i < count; i++) {
      const obj = inst.make();
      this._position(obj, origin, radius, inst.opts);
      this._placeAt(obj, inst.kind, inst.opts, inst.lib);
    }
  }

  _placeAt(obj, kind, opts = {}, lib = null) {
    const s = typeof opts.scale === 'number' ? Math.min(Math.max(opts.scale, 0.2), 5) : rand(0.8, 1.4);
    obj.scale.multiplyScalar(s);
    if (opts.color) tint(obj, opts.color);
    obj.traverse((m) => {
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    obj.position.y = 0;
    obj.updateMatrixWorld(true);
    if (!FLOATING.has(kind)) {
      const box = new THREE.Box3().setFromObject(obj);
      obj.position.y = -box.min.y + (this.terrain ? this._h(obj.position.x, obj.position.z) : 0);
    }
    this.scene.add(obj);
    const entry = this._track(obj, kind);
    if (lib && lib.clips && lib.clips.length) {
      const mixer = new THREE.AnimationMixer(obj);
      const clip = lib.wander
        ? lib.clips.find((c) => /walk|run|gallop|trot/i.test(c.name)) || lib.clips[0]
        : lib.clips.find((c) => /idle|stand|breath/i.test(c.name)) || lib.clips[0];
      mixer.clipAction(clip).play();
      entry.mixer = mixer;
    }
    if (lib && lib.wander) {
      entry.home = obj.position.clone();
      entry.update = (dt, e) => {
        e.t = (e.t || 0) + dt;
        if (e.t > 5) {
          e.t = 0;
          e.tx = e.home.x + rand(-7, 7);
          e.tz = e.home.z + rand(-7, 7);
        }
        const dx = (e.tx ?? e.home.x) - e.obj.position.x;
        const dz = (e.tz ?? e.home.z) - e.obj.position.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.6) {
          e.obj.position.x += (dx / d) * dt * 1.4;
          e.obj.position.z += (dz / d) * dt * 1.4;
          e.obj.position.y = this.terrain ? this._h(e.obj.position.x, e.obj.position.z) : 0;
          e.obj.rotation.y = Math.atan2(dx, dz);
        }
      };
    }
    if (this.dynamics.size > 300) {
      const oldest = this.dynamics.values().next().value;
      this.scene.remove(oldest.obj);
      this._dispose(oldest.obj);
      this.dynamics.delete(oldest);
    }
    return entry;
  }

  _dispose(obj) {
    obj.traverse((m) => {
      if (m.geometry) m.geometry.dispose();
      if (m.material) {
        for (const mm of Array.isArray(m.material) ? m.material : [m.material]) {
          if (mm.map) mm.map.dispose();
          mm.dispose();
        }
      }
    });
  }

  _track(obj, kind) {
    const entry = { obj, kind, t: rand(0, 100) };
    if (kind === 'cloud') {
      entry.update = (dt, e) => {
        e.obj.position.x += dt * 0.6;
        if (e.obj.position.x > 80) e.obj.position.x = -80;
      };
    } else if (kind === 'bird') {
      entry.orbitR = rand(10, 26);
      entry.h = obj.position.y;
      entry.speed = rand(0.4, 0.9);
      entry.update = (dt, e) => {
        e.t += dt * e.speed;
        e.obj.position.x = Math.cos(e.t) * e.orbitR;
        e.obj.position.z = Math.sin(e.t) * e.orbitR;
        e.obj.position.y = e.h + Math.sin(e.t * 3) * 0.5;
        e.obj.rotation.y = -e.t;
      };
    } else if (kind === 'animal') {
      entry.update = (dt, e) => {
        e.t += dt;
        if (e.t > 4) {
          e.t = 0;
          e.tx = rand(-15, 15);
          e.tz = rand(-15, 15);
        }
        const dx = (e.tx ?? 0) - e.obj.position.x;
        const dz = (e.tz ?? 0) - e.obj.position.z;
        const d = Math.hypot(dx, dz);
        if (d > 0.5) {
          e.obj.position.x += (dx / d) * dt * 1.2;
          e.obj.position.z += (dz / d) * dt * 1.2;
          e.obj.position.y = this.terrain ? this._h(e.obj.position.x, e.obj.position.z) : 0;
          e.obj.rotation.y = Math.atan2(dx, dz);
        }
      };
    } else if (kind === 'fire') {
      const pts = obj.userData.particles;
      entry.update = (dt, e) => {
        const p = pts.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          let y = p.getY(i) + dt * rand(1.5, 3);
          if (y > 2.2) y = 0;
          p.setY(i, y);
          p.setX(i, p.getX(i) + Math.sin(e.t * 5 + i) * dt * 0.2);
        }
        p.needsUpdate = true;
      };
    } else if (kind === 'star') {
      entry.update = (dt, e) => {
        e.obj.rotation.y += dt * 0.01;
      };
    } else if (kind === 'windmill') {
      entry.update = (dt, e) => {
        if (e.obj.userData.blades) e.obj.userData.blades.rotation.z += dt * 1.5;
      };
    } else if (kind === 'villager' || kind === 'villager_f') {
      entry.baseY = obj.position.y;
      entry.home = obj.position.clone();
      entry.ai = { gender: kind === 'villager_f' ? 'f' : 'm', state: 'wander', wood: 0, stone: 0, timeLeft: 120, dead: false, t: 0, wellBuilt: false, gardenBuilt: false, child: false, age: 0, lifespan: rand(240, 360), housePlan: 0 };
      entry.update = (dt, e) => this._villagerAI(e, dt);
    }
    this.dynamics.add(entry);
    return entry;
  }

  clearWorld() {
    for (const e of this.dynamics) {
      this.scene.remove(e.obj);
      this._dispose(e.obj);
    }
    this.dynamics.clear();
  }

  generateLandscape() {
    if (this.terrain) return;
    this.setSky('day');
    this.setWeather('clear');
    if (this.grid) this.grid.visible = false;
    this._h = (x, z) =>
      Math.sin(x * 0.02) * Math.cos(z * 0.023) * 3 +
      Math.sin(x * 0.07 + z * 0.05) * 1.2 +
      Math.sin(x * 0.15 + z * 0.11) * 0.3;

    const geo = new THREE.PlaneGeometry(500, 500, 100, 100);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = this._h(x, z);
      pos.setY(i, h);
      const t = Math.min(1, Math.max(0, (h + 4.5) / 9));
      colors[i * 3] = 0.16 + 0.10 * t;
      colors[i * 3 + 1] = 0.40 + 0.24 * t;
      colors[i * 3 + 2] = 0.15 + 0.07 * t;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const terrain = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
    terrain.receiveShadow = true;
    this.scene.add(terrain);
    this.terrain = terrain;
    this.statics.push(terrain);

    const treePts = this._scatterPositions(130, 220, 10);
    this._scatterAt(new THREE.CylinderGeometry(0.14, 0.24, 1.5, 6), mat(0x6b4a2b), treePts, 0.75, true);
    this._scatterAt(new THREE.IcosahedronGeometry(1.25, 1), mat(0x2e7d32), treePts, 2.4, true);
    this._scatterAt(new THREE.DodecahedronGeometry(0.8, 0), mat(0x8a8a92), this._scatterPositions(40, 220, 8), 0.3, false);
    this._scatterAt(new THREE.SphereGeometry(0.12, 6, 5), mat(0xffd54f), this._scatterPositions(90, 220, 6), 0.25, false);
    this._scatterAt(new THREE.ConeGeometry(0.09, 0.35, 5), mat(0x4caf50), this._scatterPositions(500, 220, 4), 0.15, false);
    for (let i = 0; i < 5; i++) this.spawn('bird', 1, 30, { x: 0, z: 0 });
    for (let i = 0; i < 12; i++) this.spawn('rock', 1, 200, { x: 0, z: 0 });
  }

  _scatterPositions(count, area, minR) {
    const pts = [];
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const d = minR + Math.sqrt(Math.random()) * (area - minR);
      pts.push({ x: Math.cos(a) * d, z: Math.sin(a) * d, s: rand(0.8, 1.4), rot: rand(0, Math.PI * 2) });
    }
    return pts;
  }

  _scatterAt(geo, material, pts, yOff, castShadow) {
    const im = new THREE.InstancedMesh(geo, material, pts.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    pts.forEach((p, i) => {
      q.setFromAxisAngle(up, p.rot);
      m.compose(new THREE.Vector3(p.x, this._h(p.x, p.z) + yOff, p.z), q, new THREE.Vector3(p.s, p.s, p.s));
      im.setMatrixAt(i, m);
    });
    im.castShadow = !!castShadow;
    im.receiveShadow = true;
    this.scene.add(im);
    this.statics.push(im);
    return im;
  }

  _makeAxe() {
    const g = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), mat(0x6b4a2b));
    handle.rotation.z = Math.PI / 2;
    g.add(handle);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.16, 0.22), mat(0xb8c0cc, { metalness: 0.7, roughness: 0.3 }));
    head.position.x = 0.28;
    g.add(head);
    return g;
  }

  _villagerAI(e, dt) {
    const ai = e.ai;
    const obj = e.obj;
    if (!ai) return;
    if (ai.dead) {
      obj.rotation.x = Math.min(Math.PI / 2, obj.rotation.x + dt * 2);
      return;
    }
    ai.age = (ai.age || 0) + dt;
    if (ai.age > (ai.lifespan || 300)) {
      ai.dead = true;
      tint(obj, 0x555560);
      this.onVillagerEvent?.('💀 Un habitant est mort de vieillesse.');
      return;
    }
    if (ai.child && ai.age > 60) {
      ai.child = false;
      obj.scale.setScalar(1);
      ai.housePlan = 30;
      this.onVillagerEvent?.("🧒 Un enfant a grandi : il devient adulte.");
    }
    if (!ai.child && ai.housePlan > 0) {
      ai.housePlan -= dt;
      if (ai.housePlan <= 0) {
        ai.housePlan = -1;
        this.foundHouse();
      }
    }
    ai.timeLeft -= dt;
    if (ai.timeLeft <= 0) {
      ai.dead = true;
      tint(obj, 0x555560);
      this.onVillagerEvent?.("💀 L'habitant n'a trouvé ni abri ni nourriture… il s'effondre au bout de 2 minutes.");
      return;
    }
    ai.t += dt;
    if (obj.userData.armL) {
      const busy = ai.state === 'chop' || ai.state === 'mine';
      const swing = busy ? Math.sin(ai.t * 14) * 0.9 : Math.sin(ai.t * 2) * 0.18;
      obj.userData.armL.rotation.z = 0.15 + swing;
      obj.userData.armR.rotation.z = -0.15 - swing;
    }
    const speed = ai.state === 'wander' ? 1.4 : 2.6;
    const moveTo = (tx, tz, arriveDist = 0.8) => {
      const dx = tx - obj.position.x;
      const dz = tz - obj.position.z;
      const d = Math.hypot(dx, dz);
      if (d < arriveDist) return true;
      obj.position.x += (dx / d) * speed * dt;
      obj.position.z += (dz / d) * speed * dt;
      obj.rotation.y = Math.atan2(dx, dz);
      return false;
    };
    const wanderAround = (cx, cz, r) => {
      if (ai.t > 5 || ai.tx === undefined) {
        ai.t = 0;
        ai.tx = cx + rand(-r, r);
        ai.tz = cz + rand(-r, r);
      }
      moveTo(ai.tx, ai.tz, 1.2);
    };
    const house = [...this.dynamics].find((x) => x.kind === 'house' || x.kind === 'model:house');
    const canGather = ai.gender === 'm' && !ai.child;
    const tree = canGather ? [...this.dynamics].find((x) => x.kind === 'tree' && !x.chopped) : null;
    const rock = canGather ? [...this.dynamics].find((x) => x.kind === 'rock' && !x.depleted) : null;

    switch (ai.state) {
      case 'wander':
        if (house) {
          ai.state = ai.gender === 'f' ? 'go_house_f' : 'go_house';
          this.onVillagerEvent?.("L'habitant" + (ai.gender === 'f' ? 'e' : '') + " aperçoit une maison et s'y dirige.");
        } else wanderAround(e.home?.x ?? obj.position.x, e.home?.z ?? obj.position.z, 7);
        break;
      case 'go_house':
        if (!canGather) { ai.state = 'go_house_f'; break; }
        if (house && moveTo(house.obj.position.x, house.obj.position.z)) {
          ai.state = 'take_axe';
          ai.t = 0;
        } else if (!house) ai.state = 'wander';
        break;
      case 'go_house_f':
        if (house && moveTo(house.obj.position.x + 1.5, house.obj.position.z + 1.5)) {
          ai.state = 'live';
          ai.timeLeft = Infinity;
          this.onVillagerEvent?.("Elle s'installe dans la maison.");
        } else if (!house) ai.state = 'wander';
        break;
      case 'take_axe':
        if (!ai.axe) {
          ai.axe = this._makeAxe();
          obj.add(ai.axe);
          ai.axe.position.set(0.32, 0.75, 0.15);
          this.onVillagerEvent?.('Il prend une hache. Seuls les hommes coupent du bois ou récoltent la pierre.');
        }
        if (ai.t > 1.5) ai.state = 'go_tree';
        break;
      case 'go_tree':
        if (!canGather) { ai.state = 'wander'; break; }
        if (!tree) { ai.state = house ? 'go_house' : 'wander'; break; }
        if (moveTo(tree.obj.position.x + 1.2, tree.obj.position.z)) {
          ai.state = 'chop';
          ai.t = 0;
        }
        break;
      case 'chop': {
        if (!canGather || !tree || tree.chopped) { ai.state = 'go_tree'; break; }
        tree.shake = 1;
        tree.obj.rotation.z = Math.sin(ai.t * 25) * 0.06;
        if (ai.t > 1.2) {
          ai.t = 0;
          ai.wood++;
          this.woodStock++;
          this.onVillagerEvent?.(`Il coupe du bois… (bois : ${ai.wood})`);
          tree.chops = (tree.chops || 0) + 1;
          if (tree.chops >= 4) {
            tree.chopped = true;
            this.scene.remove(tree.obj);
            this.dynamics.delete(tree);
            this._dispose(tree.obj);
            this.onVillagerEvent?.("L'arbre tombe.");
          }
          if (ai.wood >= 2 && !ai.wellBuilt) ai.state = 'build_well';
          else if (ai.wood >= 4 && ai.wellBuilt && !ai.gardenBuilt) ai.state = 'build_garden';
          else ai.state = 'go_tree';
        }
        break;
      }
      case 'go_rock':
        if (!canGather || !rock || rock.depleted) { ai.state = 'survived'; break; }
        if (moveTo(rock.obj.position.x + 1.2, rock.obj.position.z)) {
          ai.state = 'mine';
          ai.t = 0;
        }
        break;
      case 'mine': {
        if (!canGather || !rock || rock.depleted) { ai.state = 'survived'; break; }
        rock.shake = 1;
        rock.obj.rotation.z = Math.sin(ai.t * 25) * 0.05;
        if (ai.t > 1.2) {
          ai.t = 0;
          ai.stone++;
          this.stoneStock++;
          this.stoneMined++;
          this.onVillagerEvent?.(`Il récolte de la pierre… (pierre : ${ai.stone})`);
          rock.chops = (rock.chops || 0) + 1;
          if (rock.chops >= 4) {
            rock.depleted = true;
            this.scene.remove(rock.obj);
            this.dynamics.delete(rock);
            this._dispose(rock.obj);
          }
          ai.state = 'survived';
        }
        break;
      }
      case 'build_well': {
        if (!house) { ai.state = 'wander'; break; }
        const p = house.obj.position;
        this.spawn('well', 1, 0.5, { x: 0, z: 0 }, { at: { x: p.x + 3.5, z: p.z } });
        ai.wellBuilt = true;
        this.onVillagerEvent?.('Avec le bois, il construit un puits à côté de la maison.');
        ai.state = ai.wood >= 4 ? 'build_garden' : 'go_tree';
        break;
      }
      case 'build_garden': {
        if (!house) { ai.state = 'wander'; break; }
        const p = house.obj.position;
        this.spawn('garden', 1, 0.5, { x: 0, z: 0 }, { at: { x: p.x, z: p.z + 3.8 } });
        ai.gardenBuilt = true;
        ai.state = 'survived';
        ai.timeLeft = Infinity;
        this.onVillagerEvent?.("🌱 Il aménage un jardin à côté de la maison. L'habitant SURVIT !");
        break;
      }
      case 'survived':
      case 'live': {
        const p = house ? house.obj.position : e.home;
        ai.mineCd = (ai.mineCd || 0) + dt;
        if (canGather && rock && ai.state === 'survived' && ai.mineCd > 8) {
          ai.mineCd = 0;
          ai.state = 'go_rock';
          break;
        }
        wanderAround(p.x, p.z, 4);
        break;
      }
      case 'enter_house': {
        if (!house) { ai.state = ai.gender === 'f' ? 'live' : 'survived'; break; }
        moveTo(house.obj.position.x, house.obj.position.z, 0.9);
        break;
      }
    }
    obj.position.y = (this.terrain ? this._h(obj.position.x, obj.position.z) : 0) + Math.abs(Math.sin(ai.t * 2)) * 0.04;
  }

  _checkReproduction(dt) {
    const pop = [...this.dynamics].filter((e) => (e.kind === 'villager' || e.kind === 'villager_f') && e.ai && !e.ai.dead).length;
    if (pop >= this.popCap) return;
    const houses = [...this.dynamics].filter((e) => e.kind === 'house' || e.kind === 'model:house');
    const adults = [...this.dynamics].filter((e) => (e.kind === 'villager' || e.kind === 'villager_f') && e.ai && !e.ai.dead && !e.ai.child);
    for (const h of houses) {
      h.reproCd = (h.reproCd ?? 20) - dt;
      if (h.reproCd > 0) continue;
      const nearby = adults.filter((v) => Math.hypot(v.obj.position.x - h.obj.position.x, v.obj.position.z - h.obj.position.z) < 12);
      const hasM = nearby.some((v) => v.ai.gender === 'm');
      const hasF = nearby.some((v) => v.ai.gender === 'f');
      if (!hasM || !hasF) continue;
      h.reproCd = 45;
      for (let i = 0; i < 2; i++) {
        const ck = Math.random() < 0.5 ? 'villager' : 'villager_f';
        this.spawn(ck, 1, 1, { x: 0, z: 0 }, { at: { x: h.obj.position.x + 1.5 + i, z: h.obj.position.z + 1.5 }, scale: 0.55 });
      }
      const kids = [...this.dynamics].filter((e) => e.kind === 'villager' || e.kind === 'villager_f').slice(-2);
      for (const c of kids) {
        if (c.ai) {
          c.ai.child = true;
          c.ai.timeLeft = Infinity;
          c.ai.age = 0;
          c.ai.lifespan = rand(240, 360);
        }
      }
      this.onVillagerEvent?.('👶👶 Deux enfants naissent dans la maison !');
    }
  }

  _pathKey(a, b) {
    return [a, b].map((p) => `${p.x.toFixed(0)},${p.z.toFixed(0)}`).sort().join('|');
  }

  _checkVillage(dt) {
    const houses = [...this.dynamics].filter((e) => e.kind === 'house' || e.kind === 'model:house');
    if (houses.length >= 2 && this.stoneStock >= 2) {
      let built = false;
      for (let i = 0; i < houses.length && !built; i++) {
        for (let j = i + 1; j < houses.length && !built; j++) {
          const key = this._pathKey(houses[i].obj.position, houses[j].obj.position);
          if (!this.builtPaths.has(key)) {
            this.builtPaths.add(key);
            this.stoneStock -= 2;
            this.applyActions([{ type: 'path', from: { x: houses[i].obj.position.x, z: houses[i].obj.position.z }, to: { x: houses[j].obj.position.x, z: houses[j].obj.position.z } }], { x: 0, z: 0 });
            this.onVillagerEvent?.('🛤️ La pierre récoltée sert à relier les maisons par un chemin !');
            built = true;
          }
        }
      }
    }
    this.rockTimer += dt;
    if (this.rockTimer > 20) {
      this.rockTimer = 0;
      const rocks = [...this.dynamics].filter((e) => e.kind === 'rock' && !e.depleted);
      if (rocks.length < 4) this.spawn('rock', 1, 200, { x: 0, z: 0 });
    }
    if (this.villageDeveloped) {
      this.growTimer = (this.growTimer ?? 60) - dt;
      if (this.growTimer <= 0) {
        if (houses.length < this.houseCap) {
          this.foundHouse();
          this.onVillagerEvent?.('📈 Le village se développe…');
        }
        this.growTimer = 60;
      }
    }
  }

  foundHouse() {
    const houses = [...this.dynamics].filter((e) => e.kind === 'house' || e.kind === 'model:house');
    if (!houses.length || houses.length >= this.houseCap) return false;
    const h = pick(houses);
    const a = rand(0, Math.PI * 2);
    const d = rand(8, 12);
    const x = h.obj.position.x + Math.cos(a) * d;
    const z = h.obj.position.z + Math.sin(a) * d;
    this.spawn('house', 1, 0.5, { x: 0, z: 0 }, { at: { x, z } });
    this.onVillagerEvent?.('🏠 Une nouvelle maison est fondée !');
    return true;
  }

  villageEvent() {
    const houses = [...this.dynamics].filter((e) => e.kind === 'house' || e.kind === 'model:house');
    if (!houses.length) {
      this.onVillagerEvent?.("Il faut d'abord une maison pour fonder un village.");
      return false;
    }
    this.villageDeveloped = true;
    this.growTimer = 30;
    this.foundHouse();
    this.onVillagerEvent?.('🎉 Événement déclenché par le joueur : le village va se développer tout seul !');
    return true;
  }

  playerLimits() {
    return { villager: 1, villager_f: 1, house: 1, tree: 1 };
  }

  allowPlayerAction(a) {
    const inst = this.makeFromAction(a);
    if (!inst) return { ok: true, kind: null };
    let kind = inst.kind.startsWith('model:') ? inst.kind.slice(6) : inst.kind;
    const limits = this.playerLimits();
    if (limits[kind] !== undefined) {
      this.playerPlaced = this.playerPlaced || {};
      if ((this.playerPlaced[kind] || 0) >= limits[kind]) return { ok: false, kind };
      this.playerPlaced[kind] = (this.playerPlaced[kind] || 0) + 1;
    }
    return { ok: true, kind };
  }

  villageInfo() {
    const vs = [...this.dynamics].filter((e) => e.kind === 'villager' || e.kind === 'villager_f');
    const houses = [...this.dynamics].filter((e) => e.kind === 'house' || e.kind === 'model:house');
    return { pop: vs.filter((e) => !e.ai?.dead).length, houses: houses.length };
  }

  villagerStatus() {
    const vs = [...this.dynamics].filter((e) => (e.kind === 'villager' || e.kind === 'villager_f') && e.ai);
    if (!vs.length) return null;
    const alive = vs.filter((e) => !e.ai.dead);
    const timeLeft = alive.length ? Math.min(...alive.map((e) => e.ai.timeLeft)) : 0;
    return {
      count: vs.length,
      states: vs.map((e) => (e.ai.dead ? '💀' : e.ai.state)).join('/'),
      wood: vs.reduce((s, e) => s + (e.ai.wood || 0), 0),
      stone: vs.reduce((s, e) => s + (e.ai.stone || 0), 0),
      timeLeft: Number.isFinite(timeLeft) ? timeLeft : Infinity,
      alive: alive.length > 0,
      child: !!this.childBorn,
    };
  }

  describeState() {
    const counts = {};
    const samples = {};
    for (const e of this.dynamics) {
      counts[e.kind] = (counts[e.kind] || 0) + 1;
      if (!samples[e.kind]) samples[e.kind] = [];
      if (samples[e.kind].length < 4) samples[e.kind].push(`(${e.obj.position.x.toFixed(0)},${e.obj.position.z.toFixed(0)})`);
    }
    const objStr = Object.entries(counts)
      .map(([k, c]) => `${c} ${k} ${samples[k].join(' ')}`)
      .join(' ; ') || 'aucun objet';
    return `ciel=${this.skyMode || 'night'}; météo=${this.weather ? this.weather.kind : 'clair'}; objets: ${objStr}`;
  }

  applyActions(actions, origin) {
    for (const a of actions || []) {
      if (!a || typeof a !== 'object') continue;
      switch (a.type) {
        case 'spawn':
          this.spawn(String(a.object || ''), Math.min(Math.max(a.count | 0, 1), 40) || 1, Number(a.radius) || 15, origin, World.parseOpts(a));
          break;
        case 'model':
          this.spawnModel(String(a.name || a.object || ''), Math.min(Math.max(a.count | 0, 1), 20) || 1, Number(a.radius) || 15, origin, World.parseOpts(a));
          break;
        case 'path': {
          const f = a.from && typeof a.from === 'object' ? a.from : { x: -6, z: 0 };
          const t = a.to && typeof a.to === 'object' ? a.to : { x: 6, z: 0 };
          const fx = Number(f.x) || 0;
          const fz = Number(f.z) || 0;
          const tx = Number(t.x) || 0;
          const tz = Number(t.z) || 0;
          const dx = tx - fx;
          const dz = tz - fz;
          const len = Math.hypot(dx, dz);
          if (len < 0.5) break;
          const g = new THREE.Group();
          const roadColor = typeof a.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(a.color) ? a.color : 0x3a3a44;
          const roadMat = mat(roadColor, { roughness: 1 });
          const n = Math.max(1, Math.ceil(len / 1.2));
          for (let i = 0; i < n; i++) {
            const seg = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 1.3), roadMat);
            const f = i / n;
            seg.position.set(fx + dx * f, 0.05, fz + dz * f);
            seg.rotation.y = Math.atan2(dx, dz);
            g.add(seg);
          }
          g.position.x = origin ? origin.x : 0;
          g.position.z = origin ? origin.z : 0;
          this._placeAt(g, 'path', {});
          break;
        }
        case 'build': {
          const parts = Array.isArray(a.parts) ? a.parts.filter((p) => p && typeof p === 'object').slice(0, 60) : [];
          if (parts.length) this.spawnParts(parts, Math.min(Math.max(a.count | 0, 1), 10) || 1, Number(a.radius) || 10, origin, World.parseOpts(a));
          break;
        }
        case 'sky':
          this.setSky(String(a.mode || 'night'));
          break;
        case 'weather':
          this.setWeather(String(a.kind || 'clear'));
          break;
        case 'fog':
          this.setFog(Number(a.density) || 0);
          break;
        case 'clear':
          this.clearWorld();
          break;
      }
    }
  }

  update(dt) {
    this.time += dt;
    this.orb.position.y = 2.2 + Math.sin(this.time * 1.2) * 0.15;
    this.orbHalo.rotation.y += dt * 0.4;
    this.orbCore.rotation.y += dt * 0.6;
    this.pulseAmount = Math.max(0, this.pulseAmount - dt * 1.5);
    const s = 1 + this.pulseAmount * 0.35 + Math.sin(this.time * 2.5) * 0.03;
    this.orbCore.scale.setScalar(s);
    this.orbLight.intensity = 90 + this.pulseAmount * 90 + Math.sin(this.time * 7) * 5;
    this.stars.rotation.y += dt * 0.004;

    if (this.weather && (!this.lowSpec || (this.frameNo = (this.frameNo || 0) + 1) % 3 === 0)) {
      const p = this.weather.pts.geometry.attributes.position;
      const sp = this.weather.speed;
      for (let i = 0; i < p.count; i++) {
        let y = p.getY(i) - sp * dt;
        if (y < 0) {
          y = 40;
          p.setX(i, rand(-40, 40));
          p.setZ(i, rand(-40, 40));
        }
        if (this.weather.kind === 'snow') p.setX(i, p.getX(i) + Math.sin(this.time + i) * dt * 0.8);
        p.setY(i, y);
      }
      p.needsUpdate = true;
    }

    for (const e of this.dynamics) {
      if (e.update) e.update(dt, e);
      if (e.mixer) e.mixer.update(dt);
    }
    this._checkReproduction(dt);
    this._checkVillage(dt);
  }
}
