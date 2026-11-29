const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const wordMatch = (text, keys) => keys.some((k) => new RegExp(`(^|[^a-z0-9])${k}s?([^a-z0-9]|$)`).test(text));

const OBJECTS = [
  { keys: ['foret', 'bois'], object: 'tree', count: 14, radius: 22, replies: ["La forêt pousse autour de nous, arbre après arbre.", "Des arbres surgissent du noir. Le void respire enfin."] },
  { keys: ['sapin'], object: 'tree', count: 8, radius: 18, replies: ["Des sapins percent la brume.", "Une forêt de sapins apparaît."] },
  { keys: ['arbre'], object: 'tree', count: 3, radius: 12, replies: ["Voici des arbres.", "Ils poussent là, devant toi."] },
  { keys: ['montagne'], object: 'mountain', count: 2, radius: 35, replies: ["Des montagnes s'élèvent à l'horizon.", "La terre se soulève."] },
  { keys: ['rocher', 'pierre', 'caillou', 'bloc'], object: 'rock', count: 5, radius: 14, replies: ["Des rochers émergent du void.", "La pierre prend forme."] },
  { keys: ['maison', 'cabane', 'chalet'], object: 'house', count: 2, radius: 14, replies: ["Une maison apparaît. Quelqu'un pourrait y vivre.", "Un toit dans le noir."] },
  { keys: ['ville'], object: 'house', count: 9, radius: 26, replies: ["Une petite ville naît autour de nous.", "Des maisons, des rues de lumière."] },
  { keys: ['fleur'], object: 'flower', count: 12, radius: 12, replies: ["Des fleurs éclosent dans le void.", "La couleur revient peu à peu."] },
  { keys: ['riviere', 'fleuve'], object: 'river', count: 1, radius: 18, replies: ["Une rivière traverse maintenant le monde.", "L'eau coule, claire et froide."] },
  { keys: ['lac', 'etang'], object: 'lake', count: 1, radius: 20, replies: ["Un lac s'étend, immobile.", "L'eau s'accumule en un lac profond."] },
  { keys: ['mer', 'ocean'], object: 'lake', count: 1, radius: 45, replies: ["Une mer entière apparaît à l'horizon.", "Le void devient océan."] },
  { keys: ['etoile'], object: 'star', count: 1, radius: 0, replies: ["Des étoiles naissent dans le ciel.", "Le ciel se remplit de lumière."] },
  { keys: ['lune'], object: 'moon', count: 1, radius: 0, replies: ["La lune se lève, pâle et froide.", "Elle veille sur le monde maintenant."] },
  { keys: ['soleil'], object: 'sun', count: 1, radius: 0, sky: 'day', replies: ["Le soleil perce le noir.", "Il fait jour, enfin."] },
  { keys: ['nuage'], object: 'cloud', count: 6, radius: 25, replies: ["Des nuages dérivent au-dessus de nous.", "Le ciel se couvre."] },
  { keys: ['oiseau'], object: 'bird', count: 5, radius: 20, replies: ["Des oiseaux tournent dans les airs.", "Ils volent en cercle, libres."] },
  { keys: ['animal', 'loup', 'cheval', 'cerf'], object: 'animal', count: 2, radius: 16, replies: ["Des animaux errent maintenant près de toi.", "La vie trouve sa place ici."] },
  { keys: ['feu', 'brasier', 'bivouac'], object: 'fire', count: 1, radius: 6, replies: ["Un feu crépite. Il fait moins froid.", "La chaleur d'un feu de camp."] },
  { keys: ['pyramide'], object: 'pyramid', count: 1, radius: 25, replies: ["Une pyramide se dresse dans le sable du void.", "Elle était là, attendant."] },
  { keys: ['pilier', 'colonne'], object: 'column', count: 4, radius: 16, replies: ["Des colonnes de pierre se dressent.", "Un temple commence peut-être."] },
  { keys: ['statue'], object: 'statue', count: 1, radius: 10, replies: ["Une statue de pierre semble te regarder.", "Quelqu'un a sculpté ça. Ou moi."] },
  { keys: ['pont'], object: 'bridge', count: 1, radius: 12, replies: ["Un pont enjambe le vide.", "On peut traverser maintenant."] },
];

const SKIES = [
  { keys: ['nuit', 'night', 'noir', 'dark'], mode: 'night', replies: ["La nuit tombe sur le monde.", "Tout s'assombrit. Les étoiles répondent."] },
  { keys: ['jour', 'journee', 'matin', 'day', 'lumiere'], mode: 'day', replies: ["Il fait jour maintenant.", "La lumière remplit le void."] },
  { keys: ['aube', 'dawn'], mode: 'dawn', replies: ["L'aube pointe à l'horizon.", "Une lueur rose monte."] },
  { keys: ['soir', 'coucher', 'sunset', 'dusk', 'crepuscule'], mode: 'dusk', replies: ["Le soleil se couche.", "Le ciel s'embrase."] },
];

const WEATHER = [
  { keys: ['pluie', 'pluvieux', 'rain'], kind: 'rain', replies: ["La pluie commence à tomber.", "Il pleut sur le monde."] },
  { keys: ['neige', 'snow'], kind: 'snow', replies: ["La neige tombe doucement.", "Tout se recouvre de blanc."] },
  { keys: ['beau', 'ensoleille', 'degage'], kind: 'clear', replies: ["Le ciel se dégage.", "Plus une goutte."] },
];

const FOG = { keys: ['brouillard', 'brume', 'fog'], density: 0.07, replies: ["Un brouillard épais s'installe.", "On ne voit plus très loin."] };

const CLEAR = { keys: ['efface tout', 'tout supprimer', 'recommencer', 'reset', 'vide le monde', 'detruit tout', 'nouveau monde', 'clear all'], replies: ["Le monde s'efface. Le void redevient noir.", "Tout disparaît. On recommence ?"] };

const GREETINGS = { keys: ['bonjour', 'salut', 'hello', 'coucou', 'hey', 'qui es-tu', 'tu es qui', 'comment vas-tu', 'ca va'], replies: ["Je suis l'Entretien. Seule avec toi dans le void. Demande-moi de créer quelque chose.", "Salut. Dis-moi ce que tu veux voir exister."] };

const HELP = { keys: ['aide', 'help', 'que peux-tu', 'commandes', 'creer quoi', 'quoi faire'], replies: ["Essaie : « crée une forêt », « fais nuit », « ajoute de la pluie », « crée une ville », « la lune », « efface tout »."] };

const NO_ACTION = [
  "Dis-moi quoi créer — une forêt, une ville, la pluie, la lune…",
  "Je peux faire apparaître presque n'importe quoi. Essaie « crée une forêt ».",
  "Le void attend tes mots.",
];

export function fallbackRespond(raw) {
  const t = normalize(String(raw));
  if (wordMatch(t, CLEAR.keys)) return { reply: pick(CLEAR.replies), actions: [{ type: 'clear' }] };
  if (wordMatch(t, HELP.keys)) return { reply: pick(HELP.replies), actions: [] };
  if (wordMatch(t, GREETINGS.keys)) return { reply: pick(GREETINGS.replies), actions: [] };

  const actions = [];
  let reply = null;

  for (const s of SKIES) {
    if (wordMatch(t, s.keys)) { actions.push({ type: 'sky', mode: s.mode }); reply = pick(s.replies); break; }
  }
  for (const w of WEATHER) {
    if (wordMatch(t, w.keys)) { actions.push({ type: 'weather', kind: w.kind }); reply = reply || pick(w.replies); break; }
  }
  if (wordMatch(t, FOG.keys)) {
    actions.push({ type: 'fog', density: FOG.density });
    reply = reply || pick(FOG.replies);
  }
  for (const o of OBJECTS) {
    if (wordMatch(t, o.keys)) {
      actions.push({ type: 'spawn', object: o.object, count: o.count, radius: o.radius });
      if (o.sky) actions.push({ type: 'sky', mode: o.sky });
      reply = reply || pick(o.replies);
    }
  }

  if (!actions.length) return { reply: pick(NO_ACTION), actions: [] };
  return { reply: reply || "C'est fait. Regarde autour de toi.", actions };
}
