import assert from 'node:assert/strict';
import { fallbackRespond } from '../src/fallback.js';

let r = fallbackRespond("crée une forêt s'il te plaît");
assert.ok(r.actions.some((a) => a.type === 'spawn' && a.object === 'tree' && a.count > 5));
assert.ok(r.reply.length > 0);

r = fallbackRespond('fais nuit et ajoute de la pluie');
assert.ok(r.actions.some((a) => a.type === 'sky' && a.mode === 'night'));
assert.ok(r.actions.some((a) => a.type === 'weather' && a.kind === 'rain'));

r = fallbackRespond('crée une rivière et un pont');
assert.equal(r.actions.filter((a) => a.type === 'spawn').length, 2);
assert.ok(r.actions.some((a) => a.object === 'river'));
assert.ok(r.actions.some((a) => a.object === 'bridge'));

r = fallbackRespond('efface tout');
assert.deepEqual(r.actions, [{ type: 'clear' }]);

r = fallbackRespond('merci beaucoup');
assert.equal(r.actions.length, 0);

r = fallbackRespond('le soleil et la lune');
assert.ok(r.actions.some((a) => a.type === 'spawn' && a.object === 'sun'));
assert.ok(r.actions.some((a) => a.type === 'spawn' && a.object === 'moon'));
assert.ok(r.actions.some((a) => a.type === 'sky' && a.mode === 'day'));

r = fallbackRespond('bonjour, qui es-tu ?');
assert.equal(r.actions.length, 0);
assert.ok(r.reply.length > 0);

r = fallbackRespond('la mer et les montagnes, stp');
assert.ok(r.actions.some((a) => a.object === 'lake'));
assert.ok(r.actions.some((a) => a.object === 'mountain'));

r = fallbackRespond('crée une maison rouge près de moi');
let sp = r.actions.find((a) => a.type === 'spawn');
assert.equal(sp.object, 'house');
assert.equal(sp.color, '#cc3333');
assert.equal(sp.radius, 4);

r = fallbackRespond('un château au loin');
sp = r.actions.find((a) => a.type === 'spawn');
assert.equal(sp.object, 'castle');
assert.equal(sp.radius, 45);

r = fallbackRespond('crée un robot et un phare');
assert.ok(r.actions.some((a) => a.object === 'robot'));
assert.ok(r.actions.some((a) => a.object === 'lighthouse'));

r = fallbackRespond('crée un chemin entre les maisons');
assert.ok(r.actions.some((a) => a.type === 'path'));
assert.ok(r.actions.some((a) => a.type === 'spawn' && a.object === 'house'));

r = fallbackRespond('crée un habitant');
sp = r.actions.find((a) => a.type === 'spawn');
assert.equal(sp.object, 'villager');

console.log('fallback tests OK');
