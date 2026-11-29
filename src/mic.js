export async function detectMicrophone(mediaDevices) {
  if (!mediaDevices || typeof mediaDevices.enumerateDevices !== 'function') {
    return { available: false, reason: 'API mediaDevices indisponible', devices: [] };
  }
  let devices = [];
  try {
    devices = await mediaDevices.enumerateDevices();
  } catch {
    return { available: false, reason: "énumération des périphériques impossible", devices: [] };
  }
  const mics = devices.filter((d) => d && d.kind === 'audioinput');
  if (!mics.length) return { available: false, reason: 'aucun micro détecté', devices: [] };
  return {
    available: true,
    devices: mics.map((d) => d.label || 'micro (nom masqué — permission requise)'),
  };
}

export async function requestMicPermission(mediaDevices) {
  if (!mediaDevices || typeof mediaDevices.getUserMedia !== 'function') return false;
  try {
    const stream = await mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((t) => t.stop());
    return true;
  } catch {
    return false;
  }
}

export function createRecognizer(lang = 'fr-FR') {
  const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
  if (!SR) return null;
  const rec = new SR();
  rec.lang = lang;
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;
  return rec;
}
