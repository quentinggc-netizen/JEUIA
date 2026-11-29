const normalize = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const wordMatch = (text, keys) => keys.some((k) => new RegExp(`(^|[^a-z0-9])${k}s?([^a-z0-9]|$)`).test(text));

const OBJECTS = [
  { keys: ['foret', 'bois'], object: 'tree', count: 10, radius: 22, replies: ["La forêt pousse autour de nous, arbre après arbre.", "Des arbres surgissent du noir. Le void respire enfin."] },
  { keys: ['sapin'], object: 'tree', count: 8, radius: 18, replies: ["Des sapins percent la brume.", "Une forêt de sapins apparaît."] },
  { keys: ['arbre'], object: 'tree', count: 3, radius: 12, replies: ["Voici des arbres.", "Ils poussent là, devant toi."] },
  { keys: ['montagne'], object: 'mountain', count: 2, radius: 35, replies: ["Des montagnes s'élèvent à l'horizon.", "La terre se soulève."] },
  { keys: ['rocher', 'pierre', 'caillou', 'bloc'], object: 'rock', count: 5, radius: 14, replies: ["Des rochers émergent du void.", "La pierre prend forme."] },
  { keys: ['maison', 'cabane', 'chalet'], object: 'house', count: 2, radius: 14, replies: ["Une maison apparaît. Quelqu'un pourrait y vivre.", "Un toit dans le noir."] },
  { keys: ['ville'], object: 'house', count: 7, radius: 26, replies: ["Une petite ville naît autour de nous.", "Des maisons, des rues de lumière."] },
  { keys: ['fleur'], object: 'flower', count: 10, radius: 12, replies: ["Des fleurs éclosent dans le void.", "La couleur revient peu à peu."] },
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
  { keys: ['chateau', 'castle'], object: 'castle', count: 1, radius: 25, replies: ["Un château se dresse dans le void.", "Les murailles sortent de terre."] },
  { keys: ['moulin', 'windmill'], object: 'windmill', count: 1, radius: 15, replies: ["Un moulin tourne lentement.", "Ses ailes battent le noir."] },
  { keys: ['phare', 'lighthouse'], object: 'lighthouse', count: 1, radius: 25, replies: ["Un phare s'allume au loin.", "Sa lumière balaie le void."] },
  { keys: ['fontaine', 'fountain'], object: 'fountain', count: 1, radius: 10, replies: ["Une fontaine jaillit au centre.", "L'eau brille dans le noir."] },
  { keys: ['bateau', 'boat', 'voilier', 'ship'], object: 'boat', count: 1, radius: 15, replies: ["Un bateau flotte dans le void.", "Il tangue doucement."] },
  { keys: ['reverbere', 'lampadaire', 'lamppost', 'lampadaire'], object: 'lamppost', count: 4, radius: 18, replies: ["Des lampadaires s'allument.", "Une allée de lumière apparaît."] },
  { keys: ['robot'], object: 'robot', count: 1, radius: 8, replies: ["Un robot apparaît, yeux brillants.", "Il te fait un signe."] },
  { keys: ['fusee', 'rocket'], object: 'rocket', count: 1, radius: 15, replies: ["Une fusée se dresse, prête au départ.", "Elle brille dans le noir."] },
  { keys: ['banc', 'bench'], object: 'bench', count: 3, radius: 10, replies: ["Des bancs apparaissent.", "On peut s'asseoir et regarder."] },
  { keys: ['canard'], object: 'duck', count: 3, radius: 12, replies: ["Des canards apparaissent.", "Coin-coin dans le void."] },
  { keys: ['renard'], object: 'fox', count: 1, radius: 12, replies: ["Un renard surgit du noir.", "Il te regarde."] },
  { keys: ['cheval'], object: 'horse', count: 2, radius: 15, replies: ["Des chevaux arrivent au galop.", "Ils hennissent."] },
  { keys: ['flamant'], object: 'flamingo', count: 3, radius: 12, replies: ["Des flamants roses se posent.", ""] },
  { keys: ['perroquet'], object: 'parrot', count: 2, radius: 10, replies: ["Des perroquets couleur ciel apparaissent.", ""] },
  { keys: ['camion'], object: 'truck', count: 1, radius: 15, replies: ["Un camion surgit du void.", ""] },
  { keys: ['voiture'], object: 'car', count: 2, radius: 15, replies: ["Des voitures apparaissent.", ""] },
  { keys: ['velo', 'bicyclette'], object: 'bike', count: 2, radius: 10, replies: ["Des vélos apparaissent.", ""] },
  { keys: ['chaise', 'fauteuil'], object: 'chair', count: 2, radius: 8, replies: ["Des chaises apparaissent.", ""] },
  { keys: ['casque'], object: 'helmet', count: 1, radius: 6, replies: ["Un casque flotte devant toi.", ""] },
  { keys: ['vaisseau', 'spaceship'], object: 'spaceship', count: 1, radius: 20, replies: ["Un vaisseau spatial apparaît.", ""] },
  { keys: ['tokyo', 'ville3d'], object: 'city', count: 1, radius: 40, replies: ["Une ville miniature surgit.", ""] },
  { keys: ['soldat', 'personnage'], object: 'soldier', count: 1, radius: 8, replies: ["Un personnage apparaît.", ""] },
  { keys: ['homme', 'pion'], object: 'man', count: 1, radius: 8, replies: ["Une silhouette apparaît.", ""] },
  { keys: ['vase'], object: 'vase', count: 2, radius: 8, replies: ["Des vases de fleurs apparaissent.", ""] },
  { keys: ['sculpture', 'suzanne'], object: 'suzanne', count: 1, radius: 8, replies: ["Une sculpture irisée flotte.", ""] },
  { keys: ['robot3d'], object: 'robot3d', count: 1, radius: 8, replies: ["Un vrai robot 3D apparaît.", ""] },
  { keys: ['boombox', 'radio', 'enceinte'], object: 'boombox', count: 1, radius: 6, replies: ["Une boombox flotte.", ""] },
  { keys: ['habitant', 'villager', 'paysan', 'personne', 'bonhomme'], object: 'villager', count: 1, radius: 6, replies: ["Un habitant apparaît devant toi.", "Quelqu'un rejoint le void."] },
  { keys: ['habitante', 'femme', 'dame'], object: 'villager_f', count: 1, radius: 6, replies: ["Une habitante apparaît.", "Elle rejoint le monde."] },
  { keys: ['puits', 'well'], object: 'well', count: 1, radius: 8, replies: ["Un puits est construit.", "L'eau est là."] },
  { keys: ['jardin', 'potager', 'garden'], object: 'garden', count: 1, radius: 8, replies: ["Un jardin prend forme.", "Des fleurs poussent en carré."] },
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

const COLORS = {
  rouge: '#cc3333', red: '#cc3333',
  bleu: '#3366cc', blue: '#3366cc',
  vert: '#33aa55', green: '#33aa55',
  jaune: '#e6c832', yellow: '#e6c832', or: '#e6a832', gold: '#e6a832',
  noir: '#26262e', black: '#26262e',
  blanc: '#eeeeee', white: '#eeeeee',
  rose: '#ff7fb0', pink: '#ff7fb0',
  orange: '#ff8833',
  violet: '#8855cc', purple: '#8855cc',
  marron: '#8a5a33', brown: '#8a5a33',
};

const PATH = { keys: ['chemin', 'route', 'allee', 'allée', 'path', 'road', 'sentier'], replies: ["Un chemin se trace entre les points.", "La route apparaît sous tes pieds."] };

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
  let color = null;
  for (const [k, v] of Object.entries(COLORS)) {
    if (wordMatch(t, [k])) { color = v; break; }
  }
  let radiusOverride = null;
  if (wordMatch(t, ['pres de moi', 'ici', 'tout pres', 'a cote de moi', 'juste ici'])) radiusOverride = 4;
  if (wordMatch(t, ['loin', 'horizon', 'tres loin', 'au loin'])) radiusOverride = 45;

  if (wordMatch(t, PATH.keys)) {
    actions.push({ type: 'path', from: { x: -6, z: 0 }, to: { x: 6, z: 0 } });
    reply = reply || pick(PATH.replies);
  }

  for (const o of OBJECTS) {
    if (wordMatch(t, o.keys)) {
      const a = { type: 'spawn', object: o.object, count: o.count, radius: radiusOverride || o.radius };
      if (color) a.color = color;
      actions.push(a);
      if (o.sky) actions.push({ type: 'sky', mode: o.sky });
      reply = reply || pick(o.replies);
    }
  }

  if (!actions.length) return { reply: pick(NO_ACTION), actions: [] };
  return { reply: reply || "C'est fait. Regarde autour de toi.", actions };
}
