export function voiceAvailable() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

export function pickVoice(langPrefix = 'fr') {
  if (!voiceAvailable()) return null;
  const vs = window.speechSynthesis.getVoices() || [];
  return (
    vs.find((v) => v.lang?.toLowerCase().startsWith(langPrefix)) ||
    vs.find((v) => v.lang?.toLowerCase().startsWith('en')) ||
    vs[0] ||
    null
  );
}

export function speak(text, { pitch = 0.72, rate = 1.0, volume = 1.0 } = {}) {
  if (!voiceAvailable()) return false;
  const clean = String(text || '').replace(/^⚠[^:]*:\s*/i, '').trim();
  if (!clean) return false;
  try {
    window.speechSynthesis.cancel();
  } catch {}
  const u = new window.SpeechSynthesisUtterance(clean);
  const v = pickVoice('fr');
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
