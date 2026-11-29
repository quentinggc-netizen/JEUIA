import assert from 'node:assert/strict';
import fs from 'node:fs';

const manifest = JSON.parse(fs.readFileSync(new URL('../models/manifest.json', import.meta.url), 'utf8'));
assert.ok(Array.isArray(manifest) && manifest.length >= 10, 'au moins 10 modèles dans le manifest');
for (const e of manifest) {
  assert.ok(e.name && e.file && Array.isArray(e.keywords) && e.keywords.length > 0, `entrée invalide: ${JSON.stringify(e)}`);
  const p = new URL('../' + e.file, import.meta.url);
  assert.ok(fs.existsSync(p), `fichier manquant: ${e.file}`);
  assert.ok(fs.statSync(p).size > 1000, `fichier trop petit: ${e.file}`);
  assert.ok(/\.glb$/.test(e.file), `pas un .glb: ${e.file}`);
}
console.log('models manifest OK:', manifest.length, 'modèles');
