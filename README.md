# L'Entretien — prototype 3D

Un void infini, une entité lumineuse qui te parle, et un monde que tu fais exister en discutant avec elle. L'entité peut être branchée sur une **vraie IA** (LLM), ou fonctionner hors-ligne avec un moteur local à règles.

## Lancer

### Avec l'exécutable Windows (.exe)

Télécharger `LEntretien-win32-x64.zip` depuis les **Releases** du dépôt (ou l'artifact `LEntretien-win32-x64.zip` du dernier run de l'onglet **Actions**), dézipper et double-cliquer sur **`LEntretien.exe`**. Aucun serveur à lancer : l'exe embarque un mini-serveur local (`127.0.0.1` uniquement).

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

## Exemples de phrases

« crée une forêt » · « fais nuit » · « ajoute de la pluie » · « crée une ville » · « la lune et les étoiles » · « un feu de camp » · « efface tout »

## L'entité (vraie IA)

Par défaut, le jeu fonctionne **hors-ligne** : une entité locale (parser de commandes en français/anglais) interprète tes phrases et produit des actions.

Pour brancher une vraie IA : ⚙ → préréglage **Mistral AI** (bouton), puis clé API + « Enregistrer ». La clé reste dans le navigateur (localStorage) et n'est envoyée qu'à l'endpoint choisi.

- **Mistral AI (par défaut)** : endpoint `https://api.mistral.ai/v1/chat/completions`, modèle `mistral-large-latest` (ou `ministral-8b-latest` pour moins cher), clé API créée sur [console.mistral.ai](https://console.mistral.ai) (section API keys)
- **OpenAI** : préréglage OpenAI, endpoint `https://api.openai.com/v1/chat/completions`, modèle `gpt-4o-mini`
- **Ollama en local (gratuit)** : préréglage Ollama, endpoint `http://localhost:11434/v1/chat/completions`, modèle ex. `llama3.2`. Lancer Ollama avec `OLLAMA_ORIGINS=* ollama serve` pour autoriser les requêtes du navigateur. Sans clé requise côté local.

Sans clé (hors endpoint local), le jeu passe directement en mode local hors-ligne.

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
