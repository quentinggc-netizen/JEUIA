import assert from 'node:assert/strict';
import * as THREE from 'three';
import { World } from '../src/world.js';

const scene = new THREE.Scene();
const w = new World(scene);

w.applyActions([{ type: 'spawn', object: 'tree', count: 2, at: { x: 3, z: -2 }, color: '#ff0000', scale: 2 }], { x: 0, z: 0 });
let entries = [...w.dynamics];
assert.equal(entries.length, 2);
assert.ok(Math.abs(entries[0].obj.position.x - 3) < 0.01);
assert.ok(Math.abs(entries[0].obj.position.z + 2) < 0.01);
let foundRed = false;
entries[0].obj.traverse((m) => {
  if (m.isMesh && m.material.color && m.material.color.getHex() === 0xff0000) foundRed = true;
});
assert.ok(foundRed, 'la couleur #ff0000 doit être appliquée');

assert.match(w.describeState(), /tree/);
w.applyActions([{ type: 'sky', mode: 'day' }]);
assert.match(w.describeState(), /ciel=day/);

w.applyActions([{ type: 'build', parts: [
  { shape: 'box', size: [2, 1, 2], pos: [0, 0.5, 0], color: '#00ff00' },
  { shape: 'cone', size: [1, 1], pos: [0, 1.5, 0] },
], at: { x: 5, z: 5 } }], { x: 0, z: 0 });
entries = [...w.dynamics];
const custom = entries.find((e) => e.kind === 'custom');
assert.ok(custom, 'le build doit créer une entrée custom');
assert.ok(Math.abs(custom.obj.position.x - 5) < 0.01);
assert.ok(Math.abs(custom.obj.position.z - 5) < 0.01);
let foundGreen = false;
custom.obj.traverse((m) => {
  if (m.isMesh && m.material.color && m.material.color.getHex() === 0x00ff00) foundGreen = true;
});
assert.ok(foundGreen, 'la partie box doit être verte');

w.applyActions([{ type: 'clear' }]);
assert.equal(w.dynamics.size, 0);
assert.match(w.describeState(), /aucun objet/);

console.log('world tests OK');
