import assert from 'node:assert/strict';
import { voiceAvailable, speak, stopSpeaking, pickVoice } from '../src/voice.js';
import { MusicBox } from '../src/music.js';

assert.equal(voiceAvailable(), false);
assert.equal(speak('bonjour'), false);
assert.equal(pickVoice('fr'), null);
stopSpeaking();

const m = new MusicBox();
assert.equal(m.available(), false);
m.start();
assert.equal(m.playing, false);
m.stop();

console.log('media tests OK');
