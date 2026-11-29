import assert from 'node:assert/strict';
import { detectMicrophone, requestMicPermission, createRecognizer } from '../src/mic.js';

let r = await detectMicrophone(undefined);
assert.equal(r.available, false);

r = await detectMicrophone({ enumerateDevices: async () => [{ kind: 'videoinput' }, { kind: 'audiooutput' }] });
assert.equal(r.available, false);
assert.match(r.reason, /aucun micro/);

r = await detectMicrophone({
  enumerateDevices: async () => [
    { kind: 'audioinput', label: 'Micro USB' },
    { kind: 'audioinput', label: '' },
  ],
});
assert.equal(r.available, true);
assert.equal(r.devices[0], 'Micro USB');
assert.match(r.devices[1], /permission/);

assert.equal(await requestMicPermission(undefined), false);
assert.equal(await requestMicPermission({ getUserMedia: async () => { throw new Error('denied'); } }), false);
assert.equal(await requestMicPermission({ getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }) }), true);

assert.equal(createRecognizer(), null);

console.log('mic tests OK');
