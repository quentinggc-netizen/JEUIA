import * as THREE from 'three';

export class Placement {
  constructor(scene, world) {
    this.scene = scene;
    this.world = world;
    this.active = null;
    this.raycaster = new THREE.Raycaster();
    this.yaw = 0;
  }

  begin(inst) {
    this.cancel();
    const obj = inst.make();
    obj.rotation.y = 0;
    this.yaw = 0;
    obj.traverse((m) => {
      if (!m.isMesh) return;
      if (Array.isArray(m.material)) {
        m.material = m.material.map((x) => x.clone());
      } else {
        m.material = m.material.clone();
      }
      const arr = Array.isArray(m.material) ? m.material : [m.material];
      for (const mm of arr) {
        mm.transparent = true;
        mm.opacity = 0.45;
        mm.depthWrite = false;
      }
    });
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.7, 0.85, 28),
      new THREE.MeshBasicMaterial({ color: 0x66ffee, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    this.scene.add(ring);
    this.active = { inst, obj, ring };
  }

  update(camera) {
    const a = this.active;
    if (!a) return;
    this.raycaster.setFromCamera({ x: 0, y: 0 }, camera);
    let point = null;
    if (this.world.terrain) {
      const hits = this.raycaster.intersectObject(this.world.terrain, false);
      if (hits.length) point = hits[0].point;
    }
    if (!point) {
      const o = this.raycaster.ray.origin;
      const d = this.raycaster.ray.direction;
      if (Math.abs(d.y) > 1e-4) {
        const t = -o.y / d.y;
        if (t > 0) point = o.clone().addScaledVector(d, t);
      }
    }
    if (!point) return;
    const groundY = this.world.terrain ? this.world._h(point.x, point.z) : point.y;
    a.obj.position.set(point.x, groundY, point.z);
    a.obj.rotation.y = this.yaw;
    a.ring.position.set(point.x, groundY + 0.06, point.z);
  }

  rotate(dir) {
    if (this.active) this.yaw += dir * (Math.PI / 12);
  }

  confirm() {
    const a = this.active;
    if (!a) return false;
    a.obj.traverse((m) => {
      if (!m.isMesh) return;
      const arr = Array.isArray(m.material) ? m.material : [m.material];
      for (const mm of arr) {
        mm.transparent = false;
        mm.opacity = 1;
        mm.depthWrite = true;
      }
    });
    this.scene.remove(a.ring);
    this.active = null;
    this.world._placeAt(a.obj, a.inst.kind, a.inst.opts, a.inst.lib);
    return true;
  }

  cancel() {
    const a = this.active;
    if (!a) return;
    this.scene.remove(a.obj);
    this.scene.remove(a.ring);
    this.world._dispose(a.obj);
    this.active = null;
  }
}
