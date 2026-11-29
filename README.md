# L'Entretien — prototype 3D

Un void infini, une entité lumineuse qui te parle, et un monde que tu fais exister en discutant avec elle. L'entité peut être branchée sur une **vraie IA** (LLM), ou fonctionner hors-ligne avec un moteur local à règles.

## Lancer

### Avec l'exécutable Windows (.exe)

Télécharger `LEntretien-win32-x64.zip` depuis les **Releases** du dépôt (ou l'artifact `LEntretien-win32-x64.zip` du **dernier run terminé avec succès** de l'onglet **Actions**), dézipper et double-cliquer sur **`LEntretien.exe`**. Aucun serveur à lancer : l'exe embarque un mini-serveur local (`127.0.0.1` uniquement). Le numéro de version est affiché en haut à gauche (`v0.2.0`) — vérifie qu'il correspond au dernier build.

Pour le rebuild soi-même :

```
npm ci
npm run dist:win        # produit dist/LEntretien-win32-x64/LEntretien.exe
```

### Sans exe (navigateur)

Ne **pas** ouvrir `index.html` directement en double-cliquant (les modules ES sont bloqués en `file://` → écran noir). Servir le dossier :

```
python3 -m http.server 8000     # ou npm run serve
```

Puis ouvrir [http://localhost:8000](http://localhost:8000). Avec Electron : `npm start`.

## Contrôles

- Clic / « ENTRER DANS LE VOID » : capturer la souris
- Souris : regarder · WASD : voler · Espace / Maj : monter / descendre
- Entrée ou T : parler à l'entité · Échap : relâcher la souris
- ⚙ (haut droite) : configurer l'IA

## Voix, musique et mémoire de l'entité (v0.3.0+)
- **🔊 Voix d'IA** (bouton HUD, persisté) : chaque réponse de l'entité est lue à voix haute (Web Speech API, pitch grave). ⚙ permet de **choisir la voix** ; par défaut la meilleure voix disponible est sélectionnée automatiquement (préférence « neural/natural/cloud », puis voix fr). Pour une vraie voix neuronale (Edge TTS, Kokoro local, ElevenLabs), voir « Pistes d'évolution ».
- **🎵 Musique de fond** (bouton HUD, persisté) : ambient générative en WebAudio (aucun fichier audio) — accords lents + arpèges, démarre au premier clic/entrée dans le void.
- **Mémoire** : à chaque message, l'entité reçoit l'**état actuel du monde** (`world.describeState()` : ciel, météo, chaque objet posé avec ses coordonnées) + les 8 derniers échanges. Elle ne recrée pas ce qui existe déjà.
- **Création stricte** : le prompt système impose de ne créer/modifier/effacer **que** ce qui est demandé explicitement ; sinon `actions` est vide.

## Animations, chemins et perfs (v0.5.x)
- **Qualité auto-adaptative (v0.5.1)** : le jeu mesure le FPS en continu et ajuste tout seul (pixelRatio 1.5 → 1.0 → 0.66, ombres 1024 → 512 → off, météo allégée). Réglage manuel dans ⚙ : Auto / Haute / Moyenne / Basse (persisté). Le panneau ⚙ affiche aussi le **vrai GPU utilisé** (si « SwiftShader » apparaît, Chromium n'utilise pas ta carte graphique : sur Windows, va dans Paramètres → Système → Écran → Graphiques → ajoute `LEntretien.exe` → « Hautes performances »).
- **Plafond d'objets** : 300 objets dynamiques max (le plus vieux est recyclé), libération mémoire GPU au `clear`.
- **Modèles animés** : les GLB animaux/humains (cheval, renard, canard, flamant, perroquet, soldat, personnage, robot 3D) jouent leur animation embarquée (AnimationMixer, clip Walk/Run si errant, Idle sinon) **et errent** autour de leur point d'apparition (`"wander": true` dans le manifest).
- **Chemins** : action `"path"` — `{"type":"path","from":{"x":-6,"z":0},"to":{"x":6,"z":0}}` (relatif au joueur), segments orientés automatiquement. L'IA peut donc « relier deux maisons ». Parser local : « crée un chemin / une route ».
- **Optimisations graphiques** : pixelRatio plafonné à 1.5, `powerPreference: high-performance`, ombres 1024 (soleil seul), pluie/neige réduites, plafond de 400 objets dynamiques (les plus vieux sont supprimés), libération mémoire (dispose) à chaque `clear`.

## Vrais modèles 3D — GLB embarqués (v0.4.0)
Le jeu embarque **20 vrais modèles 3D** (CC0, dossier `models/`, chargés via GLTFLoader) : maison, canard, renard, cheval, flamant, perroquet, camion, voiture, vélo, chaise, casque, vaisseau spatial, ville miniature (Tokyo), soldat, personnage, vase, sculpture, robot 3D, boombox, fleur 3D. Ils sont **normalisés automatiquement** (taille cible par modèle, base au sol, centrée) et ont des **ombres** (shadow map + plan au sol).

- L'IA reçoit la **liste des modèles chargés** dans son contexte et pose via l'action `"model"` (ou `spawn` avec le nom/mot-clé) : « crée un canard », « mets un vaisseau au loin », « une voiture rouge près de moi ».
- Sans modèle correspondant, `spawn` retombe sur les objets procéduraux, et `build` permet toujours les compositions libres.
- Pour ajouter tes propres modèles : dépose des `.glb` dans `models/` et ajoute une entrée dans `models/manifest.json` (`{name, file, size (m), keywords[]}`).
- Sources utilisées (CC0) : three.js examples models, KhronosGroup glTF-Sample-Assets.

## Modèles 3D riches (v0.3.2)
- 9 nouveaux modèles composés : **château, moulin (ailes animées), phare lumineux, fontaine, bateau, lampadaires, robot, fusée, banc** — en plus des 18 existants. Essaie : « crée un château », « un robot près de moi », « des lampadaires rouges ».
- L'IA peut préciser **couleur** (`color: "#rrggbb"`), **taille** (`scale`) et **position exacte** (`at: {"x","z"}` relatifs au joueur) : « une maison bleue à 3 m devant moi ».
- Action **`build`** : l'IA compose n'importe quel modèle personnalisé pièce par pièce (box/cyl/cone/sphere/icosa avec pos/rot/couleur) — ex. « crée une fusée » ou « un petit vaisseau spatial ».
- Côté parser local : couleurs FR/EN reconnues (« rouge », « blue »…) et « près de moi » / « au loin ».
- **🎵 Musique de fond** (bouton HUD, persisté) : ambient générative en WebAudio (aucun fichier audio) — accords lents + arpèges, démarre au premier clic/entrée dans le void.
- **Mémoire** : à chaque message, l'entité reçoit l'**état actuel du monde** (`world.describeState()` : ciel, météo, objets posés avec coordonnées) + les 8 derniers échanges. Elle ne recrée pas ce qui existe déjà.
- **Création stricte** : le prompt système impose de ne créer/modifier/effacer **que** ce qui est demandé explicitement ; sinon `actions` est vide.

## Entrée vocale (micro)
- Bouton **🎙** à côté du chat : demande la permission micro, puis écoute — la phrase transcrite (fr-FR) part automatiquement à l'entité. Un second clic stoppe l'écoute.
- La détection des micros est aussi dans **⚙ → « Détecter le micro »** (liste les périphériques audio disponibles).
- La reconnaissance vocale passe par le service de Chromium (connexion internet requise pour la transcription) ; le micro lui-même reste local. Sans micro/permission, le jeu le signale dans le chat et reste utilisable au clavier.

## Exemples de phrases

« crée une forêt » · « fais nuit » · « ajoute de la pluie » · « crée une ville » · « la lune et les étoiles » · « un feu de camp » · « efface tout »

## L'entité (vraie IA)

Par défaut, le jeu fonctionne **hors-ligne** : une entité locale (parser de commandes en français/anglais) interprète tes phrases et produit des actions.

Pour brancher une vraie IA : ⚙ → préréglage **Mistral AI** (bouton), puis clé API + « Enregistrer ». La clé reste dans le navigateur (localStorage) et n'est envoyée qu'à l'endpoint choisi.

- **Mistral AI (par défaut)** : endpoint `https://api.mistral.ai/v1/chat/completions`, modèle `mistral-large-latest` (ou `ministral-8b-latest` pour moins cher), clé API créée sur [console.mistral.ai](https://console.mistral.ai) (section API keys)
- **OpenAI** : préréglage OpenAI, endpoint `https://api.openai.com/v1/chat/completions`, modèle `gpt-4o-mini`
- **Ollama en local (gratuit)** : préréglage Ollama, endpoint `http://localhost:11434/v1/chat/completions`, modèle ex. `llama3.2`. Lancer Ollama avec `OLLAMA_ORIGINS=* ollama serve` pour autoriser les requêtes du navigateur. Sans clé requise côté local.

Sans clé (hors endpoint local), le jeu passe directement en mode local hors-ligne.

### Dépannage : fond noir, rien ne s'affiche en 3D
- L'exe utilise ta **carte graphique** quand elle est réellement utilisable. Si l'écran 3D reste noir (VM, pilote bloqué, etc.) : le jeu le **détecte automatiquement** (bandeau cliquable en haut) ou coche **« Rendu logiciel »** dans ⚙, puis relance l'exe. Raccourci manuel : lancer `LEntretien.exe --disable-gpu` depuis un terminal. Le choix est persisté (`soft-gl.json` dans le dossier userData de l'exe).
- Toute erreur JS s'affiche désormais en bandeau rouge en haut de la fenêtre (pas besoin de F12).
- Si WebGL est vraiment indisponible : bandeau « WebGL indisponible », le chat et les créations restent actifs (mode local).

### Dépannage : l'entité est silencieuse ou ne crée rien
- Le chat affiche désormais l'erreur exacte (`⚠ Appel à l'IA impossible : …`) : 401/403 = clé invalide, 429 = quota dépassé, délai 30 s = réseau bloqué.
- Vérifie ⚙ : case « Utiliser une vraie IA » cochée, préréglage Mistral, clé copiée en entier (sans espaces).
- Dans l'exe, `F12` ouvre la console développeur : les erreurs réseau y apparaissent.
- En cas d'échec de l'IA, le jeu répond en **mode local** et crée quand même (préfixe `⚠ … Réponse locale :`).
- Le modèle doit renvoyer du JSON brut ; le parseur tolère désormais les balises ```json et le texte autour.

L'IA reçoit un prompt système qui la contraint à répondre **uniquement en JSON** :

```json
{ "reply": "réponse en français", "actions": [{ "type": "spawn", "object": "tree", "count": 10, "radius": 20 }] }
```

Le moteur 3D applique ensuite les actions (`spawn`, `sky`, `weather`, `fog`, `clear`) : le moteur reste la **source de vérité** de l'état du monde, l'IA ne fait que proposer des deltas structurés.

## Architecture

- `index.html` / `style.css` — page + UI de chat
- `src/main.js` — rendu, contrôles (vol libre), chat, panneau de config
- `src/world.js` — scène 3D (void, grille, étoiles, orbe-entité), constructeurs d'objets procéduraux, application des actions
- `src/entity.js` — client LLM (endpoint OpenAI-compatible) avec bascule automatique vers le mode local en cas d'échec
- `src/fallback.js` — entité locale hors-ligne (JS pur, sans dépendance, testée dans `test/`)
- `lib/` — Three.js vendored

## Tests

```
npm test                          # tests du parser local
node --check src/main.js          # vérif syntaxe des modules
```

## Pistes d'évolution

- **Voix neuronale** : remplacer le TTS système par Edge TTS (gratuit, voix Microsoft neural) ou Kokoro en local, ElevenLabs en API
- **Vrais modèles 3D** : charger des fichiers glTF/GLB placés par l'IA (dossier `models/`), ou génération image→3D via API externe (coûteuse)
- Sauvegarde / export du monde en JSON, rechargement d'une partie
- Multijoueur : plusieurs joueurs, même entité, même monde partagé
- Terrain et biomes procéduraux plus riches
- Objectifs ou quêtes proposés par l'entité elle-même

## Habitant (aperçu, v0.5.2)
- Modèle procédural simple animé (bras qui balancent, petit balancement) : bouton **👁** en haut à droite = un habitant apparaît à 3 m devant toi, ou « crée un habitant » dans le chat / via l'IA (`villager` dans la liste des objets).
- Prochaine étape prévue : comportement des habitants (errance, salut, réactions à l'entité).

## Étape 1 — intro & monde de départ (v0.6.0)
- **État `void`** : au lancement, l'orbe explique le jeu en 3 répliques scriptées **sans révéler le but** (règle de secret ajoutée au prompt de l'IA : jamais princesse/dragon/mission). Tant que l'état est `void`, aucune création n'est possible : « Pas encore. Dis « commencer ». »
- **« commencer »** (chat ou bouton **▶**) → état `world` : génération procédurale d'un **paysage médiéval naturel** : terrain vallonné à vertex colors (500×500), forêts/rochers/fleurs/herbe en `InstancedMesh` (quelques draw calls), 5 oiseaux, ciel de jour — **aucune construction humaine**. La grille du void est masquée.
- Les objets posés ensuite épousent le relief (`_h(x,z)`).
- Prochaines étapes prévues : constructions (maisons → village → château), PNJ habitants, puis la chaîne d'événements vers la mission.

## Placement fantôme (v0.6.1)
Quand l'entité (ou le mode local) crée un objet (`spawn`/`model`/`build`), il apparaît en **transparence (fantôme)** avec un anneau au sol :
- **souris** = déplacer le fantôme (raycast sur le terrain)
- **Q / E** = orienter (rotation de 15°)
- **clic gauche ou Entrée** = valider (l'objet devient opaque et solide)
- **X ou Retour arrière** = annuler
- plusieurs objets sont placés à la suite (file d'attente)

## Boucle de survie de l'habitant (v0.7.0)
- Un habitant apparaît au lancement du monde. **Sans rien, il erre sans but et meurt au bout de 120 s** (compteur ⏳ dans le HUD, il tombe gris + annonce 💀).
- Si le joueur place une **maison**, l'habitant : va à la maison → **prend une hache** → va à l'arbre le plus proche → **coupe du bois** (l'arbre tremble puis tombe) → construit un **puits** (2 bois) puis un **jardin clôturé** (2 bois) autour de la maison → **il survit** (état `survived`).
- HUD en bas à droite : état, bois, temps restant. L'entité annonce chaque étape dans le chat (et à voix haute si 🔊 actif).
- Nouveaux objets : `well` (puits), `garden` (potager clôturé) — dispo aussi au chat/IA.

## Correctifs v0.7.1
- Puits et jardin placés **à côté** de la maison (offsets fixes +3.5 m / +3.8 m), plus de chevauchement.
- Les personnages (habitants, animaux, modèles animés) **suivent le dénivelé du terrain** en marchant (`_h(x,z)` appliqué à chaque frame).
- **Habitante** (`villager_f` : robe, cheveux) spawée avec l'habitant au démarrage. Quand les deux sont installés (mâle `survived` + femme `live`), ils **rentrent dans la maison, disparaissent 3 s, ressortent avec un enfant** (👶, échelle 0.55).
- **Seuls les hommes** coupent du bois / récoltent de la pierre (`canGather = gender m && !child`) ; la femme s'installe simplement. La pierre se récolte sur les rochers (qui s'épuisent après 4 coups).
- **Voix limitée** : seules les annonces importantes sont dites à voix haute (💀 mort, 🌱 survie, 👶 naissance, « SURVIT »).

## Village autonome (v0.8.0)
- **Début vide** : plus de PNJ au lancement. Le joueur crée (une seule fois chacun, limites forcées) : 1 habitant (`villager`), 1 habitante (`villager_f`), 1 maison (`house`), 1 arbre (`tree`). Ensuite les personnages sont **autonomes**.
- **Cycle de vie** : durée de vie 240–360 s (mort de vieillesse 💀), faim 120 s sans maison. Maison → hache → bois → puits + jardin → survie.
- **Reproduction** : un couple adulte près d'une maison fait **2 enfants** toutes les 45 s (👶👶). L'enfant grandit à 60 s, puis fonde une **2ᵉ maison** 30 s plus tard (🏠).
- **Pierre → chemins** : les hommes récoltent la pierre (rochers, 4 coups) ; dès que 2 maisons existent et stock ≥ 2, un **chemin** les relie (🛤️).
- **Événement joueur** : « développer le village » (ou « fête du village », « festival »…) → `villageEvent()` : le village se développe tout seul (nouvelle maison toutes les 60 s, max 8, 📈).
- HUD : population, maisons, stocks bois/pierre, état développement.
