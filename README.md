# 🤖 RP • Gestion Bot — Luxury Villa RP

Bot Discord pour la gestion d'un serveur RP Roblox **Luxury Villa** : candidatures automatisées, message de bienvenue RP, et une architecture prête à accueillir l'économie, les villas et les commandes staff.

## ✅ Fonctionnel dès maintenant

- **`/apply-setup`** — configure le salon staff (+ rôle staff optionnel) qui recevra les candidatures.
- **`/apply`** — ouvre un formulaire (modal) avec 3 questions : âge RP, motivation, expérience RP Roblox.
- **Traitement automatique** — la candidature est postée en embed dans le salon staff avec 2 boutons `✅ Accepter` / `❌ Refuser`.
- **Réponse automatique** — le candidat reçoit un message privé (DM) avec le résultat (acceptée / refusée).
- **Système welcome** — quand un membre rejoint, un embed RP (avatar + bannière optionnelle) est envoyé dans un salon dont le nom contient `bienvenue`, `welcome` ou `arrivées`.
- **`/ping`** — commande de test pour vérifier que le bot répond.

> Le staff peut aussi cliquer les boutons directement : pas besoin de réactions, c'est plus fiable en Discord.js v14.

## 🚧 Modules prévus (non inclus dans cette version)

L'architecture est volontairement modulaire (`commands/`, `handlers/`, `events/`, `storage/`) pour ajouter facilement :

- 💰 Économie : `/money balance|pay|add|remove|leaderboard`
- 🏡 Villas : `/villa list|rent|buy|sell`
- 🚓 Staff : `/ban`, `/kick`, `/warn`, `/mute`, `/clear`
- 🎮 Roblox : `/roblox link|verify|profile`
- 🎭 Fun RP : `/dice`, `/coinflip`, `/rob steal|robbank`

Dis-moi quand tu veux que je code l'un de ces modules et je l'ajoute en suivant la même structure.

## 📁 Structure du projet

```
rp-gestion-bot/
├── src/
│   ├── index.js                  # core bot : login, events, routing des interactions
│   ├── deploy-commands.js        # enregistre les slash commands auprès de Discord
│   ├── commands/
│   │   ├── apply.js              # /apply
│   │   ├── apply-setup.js        # /apply-setup
│   │   └── ping.js
│   ├── handlers/
│   │   └── applicationHandler.js # logique du modal + boutons accepter/refuser
│   ├── events/
│   │   └── welcome.js            # embed de bienvenue
│   └── storage/
│       └── store.js              # stockage en mémoire (Map) — à remplacer par une DB plus tard
├── package.json
├── package-lock.json
├── railway.json
├── Procfile
├── .gitignore
└── .env.example
```

## ⚙️ Configuration (`.env`)

Copie `.env.example` en `.env` en local (sur Railway, mets ces variables dans **Settings → Variables**) :

```
DISCORD_TOKEN=         # Bot > Token (Discord Developer Portal)
CLIENT_ID=             # Application ID
GUILD_ID=              # ID de ton serveur (déploiement instantané des commandes)
WELCOME_BANNER_URL=    # optionnel : URL d'une image pour l'embed de bienvenue
```

⚠️ N'oublie pas d'activer l'intent **`SERVER MEMBERS INTENT`** dans le Developer Portal (onglet *Bot*), sinon le système welcome ne fonctionnera pas.

## 💻 Lancer en local

```bash
npm install
npm run deploy   # enregistre les slash commands sur ton serveur (à refaire seulement si tu ajoutes/modifies des commandes)
npm start        # démarre le bot
```

## 🚀 Déployer sur Railway

1. **Crée un nouveau projet** sur [railway.app](https://railway.app) → *Deploy from GitHub repo* (push ce dossier sur un repo GitHub) ou *Empty Project* + upload manuel.
2. Dans **Settings → Variables**, ajoute :
   - `DISCORD_TOKEN`
   - `CLIENT_ID`
   - `GUILD_ID` (recommandé pour des commandes instantanées)
   - `WELCOME_BANNER_URL` (optionnel)
3. Railway détecte automatiquement Node.js (via Nixpacks) et utilise `npm start` comme commande de démarrage (défini dans `railway.json`).
4. **Déploie d'abord les commandes** : ouvre un terminal Railway (ou lance-le une fois en local avec le même `.env`) et exécute `npm run deploy`. Tu n'as besoin de le refaire que si tu modifies les commandes.
5. Railway démarre ensuite le bot en continu (`npm start`) — il redémarre automatiquement en cas de crash (`restartPolicyType: ON_FAILURE`).

## 🧠 Notes techniques

- Stockage actuel en **mémoire (Map)** → les configurations et candidatures en cours sont perdues si le bot redémarre. C'est volontaire pour cette première version ; à migrer vers une base de données (SQLite, PostgreSQL, MongoDB...) quand l'économie/les villas arriveront, pour ne rien perdre entre les redéploiements Railway.
- Permissions requises pour traiter une candidature : `Gérer le serveur`, ou le rôle staff défini via `/apply-setup`.
- Si le candidat a ses DM fermés, le bot échoue silencieusement sur l'envoi du message privé (pas de crash).
