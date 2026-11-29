import * as THREE from 'three';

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
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 1.4, 6), mat(0x6b4a2b));
    trunk.position.y = 0.7;
    g.add(trunk);
    const leafMat = mat(pick([0x2e7d32, 0x388e3c, 0x1b5e20]));
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.2, 7), leafMat);
    c1.position.y = 2.0;
    g.add(c1);
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1.6, 7), leafMat);
    c2.position.y = 3.1;
    g.add(c2);
    return g;
  },
  rock() {
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 0), mat(0x8a8a92));
    m.scale.set(rand(0.6, 2.2), rand(0.5, 1.6), rand(0.6, 2.2));
    m.rotation.set(rand(0, 3), rand(0, 3), 0);
    return m;
  },
  mountain() {
    return new THREE.Mesh(new THREE.ConeGeometry(rand(5, 9), rand(10, 18), 7), mat(0x6f6a63));
  },
  house() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(2, 1.6, 2), mat(pick([0xcbb89a, 0xb0a08a, 0x9aa5b1])));
    body.position.y = 0.8;
    g.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.7, 1.2, 4), mat(0x8a4b3a));
    roof.position.y = 2.2;
    roof.rotation.y = Math.PI / 4;
    g.add(roof);
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.08), mat(0x4a3226));
    door.position.set(0, 0.45, 1.01);
    g.add(door);
    return g;
  },
  flower() {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 5), mat(0x3f7d3a));
    stem.position.y = 0.3;
    g.add(stem);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 8, 6),
      mat(pick([0xff5f8f, 0xffd54f, 0xffffff, 0xb388ff, 0xff8a65]), { emissive: 0x552244, emissiveIntensity: 0.5 })
    );
    head.position.y = 0.65;
    g.add(head);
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
};

const FLOATING = new Set(['river', 'lake', 'star', 'cloud', 'bird', 'bridge']);

export class World {
  constructor(scene) {
    this.scene = scene;
    this.dynamics = new Set();
    this.weather = null;
    this.time = 0;
    this.pulseAmount = 0;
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
    scene.add(this.sunLight);
    this.moonLight = new THREE.DirectionalLight(0x9fb4ff, 0);
    this.moonLight.position.set(-60, 50, -70);
    scene.add(this.moonLight);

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
    const n = rain ? 1600 : 900;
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

  spawn(object, count = 1, radius = 15, origin) {
    const builder = BUILDERS[object];
    if (!builder) return;
    const ox = origin ? origin.x : 0;
    const oz = origin ? origin.z : 0;
    for (let i = 0; i < count; i++) {
      const obj = builder();
      const ang = rand(0, Math.PI * 2);
      const dist = rand(radius * 0.35, radius);
      obj.position.x += ox + Math.cos(ang) * dist;
      obj.position.z += oz + Math.sin(ang) * dist;
      obj.rotation.y = rand(0, Math.PI * 2);
      obj.scale.multiplyScalar(rand(0.8, 1.4));
      obj.updateMatrixWorld(true);
      if (!FLOATING.has(object)) {
        const box = new THREE.Box3().setFromObject(obj);
        obj.position.y = -box.min.y;
      }
      this.scene.add(obj);
      this._track(obj, object);
    }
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
    }
    this.dynamics.add(entry);
  }

  clearWorld() {
    for (const e of this.dynamics) this.scene.remove(e.obj);
    this.dynamics.clear();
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
          this.spawn(String(a.object || ''), Math.min(Math.max(a.count | 0, 1), 40) || 1, Number(a.radius) || 15, origin);
          break;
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

    if (this.weather) {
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

    for (const e of this.dynamics) if (e.update) e.update(dt, e);
  }
}
