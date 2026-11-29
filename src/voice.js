export function voiceAvailable() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

export function listVoices() {
  return voiceAvailable() ? window.speechSynthesis.getVoices() : [];
}

const NEURAL_HINTS = ['neural', 'natural', 'online', 'cloud', 'multilingual', 'google', 'premium', 'hd'];
const GOOD_NAMES = ['hortense', 'julie', 'lea', 'aria', 'jenny', 'paul', 'david', 'zira', 'emma', 'elara', 'sonia', 'libby', 'ryan', 'michelle'];

function scoreVoice(v, langPrefix) {
  const n = `${v.name} ${v.lang}`.toLowerCase();
  let s = 0;
  if (NEURAL_HINTS.some((h) => n.includes(h))) s += 100;
  if (v.lang?.toLowerCase().startsWith(langPrefix)) s += 50;
  if (GOOD_NAMES.some((g) => n.includes(g))) s += 10;
  if (v.default) s += 2;
  return s;
}

export function pickVoice(langPrefix = 'fr') {
  const vs = listVoices();
  if (!vs.length) return null;
  return [...vs].sort((a, b) => scoreVoice(b, langPrefix) - scoreVoice(a, langPrefix))[0];
}

export function getSelectedVoice() {
  const vs = listVoices();
  const name = typeof localStorage !== 'undefined' ? localStorage.getItem('entretien.voiceName') : null;
  if (name) {
    const v = vs.find((x) => x.name === name);
    if (v) return v;
  }
  return pickVoice('fr');
}

export function speak(text, { pitch = 0.78, rate = 0.95, volume = 1.0 } = {}) {
  if (!voiceAvailable()) return false;
  const clean = String(text || '').replace(/^⚠[^:]*:\s*/i, '').trim();
  if (!clean) return false;
  try {
    window.speechSynthesis.cancel();
  } catch {}
  const u = new window.SpeechSynthesisUtterance(clean);
  const v = getSelectedVoice();
  if (v) u.voice = v;
  u.lang = v?.lang || 'fr-FR';
  u.pitch = pitch;
  u.rate = rate;
  u.volume = volume;
  window.speechSynthesis.speak(u);
  return true;
}

export function stopSpeaking() {
  if (!voiceAvailable()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {}
}
