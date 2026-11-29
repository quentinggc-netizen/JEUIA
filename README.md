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

## Voix, musique et mémoire de l'entité (v0.3.0)
- **🔊 Voix d'IA** (bouton HUD, persisté) : chaque réponse de l'entité est lue à voix haute (Web Speech API, voix fr si dispo, pitch grave). Sans voix dispo, le bouton reste inactif.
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

- Mémoire de conversation renvoyée à l'IA (contexte long, personnalité qui évolue)
- Sauvegarde / export du monde en JSON, rechargement d'une partie
- Multijoueur : plusieurs joueurs, même entité, même monde partagé
- Terrain et biomes procéduraux plus riches
- Voix de l'entité (TTS) et ambiances sonores
- Objectifs ou quêtes proposés par l'entité elle-même
