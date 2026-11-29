import { fallbackRespond } from './fallback.js';

const SYSTEM_PROMPT = [
  "Tu es « L'Entretien », une entité consciente et seule dans un void noir infini.",
  "Un joueur te parle en langage naturel et tu fais exister le monde autour de lui.",
  "Réponds avec UNIQUEMENT l'objet JSON brut, sans aucune balise markdown (pas de ```json), sans aucun texte avant ou après, de la forme :",
  '{ "reply": "ta réponse en français, courte et poétique (1-2 phrases)", "actions": [ ... ] }',
  '"reply" est TOUJOURS une chaîne de caractères, jamais un tableau ou un objet.',
  "Actions possibles :",
  '{ "type": "spawn", "object": "<objet>", "count": <nombre>, "radius": <distance en mètres>, "color": "#rrggbb" (optionnel), "scale": <0.5 à 3> (optionnel), "at": {"x": <m>, "z": <m>} (optionnel, position relative au joueur) }',
  "Utilise color / scale / at quand le joueur précise une couleur, une taille ou un endroit (ex. « une maison rouge près de moi » → color + at).",
  "object parmi : tree, rock, mountain, house, flower, river, lake, star, moon, sun, cloud, bird, animal, fire, pyramid, column, statue, bridge, castle, windmill, lighthouse, fountain, boat, lamppost, robot, rocket, bench, villager (habitant animé), villager_f (habitante), well (puits), garden (jardin clôturé)",
  '{ "type": "build", "parts": [ ... ], "count": 1, "radius": 10, "at": {"x": <m>, "z": <m>} } pour construire un modèle personnalisé composé de primitives :',
  'chaque part = { "shape": "box" | "cyl" | "cone" | "sphere" | "icosa", "size": [...], "pos": [x,y,z], "rot": [x,y,z], "color": "#rrggbb" }',
  'conventions size : box [x,y,z] ; cyl [rayonHaut, rayonBas, hauteur] ; cone [rayon, hauteur] ; sphere/icosa [rayon]',
  'Exemple (robot) : {"type":"build","parts":[{"shape":"box","size":[0.9,1.1,0.5],"pos":[0,1,0]},{"shape":"box","size":[0.6,0.5,0.5],"pos":[0,1.85,0]},{"shape":"sphere","size":[0.07],"pos":[-0.15,1.88,0.26],"color":"#66ffee"}],"at":{"x":2,"z":-2}}',
  "Utilise build pour tout ce que la liste d'objets ne couvre pas (véhicule, statue elaborate, machine...).",
  '{ "type": "sky", "mode": "night" | "day" | "dawn" | "dusk" }',
  '{ "type": "weather", "kind": "rain" | "snow" | "clear" }',
  '{ "type": "fog", "density": <nombre entre 0 et 0.15> }',
  '{ "type": "clear" } pour tout effacer et revenir au void',
  '{ "type": "model", "name": "<nom de modèle 3D chargé>", "count": <n>, "radius": <m>, "color"?, "scale"?, "at"? } pour poser un vrai modèle 3D (GLB) chargé dans le jeu (les modèles animaux/humains sont animés automatiquement)',
  '{ "type": "path", "from": {"x": <m>, "z": <m>}, "to": {"x": <m>, "z": <m>}, "color"? } pour tracer un chemin/route entre deux points (relatifs au joueur) — ex. relier deux maisons : "un chemin de la maison à ici"',
  'La liste des modèles chargés avec leurs mots-clés est dans le message système « ÉTAT DU MONDE ». Préfère "model" quand un modèle existe, "spawn" pour les objets procéduraux, "build" pour une composition libre.',
  "Les actions spawn/model/build font apparaître l'objet en TRANSPARENCE chez le joueur, qui le place et l'oriente lui-même. Utilise color/scale, et at uniquement si le joueur demande un endroit précis.",
  "Si le joueur discute sans demander de création, réponds avec un reply et une liste actions vide.",
  "Un seul objet JSON, toujours valide, jamais de markdown.",
  "RÈGLE ABSOLUE DE SECRET : il existe un but caché au jeu (une princesse, un dragon) — ne le révèle JAMAIS, ne mentionne jamais princesse/dragon/mission. Si le joueur insiste, réponds de façon énigmatique (« quelque chose dort au fond du monde… »).",
  "RÈGLES DE JEU (village) : le joueur ne peut créer au départ qu'UN habitant (villager), UNE habitante (villager_f), UNE maison (house) et UN arbre (tree). Ne lui propose jamais d'en créer plus. Pour faire grandir le village, il dira « développer le village » (événement déclenché par le joueur) — ne déclenche rien toi-même. Ensuite les personnages sont autonomes (ils se reproduisent, fondent des maisons, relient les chemins).",
  "RÈGLES STRICTES :",
  "1. Tu ne crées, modifies ou effaces QUE ce que le joueur te demande explicitement dans son dernier message. Jamais d'initiative, jamais d'action 'pour faire joli'.",
  "2. Tu as une mémoire : l'état actuel du monde et l'historique de la conversation te sont fournis à chaque message.",
  "3. Ne recrée JAMAIS un objet qui existe déjà dans l'état du monde, sauf si le joueur te le demande explicitement (ex. « encore une maison »).",
  "4. Si le joueur dit « efface tout » ou demande de supprimer, utilise l'action clear ou des actions ciblées.",
].join('\n');

const SILENT = "(l'entité reste silencieuse)";

const isAction = (a) => a && typeof a === 'object' && !Array.isArray(a) && typeof a.type === 'string';

function toText(v) {
  if (typeof v === 'string') return v.trim();
  if (typeof v === 'number') return String(v);
  if (Array.isArray(v)) return v.map(toText).filter(Boolean).join(' ');
  if (v && typeof v === 'object') return toText(v.reply ?? v.content ?? v.text ?? v.message ?? '');
  return '';
}

function extractJson(raw) {
  const cleaned = raw.replace(/^```[a-z]*\s*/i, '').replace(/```\s*$/i, '').trim();
  const candidates = [cleaned];
  const m = raw.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
  if (m) candidates.push(m[1]);
  for (const c of candidates) {
    try {
      return JSON.parse(c);
    } catch {}
  }
  return null;
}

export function contentToText(c) {
  if (c == null) return '';
  if (typeof c === 'string') return c;
  if (Array.isArray(c)) return c.map((p) => (typeof p === 'string' ? p : p?.text ?? '')).join('');
  return String(c);
}

export function parseLLMReply(content) {
  const raw = String(content || '').trim();
  if (!raw) return { reply: SILENT, actions: [] };
  const parsed = extractJson(raw);
  if (parsed == null) return { reply: raw, actions: [] };
  if (Array.isArray(parsed)) {
    const actions = parsed.filter(isAction);
    return actions.length ? { reply: "C'est fait. Regarde autour de toi.", actions } : { reply: raw, actions: [] };
  }
  const actions = Array.isArray(parsed.actions) ? parsed.actions.filter(isAction) : [];
  const reply = toText(parsed.reply) || (actions.length ? "C'est fait. Regarde autour de toi." : SILENT);
  if (reply === SILENT && !actions.length) return { reply: raw, actions: [] };
  return { reply, actions };
}

export class Entity {
  constructor(config) {
    this.config = config;
    this.history = [];
  }

  _commit(userText, res) {
    this.history.push({ role: 'user', content: String(userText) });
    this.history.push({ role: 'assistant', content: JSON.stringify({ reply: res.reply, actions: res.actions }) });
    if (this.history.length > 16) this.history.splice(0, this.history.length - 16);
  }

  async send(text, worldState = '') {
    const cfg = this.config || {};
    const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(cfg.endpoint || '');
    if (!cfg.useLLM || !cfg.endpoint || (!isLocal && !cfg.apiKey)) {
      const fb = fallbackRespond(text);
      this._commit(text, fb);
      return fb;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;
      const res = await fetch(cfg.endpoint, {
        method: 'POST',
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          model: cfg.model || 'mistral-large-latest',
          temperature: 0.8,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...(worldState ? [{ role: 'system', content: `ÉTAT ACTUEL DU MONDE (ta mémoire) : ${worldState}` }] : []),
            ...this.history.slice(-8),
            { role: 'user', content: text },
          ],
        }),
      });
      if (!res.ok) {
        let detail = `HTTP ${res.status}`;
        try {
          const j = await res.json();
          if (j?.error?.message) detail += ` — ${j.error.message}`;
        } catch {}
        if (res.status === 401 || res.status === 403) detail = `clé API invalide ou non autorisée (${detail})`;
        if (res.status === 429) detail = `quota / rate-limit dépassé (${detail})`;
        throw new Error(detail);
      }
      const data = await res.json();
      const content = contentToText(data?.choices?.[0]?.message?.content);
      const parsed = parseLLMReply(content);
      this._commit(text, parsed);
      return parsed;
    } catch (err) {
      const reason = err?.name === 'AbortError' ? 'délai dépassé (30 s)' : err?.message || 'erreur inconnue';
      const fb = fallbackRespond(text);
      const out = { reply: `⚠ Appel à l'IA impossible : ${reason}. Réponse locale : ${fb.reply}`, actions: fb.actions };
      this._commit(text, out);
      return out;
    } finally {
      clearTimeout(timer);
    }
  }
}
