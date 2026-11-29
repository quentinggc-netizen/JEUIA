import assert from 'node:assert/strict';
import { parseLLMReply, contentToText, Entity } from '../src/entity.js';

assert.equal(contentToText('texte'), 'texte');
assert.equal(contentToText([{ type: 'text', text: 'Salut ' }, { type: 'text', text: 'toi' }]), 'Salut toi');
assert.equal(contentToText([{ type: 'text', text: '{"reply":"ok","actions":[]}' }]), '{"reply":"ok","actions":[]}');
assert.equal(contentToText(null), '');
assert.equal(contentToText(undefined), '');

let r = parseLLMReply('```json\n{"reply":"Salut","actions":[{"type":"spawn","object":"tree","count":5}]}\n```');
assert.equal(r.reply, 'Salut');
assert.equal(r.actions.length, 1);
assert.equal(r.actions[0].object, 'tree');

r = parseLLMReply('{"reply":"ok","actions":[{"type":"sky","mode":"night"},{"invalide":true},null]}');
assert.equal(r.actions.length, 1);
assert.equal(r.actions[0].mode, 'night');

r = parseLLMReply('Je ne peux pas créer ça.');
assert.equal(r.reply, 'Je ne peux pas créer ça.');
assert.equal(r.actions.length, 0);

r = parseLLMReply('texte avant {"reply":"trouvé","actions":[]} texte après');
assert.equal(r.reply, 'trouvé');

r = parseLLMReply('');
assert.equal(r.actions.length, 0);
assert.ok(r.reply.length > 0);

r = parseLLMReply('{"actions":[{"type":"clear"}]}');
assert.equal(r.actions.length, 1);

r = parseLLMReply('{"reply":[{"content":"Salut"},{"content":"toi"}],"actions":[{"type":"spawn","object":"rock","count":3}]}');
assert.equal(r.reply, 'Salut toi');
assert.equal(r.actions.length, 1);
assert.equal(r.actions[0].object, 'rock');

r = parseLLMReply('[{"type":"spawn","object":"tree","count":4},{"type":"sky","mode":"day"}]');
assert.equal(r.actions.length, 2);
assert.notEqual(r.reply, '(l\'entité reste silencieuse)');

r = parseLLMReply('{"reply":[{"foo":1},{"bar":2}],"actions":[{"type":"spawn","object":"house"}]}');
assert.equal(r.actions.length, 1);
assert.ok(r.reply.length > 0);
assert.ok(!r.reply.includes('[object Object]'));

r = parseLLMReply('{"reply":{"content":"imbriqué"},"actions":[]}');
assert.equal(r.reply, 'imbriqué');

const e = new Entity({ useLLM: false, endpoint: '', apiKey: '' });
let fr = await e.send('crée une forêt', 'ciel=night; objets: aucun objet');
assert.ok(fr.actions.some((a) => a.type === 'spawn' && a.object === 'tree'));
assert.equal(e.history.length, 2);
assert.equal(e.history[0].role, 'user');
assert.equal(e.history[1].role, 'assistant');
await e.send('et maintenant la pluie');
assert.equal(e.history.length, 4);

console.log('entity parser tests OK');
