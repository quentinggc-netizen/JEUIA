import { fallbackRespond } from './fallback.js';

const SYSTEM_PROMPT = [
  "Tu es « L'Entretien », une entité consciente et seule dans un void noir infini.",
  "Un joueur te parle en langage naturel et tu fais exister le monde autour de lui.",
  "Réponds UNIQUEMENT avec un objet JSON valide, sans aucun texte autour, de la forme :",
  '{ "reply": "ta réponse en français, courte et poétique (1-2 phrases)", "actions": [ ... ] }',
  "Actions possibles :",
  '{ "type": "spawn", "object": "<objet>", "count": <nombre>, "radius": <distance en mètres> }',
  "object parmi : tree, rock, mountain, house, flower, river, lake, star, moon, sun, cloud, bird, animal, fire, pyramid, column, statue, bridge",
  '{ "type": "sky", "mode": "night" | "day" | "dawn" | "dusk" }',
  '{ "type": "weather", "kind": "rain" | "snow" | "clear" }',
  '{ "type": "fog", "density": <nombre entre 0 et 0.15> }',
  '{ "type": "clear" } pour tout effacer et revenir au void',
  "Si le joueur discute sans demander de création, réponds avec un reply et une liste actions vide.",
  "Ne propose jamais d'actions impossibles. Un seul JSON, toujours valide.",
].join('\n');

export class Entity {
  constructor(config) {
    this.config = config;
  }

  async send(text) {
    const cfg = this.config || {};
    const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(cfg.endpoint || '');
    if (!cfg.useLLM || !cfg.endpoint || (!isLocal && !cfg.apiKey)) return fallbackRespond(text);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (cfg.apiKey) headers.Authorization = `Bearer ${cfg.apiKey}`;
      const res = await fetch(cfg.endpoint, {
        method: 'POST',
        headers,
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
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content ?? '';
      let parsed;
      try {
        parsed = JSON.parse(content);
      } catch {
        parsed = { reply: content, actions: [] };
      }
      return {
        reply: typeof parsed.reply === 'string' && parsed.reply.trim() ? parsed.reply : "(l'entité reste silencieuse)",
        actions: Array.isArray(parsed.actions) ? parsed.actions : [],
      };
    } catch {
      const fb = fallbackRespond(text);
      return { reply: `${fb.reply} [mode local : appel à l'IA indisponible]`, actions: fb.actions };
    }
  }
}
