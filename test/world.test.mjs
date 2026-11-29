import assert from 'node:assert/strict';
import * as THREE from 'three';
import { World } from '../src/world.js';
import { Placement } from '../src/placement.js';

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

const g = new THREE.Group();
g.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial()));
w.modelLibrary.set('duck', { wrap: g, keywords: ['duck', 'canard'], label: 'duck' });
assert.equal(w.matchModel('canard'), 'duck');
assert.equal(w.matchModel('house'), null);
w.applyActions([{ type: 'model', name: 'canard', count: 1, at: { x: 1, z: 1 } }], { x: 0, z: 0 });
const mdl = [...w.dynamics].find((e) => e.kind === 'model:duck');
assert.ok(mdl, 'model action doit spawner le modèle');
assert.ok(Math.abs(mdl.obj.position.x - 1) < 0.01);
w.applyActions([{ type: 'spawn', object: 'duck', count: 1 }], { x: 0, z: 0 });
assert.ok([...w.dynamics].filter((e) => e.kind === 'model:duck').length === 2, 'spawn doit retomber sur le modèle GLB');
assert.ok(w.modelList().includes('duck'));
w.applyActions([{ type: 'path', from: { x: 0, z: 0 }, to: { x: 5, z: 0 } }], { x: 0, z: 0 });
const p = [...w.dynamics].find((e) => e.kind === 'path');
assert.ok(p, 'action path doit créer une entrée path');
assert.ok(p.obj.children.length >= 4, 'le chemin doit avoir plusieurs segments');

w.applyActions([{ type: 'spawn', object: 'villager', count: 1 }], { x: 0, z: 0 });
const v = [...w.dynamics].find((e) => e.kind === 'villager');
assert.ok(v, 'villager doit être spawnable');
assert.ok(v.obj.userData.armL && v.obj.userData.armR, 'le villager doit avoir des bras animables');
assert.equal(typeof v.update, 'function', 'le villager doit avoir une animation idle');

w.applyActions([{ type: 'clear' }]);

w.generateLandscape();
assert.ok(w.terrain, 'le terrain doit être généré');
assert.equal(w.grid.visible, false, 'la grille du void doit être masquée');
assert.ok(w.statics.length >= 5, 'les éléments de décor instanciés doivent exister');
assert.ok([...w.dynamics].some((e) => e.kind === 'bird'), 'des oiseaux doivent voler');
w.applyActions([{ type: 'spawn', object: 'rock', count: 1, at: { x: 10, z: 10 } }], { x: 0, z: 0 });
const rk = [...w.dynamics].find((e) => e.kind === 'rock' && Math.abs(e.obj.position.x - 10) < 0.6 && Math.abs(e.obj.position.z - 10) < 0.6);
const h = w._h(10, 10);
assert.ok(rk.obj.position.y > h - 0.01 && rk.obj.position.y < h + 4, 'un objet posé doit reposer sur le terrain (base = hauteur du relief)');

w.applyActions([{ type: 'clear' }]);
assert.equal(w.dynamics.size, 0);

const pl = new Placement(scene, w);
const inst = w.makeFromAction({ type: 'spawn', object: 'rock' });
assert.ok(inst && typeof inst.make === 'function', 'makeFromAction doit fournir une factory');
pl.begin(inst);
assert.ok(pl.active, 'le fantôme doit être actif');
const cam = new THREE.PerspectiveCamera(70, 1, 0.1, 100);
cam.position.set(0, 10, 0);
cam.lookAt(0, 0, -5);
cam.updateMatrixWorld();
pl.update(cam);
assert.ok(pl.active.obj.position.z < 0, 'le fantôme doit suivre la visée au sol');
pl.rotate(1);
assert.ok(pl.yaw > 0, 'Q/E doit orienter le fantôme');
pl.confirm();
assert.ok([...w.dynamics].some((e) => e.kind === 'rock'), 'confirmer ajoute l’objet au monde');

const inst2 = w.makeFromAction({ type: 'spawn', object: 'tree' });
pl.begin(inst2);
pl.cancel();
assert.ok(![...w.dynamics].some((e) => e.kind === 'tree'), 'annuler ne place rien');

const w2 = new World(new THREE.Scene());
w2.spawn('house', 1, 0, { x: 0, z: 0 }, { at: { x: 5, z: 0 } });
w2.spawn('tree', 1, 0, { x: 0, z: 0 }, { at: { x: 9, z: 0 } });
w2.spawn('rock', 1, 0, { x: 0, z: 0 }, { at: { x: -6, z: 0 } });
w2.spawn('villager', 1, 0, { x: 0, z: 0 }, { at: { x: 0, z: 0 } });
w2.spawn('villager_f', 1, 0, { x: 0, z: 0 }, { at: { x: 2, z: 0 } });
let maleSurvived = false;
for (let i = 0; i < 4000 && !maleSurvived; i++) {
  w2.update(0.1);
  maleSurvived = [...w2.dynamics].some((e) => e.kind === 'villager' && e.ai?.state === 'survived' && !e.ai.child);
}
const kinds2 = [...w2.dynamics].map((e) => e.kind);
const vills2 = [...w2.dynamics].filter((e) => e.kind === 'villager' || e.kind === 'villager_f');
const vMale = vills2.find((e) => e.kind === 'villager' && e.ai?.state === 'survived' && !e.ai.child);
const vFem = vills2.find((e) => e.kind === 'villager_f' && e.ai?.state === 'live' && !e.ai.child);
assert.ok(maleSurvived && vMale, 'l’habitant mâle adulte doit survivre (maison + arbre)');
assert.ok(vFem, 'l’habitante adulte doit s’installer (live)');
assert.equal(vFem?.ai?.wood || 0, 0, 'la femme ne doit PAS couper de bois');
for (let i = 0; i < 3000; i++) w2.update(0.1);
assert.ok(kinds2.includes('well'), 'le puits doit être construit');
assert.ok(kinds2.includes('garden'), 'le jardin doit être construit');
const well = [...w2.dynamics].find((e) => e.kind === 'well');
const house = [...w2.dynamics].find((e) => e.kind === 'house');
assert.ok(Math.abs(well.obj.position.x - (house.obj.position.x + 3.5)) < 0.6, 'le puits doit être à côté de la maison, pas dessus');
const pop2 = [...w2.dynamics].filter((e) => e.kind === 'villager' || e.kind === 'villager_f').length;
assert.ok(pop2 >= 4, `reproduction : population >= 4 (obtenu ${pop2})`);

// limites de création joueur
const w4 = new World(new THREE.Scene());
assert.equal(w4.allowPlayerAction({ type: 'spawn', object: 'villager' }).ok, true);
assert.equal(w4.allowPlayerAction({ type: 'spawn', object: 'villager' }).ok, false, 'limite : 1 habitant');
assert.equal(w4.allowPlayerAction({ type: 'spawn', object: 'villager_f' }).ok, true);
assert.equal(w4.allowPlayerAction({ type: 'spawn', object: 'house' }).ok, true);
assert.equal(w4.allowPlayerAction({ type: 'spawn', object: 'house' }).ok, false, 'limite : 1 maison');
assert.equal(w4.allowPlayerAction({ type: 'spawn', object: 'tree' }).ok, true);
assert.equal(w4.allowPlayerAction({ type: 'spawn', object: 'tree' }).ok, false, 'limite : 1 arbre');
assert.equal(w4.allowPlayerAction({ type: 'spawn', object: 'rock' }).ok, true, 'les rochers restent illimités');

// croissance du village : enfant grandi fonde une 2e maison, pierre -> chemin, événement village
const w5 = new World(new THREE.Scene());
w5.spawn('house', 1, 0, { x: 0, z: 0 }, { at: { x: 5, z: 0 } });
w5.spawn('tree', 1, 0, { x: 0, z: 0 }, { at: { x: 9, z: 0 } });
w5.spawn('rock', 1, 0, { x: 0, z: 0 }, { at: { x: -6, z: 0 } });
w5.spawn('villager', 1, 0, { x: 0, z: 0 }, { at: { x: 0, z: 0 } });
w5.spawn('villager_f', 1, 0, { x: 0, z: 0 }, { at: { x: 2, z: 0 } });
for (let i = 0; i < 4500; i++) w5.update(0.1);
assert.ok(w5.villageInfo().houses >= 2, `un adulte grandi doit fonder une 2e maison (maisons: ${w5.villageInfo().houses})`);
assert.ok(w5.villageInfo().pop >= 4, `population en croissance (pop: ${w5.villageInfo().pop})`);
assert.ok(w5.woodStock > 0 && w5.stoneMined > 0, 'bois et pierre récoltés en autonomie');
assert.ok(w5.villageInfo().pop <= 12, 'plafond de population respecté');
assert.ok([...w5.dynamics].some((e) => e.kind === 'path'), 'un chemin de pierre doit relier les maisons');
assert.equal(w5.villageEvent(), true, 'événement village OK avec une maison');
assert.ok(w5.villageDeveloped);
const w6 = new World(new THREE.Scene());
assert.equal(w6.villageEvent(), false, 'sans maison, pas de village');

const w3 = new World(new THREE.Scene());
w3.spawn('villager', 1, 0, { x: 0, z: 0 }, { at: { x: 0, z: 0 } });
let deathMsg = false;
w3.onVillagerEvent = (m) => { if (m.includes('💀')) deathMsg = true; };
for (let i = 0; i < 1400; i++) w3.update(0.1);
const v3 = [...w3.dynamics].find((e) => e.kind === 'villager');
assert.ok(v3.ai.dead, 'sans maison, l’habitant doit mourir (~120s)');
assert.ok(deathMsg, 'un événement de mort doit être émis');
assert.ok(w3.villagerStatus().alive === false);

console.log('world tests OK');
