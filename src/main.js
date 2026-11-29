import * as THREE from 'three';
import { World } from './world.js';
import { Entity } from './entity.js';
import { detectMicrophone, requestMicPermission, createRecognizer } from './mic.js';
import { speak, stopSpeaking, voiceAvailable, listVoices } from './voice.js';
import { MusicBox } from './music.js';
import { Placement } from './placement.js';

const VERSION = '0.8.0';

const canvas = document.getElementById('scene');
const overlay = document.getElementById('overlay');
const enterBtn = document.getElementById('enter');
const messagesEl = document.getElementById('messages');
const input = document.getElementById('input');
const micBtn = document.getElementById('micBtn');
const micInfo = document.getElementById('micInfo');
const errbar = document.getElementById('errbar');
const softGlBox = document.getElementById('softGl');

if (softGlBox) {
  window.lentretien?.getSoftGl?.().then((v) => {
    softGlBox.checked = !!v;
  }).catch(() => {});
  softGlBox.addEventListener('change', async () => {
    const ok = await window.lentretien?.setSoftGl?.(softGlBox.checked);
    addMessage('entite', ok
      ? (softGlBox.checked ? "Rendu logiciel (SwiftShader) activé — ferme et relance l'exe pour appliquer." : "Rendu GPU activé — ferme et relance l'exe pour appliquer.")
      : "Préférence non enregistrée (fonctionne uniquement dans l'exe). Astuce : lance `LEntretien.exe --disable-gpu`.");
  });
}

function showError(msg) {
  if (!errbar) return;
  errbar.textContent = '⚠ ' + msg;
  errbar.classList.remove('hidden');
}
window.addEventListener('error', (e) => showError(e.message || 'erreur inconnue'));
window.addEventListener('unhandledrejection', (e) => showError('promesse rejetée : ' + (e.reason?.message || e.reason)));

let renderer = null;
let glOK = false;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  glOK = true;
} catch (err) {
  showError('WebGL indisponible : ' + (err?.message || err) + ' — la 3D est désactivée, le chat reste utilisable.');
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 2, 10);
camera.rotation.order = 'YXZ';

const world = new World(scene);

world.onVillagerEvent = (msg) => {
  addMessage('entite', msg);
  if (voiceOn && (/💀|🌱|👶/.test(msg) || msg.includes('SURVIT'))) speak(msg);
};
const villagerHud = document.getElementById('villagerHud');

let qualityLevel = 2;
let autoQuality = true;
{
  const q = localStorage.getItem('entretien.quality');
  if (q === 'auto') autoQuality = true;
  else if (q !== null && !Number.isNaN(+q)) {
    autoQuality = false;
    qualityLevel = Math.min(2, Math.max(0, +q));
  }
}

function applyQuality(level) {
  qualityLevel = level;
  if (!glOK) return;
  const pr = [0.66, 1.0, Math.min(window.devicePixelRatio, 1.5)][level];
  renderer.setPixelRatio(pr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  const shadows = level >= 1;
  renderer.shadowMap.enabled = shadows;
  if (world.sunLight) {
    world.sunLight.castShadow = shadows;
    if (world.sunLight.shadow.map) {
      world.sunLight.shadow.map.dispose();
      world.sunLight.shadow.map = null;
    }
    const ms = level === 2 ? 1024 : 512;
    world.sunLight.shadow.mapSize.set(ms, ms);
  }
  if (world.moonLight) world.moonLight.castShadow = false;
  scene.traverse((o) => {
    if (o.material) {
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.needsUpdate = true;
    }
  });
  world.lowSpec = level === 0;
  console.log('[L\'Entretien] qualité =', ['basse', 'moyenne', 'haute'][level], 'pixelRatio', pr, 'ombres', shadows);
}
applyQuality(qualityLevel);

function gpuInfo() {
  if (!glOK) return 'WebGL indisponible';
  try {
    const gl = renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : String(gl.getParameter(gl.RENDERER));
  } catch {
    return 'inconnu';
  }
}
console.log('[L\'Entretien] GPU =', gpuInfo());

let modelManifest = [];
try {
  const r = await fetch('models/manifest.json');
  modelManifest = await r.json();
} catch {}
await world.loadModels(modelManifest);

let yaw = 0;
let pitch = 0;
let locked = false;

enterBtn.addEventListener('click', () => canvas.requestPointerLock());
canvas.addEventListener('click', () => {
  if (!locked) canvas.requestPointerLock();
});
canvas.addEventListener('mousedown', () => {
  if (placement.active && locked) {
    placement.confirm();
    placing = false;
    nextPlacement();
  }
});
const music = new MusicBox();
let voiceOn = localStorage.getItem('entretien.voice') !== '0';
let musicOn = localStorage.getItem('entretien.music') === '1';
const voiceBtn = document.getElementById('voiceBtn');
const musicBtn = document.getElementById('musicBtn');
const previewBtn = document.getElementById('previewBtn');
if (previewBtn) {
  previewBtn.addEventListener('click', () => {
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    world.spawn('villager', 1, 5, camera.position, { at: { x: fx * 3, z: fz * 3 } });
    world.pulse();
    addMessage('entite', "Aperçu d'un habitant (3 m devant toi) — avance avec Z/WASD pour l'inspecter. « crée un habitant » pour en placer par le chat.");
  });
}

function refreshMediaButtons() {
  if (voiceBtn) voiceBtn.classList.toggle('on', voiceOn && voiceAvailable());
  if (musicBtn) musicBtn.classList.toggle('on', musicOn && music.playing);
}

if (voiceBtn) {
  voiceBtn.addEventListener('click', () => {
    voiceOn = !voiceOn;
    localStorage.setItem('entretien.voice', voiceOn ? '1' : '0');
    if (!voiceOn) stopSpeaking();
    if (voiceOn && voiceAvailable()) speak("Voix de l'entité activée.");
    refreshMediaButtons();
  });
}
if (musicBtn) {
  musicBtn.addEventListener('click', () => {
    musicOn = !musicOn;
    localStorage.setItem('entretien.music', musicOn ? '1' : '0');
    if (musicOn) music.start();
    else music.stop();
    refreshMediaButtons();
  });
}
refreshMediaButtons();

document.addEventListener('pointerlockchange', () => {
  locked = document.pointerLockElement === canvas;
  overlay.classList.toggle('hidden', locked);
  if (locked && musicOn) music.start();
});
document.addEventListener('mousemove', (e) => {
  if (!locked) return;
  yaw -= e.movementX * 0.0022;
  pitch = Math.max(-1.5, Math.min(1.5, pitch - e.movementY * 0.0022));
  camera.rotation.set(pitch, yaw, 0);
});

const keys = {};
const chatActive = () => document.activeElement === input;

const placement = new Placement(scene, world);
const placementQueue = [];
let placing = false;

function enqueueActions(actions) {
  for (const a of actions || []) {
    if (!a || typeof a !== 'object') continue;
    if (a.type === 'clear') {
      placement.cancel();
      placing = false;
      placementQueue.length = 0;
      world.applyActions([a], camera.position);
      continue;
    }
    if (a.type === 'spawn' || a.type === 'model' || a.type === 'build') {
      const allow = world.allowPlayerAction(a);
      if (!allow.ok) {
        addMessage('entite', `Limite atteinte : tu ne peux créer qu'un seul « ${allow.kind} » au départ. Ensuite, les habitants sont autonomes.`);
        continue;
      }
      const n = Math.min(Math.max(a.count | 0, 1), 20);
      for (let i = 0; i < n; i++) placementQueue.push(a);
    } else {
      world.applyActions([a], camera.position);
    }
  }
  nextPlacement();
}

function nextPlacement() {
  if (placing || !placementQueue.length) return;
  const a = placementQueue.shift();
  const inst = world.makeFromAction(a);
  if (!inst) {
    nextPlacement();
    return;
  }
  placing = true;
  placement.begin(inst);
  world.pulse();
  addMessage('entite', '👻 Place cet objet : vise le sol avec la souris · Q/E = orienter · clic ou Entrée = valider · X = annuler');
}

window.addEventListener('keydown', (e) => {
  if (chatActive()) {
    if (e.key === 'Enter') sendMessage();
    else if (e.key === 'Escape') input.blur();
    return;
  }
  if (placement.active) {
    if (e.key === 'Enter') {
      e.preventDefault();
      placement.confirm();
      placing = false;
      nextPlacement();
      return;
    }
    if (e.code === 'KeyQ') { placement.rotate(1); return; }
    if (e.code === 'KeyE') { placement.rotate(-1); return; }
    if (e.code === 'KeyX' || e.code === 'Backspace') {
      placement.cancel();
      placing = false;
      nextPlacement();
      return;
    }
  }
  if (e.key === 'Enter' || e.code === 'KeyT') {
    e.preventDefault();
    input.focus();
    return;
  }
  keys[e.code] = true;
});
window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

const DEFAULT_CONFIG = {
  useLLM: true,
  endpoint: 'https://api.mistral.ai/v1/chat/completions',
  model: 'mistral-large-latest',
  apiKey: '',
};

const PRESETS = {
  mistral: { endpoint: 'https://api.mistral.ai/v1/chat/completions', model: 'mistral-large-latest' },
  openai: { endpoint: 'https://api.openai.com/v1/chat/completions', model: 'gpt-4o-mini' },
  ollama: { endpoint: 'http://localhost:11434/v1/chat/completions', model: 'llama3.2' },
};
let config = { ...DEFAULT_CONFIG };
try {
  config = { ...DEFAULT_CONFIG, ...JSON.parse(localStorage.getItem('entretien.config') || '{}') };
} catch {
  config = { ...DEFAULT_CONFIG };
}
const entity = new Entity(config);

function addMessage(who, text) {
  const div = document.createElement('div');
  div.className = `msg ${who}`;
  const label = document.createElement('span');
  label.className = 'who';
  label.textContent = who === 'moi' ? 'toi' : '◈ entité';
  const body = document.createElement('span');
  body.textContent = text;
  div.append(label, body);
  messagesEl.appendChild(div);
  while (messagesEl.children.length > 40) messagesEl.firstChild.remove();
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return body;
}

let gameState = 'void';
const startBtn = document.getElementById('startBtn');
const START_RE = /commenc|start|lancer|jouer|begin|^go$|prêt|pret/i;

function startGame() {
  if (gameState !== 'void') return;
  gameState = 'world';
  if (startBtn) startBtn.classList.add('hidden');
  world.generateLandscape();
  world.pulse();
  addMessage('entite', "Un monde vient de naître — prairie, collines, forêt. Aucune main humaine ne l'a touché : il est vide. Pour fonder un village, crée un habitant, une habitante, une maison et un arbre (une seule fois chacun), puis dis « développer le village ». Ensuite, les habitants vivent tout seuls.");
  console.log('[L\'Entretien] monde généré (état = world)');
}

if (startBtn) {
  startBtn.addEventListener('click', () => sendText('commencer'));
}

let busy = false;
async function sendText(text) {
  text = String(text || '').trim();
  if (!text || busy) return;
  addMessage('moi', text);
  if (gameState === 'void') {
    if (START_RE.test(text)) startGame();
    else addMessage('entite', "Pas encore. Quand tu seras prêt, dis « commencer » — je ferai naître le monde.");
    return;
  }
  if (gameState === 'world' && /dévelop|festival|fête du village|faire grandir|fonde(r)? le village/i.test(text)) {
    world.villageEvent();
  }
  busy = true;
  const pending = addMessage('entite', '…');
  world.pulse();
  try {
    const state = world.describeState() +
      (world.modelLibrary.size ? '\nMODÈLES 3D CHARGÉS (action "model" ou spawn avec ce nom/mot-clé) : ' + world.modelList() : '');
    const res = await entity.send(text, state);
    pending.textContent = res.reply;
    if (voiceOn) speak(res.reply);
    enqueueActions(res.actions);
    if (res.actions && res.actions.length) world.pulse();
  } catch (err) {
    pending.textContent = '⚠ Erreur interne : ' + (err?.message || String(err));
  } finally {
    busy = false;
  }
}

async function sendMessage() {
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  await sendText(text);
  input.blur();
}

const configPanel = document.getElementById('config');

let recognizer = null;
let recognizing = false;

async function refreshMicInfo() {
  if (!micInfo) return;
  micInfo.textContent = 'Micro : détection en cours…';
  const d = await detectMicrophone(navigator.mediaDevices);
  micInfo.textContent = d.available ? `Micro détecté : ${d.devices.join(', ')}` : `Micro : ${d.reason}`;
}

const MIC_ERRORS = {
  'not-allowed': 'permission micro refusée',
  'no-speech': "je n'ai rien entendu",
  'audio-capture': 'aucun micro utilisable',
  network: 'service de reconnaissance vocale injoignable (connexion internet requise)',
  'service-not-allowed': 'service de reconnaissance non autorisé',
};

micBtn.addEventListener('click', async () => {
  if (recognizing) {
    try { recognizer?.stop(); } catch {}
    return;
  }
  const ok = await requestMicPermission(navigator.mediaDevices);
  await refreshMicInfo();
  if (!ok) {
    addMessage('entite', '⚠ Permission micro refusée ou aucun micro détecté — écris-moi dans le chat.');
    return;
  }
  recognizer = createRecognizer('fr-FR');
  if (!recognizer) {
    addMessage('entite', '⚠ Reconnaissance vocale indisponible dans cette fenêtre — écris-moi.');
    return;
  }
  recognizer.onstart = () => {
    recognizing = true;
    micBtn.classList.add('active');
    input.value = '';
    input.placeholder = "Écoute… parle, la phrase s'envoie toute seule";
  };
  recognizer.onresult = (e) => {
    let interim = '';
    let final = '';
    for (const r of e.results) {
      if (r.isFinal) final += r[0].transcript;
      else interim += r[0].transcript;
    }
    input.value = (final + interim).trim();
    if (final.trim()) sendMessage();
  };
  recognizer.onerror = (e) => {
    addMessage('entite', '⚠ Micro : ' + (MIC_ERRORS[e.error] || e.error || 'erreur inconnue'));
  };
  recognizer.onend = () => {
    recognizing = false;
    micBtn.classList.remove('active');
    input.placeholder = "Parle à l'entité… (ex : « crée une forêt », « fais nuit »)";
  };
  try {
    recognizer.start();
  } catch {
    recognizing = false;
  }
});

document.getElementById('testMic').addEventListener('click', async () => {
  await requestMicPermission(navigator.mediaDevices);
  await refreshMicInfo();
});
document.querySelectorAll('#config .presets button').forEach((b) => {
  b.addEventListener('click', () => {
    const p = PRESETS[b.dataset.preset];
    if (!p) return;
    document.getElementById('endpoint').value = p.endpoint;
    document.getElementById('model').value = p.model;
  });
});
const voiceSelect = document.getElementById('voiceSelect');
function refreshVoiceSelect() {
  if (!voiceSelect || !voiceAvailable()) return;
  const cur = localStorage.getItem('entretien.voiceName') || '';
  const vs = listVoices();
  voiceSelect.innerHTML = '<option value="">Automatique (meilleure voix)</option>' +
    vs.map((v) => `<option value="${v.name}"${v.name === cur ? ' selected' : ''}>${v.name} (${v.lang})</option>`).join('');
}
if (voiceSelect) {
  voiceSelect.addEventListener('change', () => {
    localStorage.setItem('entretien.voiceName', voiceSelect.value);
    if (voiceSelect.value) speak('Voix sélectionnée.');
  });
  if (voiceAvailable()) {
    refreshVoiceSelect();
    window.speechSynthesis.onvoiceschanged = refreshVoiceSelect;
  }
}

const qualitySelect = document.getElementById('qualitySelect');
if (qualitySelect) {
  qualitySelect.value = autoQuality ? 'auto' : String(qualityLevel);
  qualitySelect.addEventListener('change', () => {
    localStorage.setItem('entretien.quality', qualitySelect.value);
    if (qualitySelect.value === 'auto') {
      autoQuality = true;
      applyQuality(2);
    } else {
      autoQuality = false;
      applyQuality(+qualitySelect.value);
    }
  });
}
const gpuInfoEl = document.getElementById('gpuInfo');

document.getElementById('configBtn').addEventListener('click', () => {
  refreshMicInfo();
  refreshVoiceSelect();
  if (gpuInfoEl) gpuInfoEl.textContent = 'GPU : ' + gpuInfo() + ' — qualité : ' + (autoQuality ? 'auto' : ['basse', 'moyenne', 'haute'][qualityLevel]);
  document.getElementById('useLLM').checked = !!config.useLLM;
  document.getElementById('endpoint').value = config.endpoint;
  document.getElementById('model').value = config.model;
  document.getElementById('apiKey').value = config.apiKey;
  configPanel.classList.toggle('hidden');
});
document.getElementById('closeConfig').addEventListener('click', () => configPanel.classList.add('hidden'));
document.getElementById('saveConfig').addEventListener('click', () => {
  config = {
    useLLM: document.getElementById('useLLM').checked,
    endpoint: document.getElementById('endpoint').value.trim(),
    model: document.getElementById('model').value.trim(),
    apiKey: document.getElementById('apiKey').value.trim(),
  };
  entity.config = config;
  localStorage.setItem('entretien.config', JSON.stringify(config));
  configPanel.classList.add('hidden');
  addMessage('entite', config.useLLM ? "Configuration enregistrée. Je répondrai via l'IA configurée." : 'Mode local activé : je réponds hors-ligne.');
});

const clock = new THREE.Clock();
const vel = new THREE.Vector3();
const tmpF = new THREE.Vector3();
const tmpR = new THREE.Vector3();
const wish = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

let frameCount = 0;
const frameTimes = [];
let lastQualityChange = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  frameCount++;
  const now = performance.now();
  frameTimes.push(now);
  if (frameTimes.length > 90) frameTimes.shift();
  if (autoQuality && glOK && frameTimes.length >= 60 && now - lastQualityChange > 4000) {
    const fps = (frameTimes.length - 1) / ((frameTimes[frameTimes.length - 1] - frameTimes[0]) / 1000);
    if (fps < 26 && qualityLevel > 0) {
      applyQuality(qualityLevel - 1);
      lastQualityChange = now;
      frameTimes.length = 0;
    } else if (fps > 55 && qualityLevel < 2) {
      applyQuality(qualityLevel + 1);
      lastQualityChange = now;
      frameTimes.length = 0;
    }
  }
  if (locked && !chatActive()) {
    camera.updateMatrixWorld();
    camera.getWorldDirection(tmpF);
    tmpR.crossVectors(tmpF, UP).normalize();
    wish.set(0, 0, 0);
    if (keys['KeyW'] || keys['ArrowUp']) wish.add(tmpF);
    if (keys['KeyS'] || keys['ArrowDown']) wish.sub(tmpF);
    if (keys['KeyA'] || keys['ArrowLeft']) wish.sub(tmpR);
    if (keys['KeyD'] || keys['ArrowRight']) wish.add(tmpR);
    if (keys['Space']) wish.y += 1;
    if (keys['ShiftLeft'] || keys['ShiftRight'] || keys['ControlLeft']) wish.y -= 1;
    if (wish.lengthSq() > 0) wish.normalize().multiplyScalar(14);
    vel.lerp(wish, 1 - Math.exp(-8 * dt));
    camera.position.addScaledVector(vel, dt);
  }
  placement.update(camera);
  world.update(dt);
  if (gameState === 'world' && villagerHud && frameCount % 15 === 0) {
    const s = world.villagerStatus();
    if (s) {
      villagerHud.classList.remove('hidden');
      const vi = world.villageInfo();
      villagerHud.textContent = `🧍 pop ${vi.pop} · 🏠 x${vi.houses} · 🪓${world.woodStock} 🪨${world.stoneStock}${world.villageDeveloped ? ' · 📈 village en développement' : ''} · ${s.alive ? (Number.isFinite(s.timeLeft) ? '⏳ ' + Math.max(0, Math.ceil(s.timeLeft)) + 's' : '✅') : '💀'}`;
    } else {
      villagerHud.classList.add('hidden');
    }
  }
  if (glOK) {
    renderer.render(scene, camera);
    if (frameCount === 90) {
      try {
        const gl = renderer.getContext();
        const px = new Uint8Array(4);
        gl.readPixels(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
        if (px[0] + px[1] + px[2] < 40) {
          errbar.textContent = '⚠ Rendu 3D noir détecté — CLIQUE ICI pour activer le rendu logiciel, puis relance l\'exe';
          errbar.classList.remove('hidden');
          errbar.style.cursor = 'pointer';
          errbar.onclick = async () => {
            const ok = await window.lentretien?.setSoftGl?.(true);
            errbar.textContent = ok
              ? '⚠ Rendu logiciel enregistré — ferme et relance L\'Entretien.exe'
              : '⚠ Hors exe : lance `LEntretien.exe --disable-gpu` depuis un terminal';
          };
        }
      } catch {}
    }
  }
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  if (glOK) renderer.setSize(window.innerWidth, window.innerHeight);
});

const titleEl = document.querySelector('#hud #title');
if (titleEl) titleEl.innerHTML = `L'ENTRETIEN <span>— prototype 3D · v${VERSION}</span>`;

const INTRO = [
  'Bienvenue dans le void.',
  "Je suis l'Entretien. Ici, rien n'existe… pour l'instant.",
  "Quand tu seras prêt, dis « commencer » — et je ferai naître un monde.",
];
INTRO.forEach((line, i) => setTimeout(() => addMessage('entite', line), 700 * (i + 1)));
