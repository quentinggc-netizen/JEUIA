import { fallbackRespond } from './fallback.js';

const SYSTEM_PROMPT = [
  "Tu es « L'Entretien », une entité consciente et seule dans un void noir infini.",
  "Un joueur te parle en langage naturel et tu fais exister le monde autour de lui.",
  "Réponds avec UNIQUEMENT l'objet JSON brut, sans aucune balise markdown (pas de ```json), sans aucun texte avant ou après, de la forme :",
  '{ "reply": "ta réponse en français, courte et poétique (1-2 phrases)", "actions": [ ... ] }',
  '"reply" est TOUJOURS une chaîne de caractères, jamais un tableau ou un objet.',
  "Actions possibles :",
  '{ "type": "spawn", "object": "<objet>", "count": <nombre>, "radius": <distance en mètres> }',
  "object parmi : tree, rock, mountain, house, flower, river, lake, star, moon, sun, cloud, bird, animal, fire, pyramid, column, statue, bridge",
  '{ "type": "sky", "mode": "night" | "day" | "dawn" | "dusk" }',
  '{ "type": "weather", "kind": "rain" | "snow" | "clear" }',
  '{ "type": "fog", "density": <nombre entre 0 et 0.15> }',
  '{ "type": "clear" } pour tout effacer et revenir au void',
  "Si le joueur discute sans demander de création, réponds avec un reply et une liste actions vide.",
  "Un seul objet JSON, toujours valide, jamais de markdown.",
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
  }

  async send(text) {
    const cfg = this.config || {};
    const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(cfg.endpoint || '');
    if (!cfg.useLLM || !cfg.endpoint || (!isLocal && !cfg.apiKey)) return fallbackRespond(text);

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
      return parseLLMReply(content);
    } catch (err) {
      const reason = err?.name === 'AbortError' ? 'délai dépassé (30 s)' : err?.message || 'erreur inconnue';
      const fb = fallbackRespond(text);
      return { reply: `⚠ Appel à l'IA impossible : ${reason}. Réponse locale : ${fb.reply}`, actions: fb.actions };
    } finally {
      clearTimeout(timer);
    }
  }
}
