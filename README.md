# Site de PedTanca

Le site de [PedTanca](https://www.pedtanca.fr), des logiciels libres et gratuits pour les clubs de pétanque.
Il est généré avec [Astro](https://astro.build), sans aucun serveur : les formulaires et les comptes passent par une API séparée.

```sh
npm install
npm run dev       # site en local sur http://localhost:4321
npm run build     # vérifie les types et génère le site dans dist/
npm run preview   # sert le site généré
npm test          # accessibilité, clavier, liens et référencement (après build et preview, avec Chrome installé)
```

## Écrire une page

Un fichier Markdown dans `src/content/` devient une page :

| Dossier | Adresse |
| --- | --- |
| `blog/` | `/blog/…` (aussi dans le flux RSS) |
| `guides/` | `/guides/…` |
| `reglement/` | `/reglement/…` |
| `tutoriels/` | `/tutoriels/concors/…` |
| `concors/` | `/concors/…` |

Copiez un fichier existant pour partir du bon en-tête. Les champs sont décrits dans `src/content.config.ts`.
Une description trop longue ou un lien « voir » inconnu arrête la construction, avec un message qui dit quoi corriger.
Le dernier article de la rubrique « Nouveautés » s'affiche tout seul sur la page Concors.

Dans le règlement, chaque titre `##` est une question. Le paragraphe qui suit est la réponse courte, mise en avant. Terminez par `*Article 9*`.

## Où trouver quoi

- `src/data/navigation.ts` : le menu, le pied de page et le fil d'Ariane.
- `src/data/site.ts` : nom, adresses, et pages cachées de Google.
- `src/data/version.ts` : lit la dernière version de Concors sur GitHub. La page de téléchargement se met à jour à chaque construction du site.
- `src/styles/global.css` : la charte « Graphite et menthe ».
- `scripts/captures.mjs` : reprend les captures de la version publiée de Concors, avec des équipes fictives.
- `scripts/captures-suivi.mjs` : captures du suivi sur téléphone et du compte, à partir d’une copie compilée de Concors et d’une fausse API.

## Les formulaires

Ils envoient du JSON à l'API (dépôt `pedtanca-api`). Sans réglage, le site appelle `https://api.pedtanca.fr`.
Pour travailler avec l'API locale, copiez `.env.example` en `.env` avant de construire le site.

| Formulaire | Chemin |
| --- | --- |
| Contact | `/messages/contact` |
| Signalement | `/messages/signalement` |
| Newsletter | `/messages/newsletter`, puis `/confirmer` et `/desinscription` |
| Compte | `/auth/…` et `/compte/donnees` |

Si l'API ne répond pas, l'envoi échoue avec un message clair et le texte saisi reste en place.
Le champ `site` est un piège à robots : l'API doit ignorer un message où il est rempli.

Les liens reçus par mail portent leur code après un `#`. Cette partie n'est transmise ni à l'hébergeur ni aux statistiques, et `Jeton.astro` l'enlève de l'adresse.

## Les tests

- `npm test` : liens, titres, accessibilité, clavier et statistiques. Le site construit doit être servi par `npm run preview`.
- `npm run test:api` : inscription, connexion, compte, contact et newsletter dans un vrai navigateur. L'API locale doit être lancée.

## Statistiques

Le site utilise le même projet PostHog que Concors, avec son propre accord (`src/lib/statistiques.ts`). L’ancien refus reste valable et les visiteurs qui avaient accepté les pages vues sont invités à choisir de nouveau.
Après accord, le site envoie les pages vues et charge le replay pour les pages publiques indexables (`src/lib/replay.ts`). Les formulaires sont exclus du replay et les saisies sont masquées. Rien ne part depuis `localhost`. Pour tout désactiver : `PUBLIC_POSTHOG_KEY= npm run build`.

## Hébergement

- Les pages : GitHub Pages.
- L'API et les données des formulaires : OVHcloud.

GitHub Pages ne fait pas de redirections 301. Les anciennes adresses passent donc par de petites pages de redirection, déclarées dans `astro.config.mjs`.

## Publication

Chaque envoi sur `main` lance `.github/workflows/site.yml` : construction, contrôles, puis publication sur `www.pedtanca.fr`. Si un contrôle échoue, le site en ligne ne change pas.

La pipeline ajoute **Concors en ligne à l'adresse `/app/`**, construit depuis la branche `main` de [pedtanca-concors](https://github.com/BDoryan/pedtanca-concors). Cette adresse ne doit pas changer : les concours des utilisateurs sont enregistrés dans leur navigateur pour elle. Une publication a aussi lieu chaque nuit, pour reprendre la dernière version de Concors. Pour ne pas attendre : onglet **Actions** > **Site** > **Run workflow**.

`public/sw.js` et la redirection de l'accueil (`Base.astro`) servent aux appareils qui avaient installé Concors à la racine du site. Il faut les garder.

Les comptes, les formulaires et la newsletter ont besoin de `https://api.pedtanca.fr` (dépôt `pedtanca-api`).

## Licence

Copyright © 2026 Doryan Bessiere. Le code du site est publié sous [GNU General Public License v3.0 uniquement](LICENSE) (`GPL-3.0-only`).

La police DM Sans est distribuée sous [SIL Open Font License](src/assets/polices/OFL.txt). Le logiciel Concors est distribué sous GNU GPL 3 ou ultérieure.
