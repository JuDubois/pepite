# Pépite

App de développement personnel, construite avec Next.js, TypeScript, Tailwind CSS 4 et Supabase Auth.

## Démarrer

```sh
npm install
cp .env.example .env.local
npm run dev
```

Compléter les deux valeurs Supabase dans `.env.local`. En développement, Pépite utilise `http://localhost:3000`.

## Site statique, sans serveur

Pépite est exporté en site statique (`output: "export"` dans `next.config.ts`) pour être hébergé sur GitHub Pages. Il n’y a donc ni serveur ni actions serveur : le navigateur parle directement à Supabase avec la clé publique (`lib/supabase/client.ts`, `lib/data.ts`, `lib/auth.ts`). La sécurité repose sur les règles RLS de chaque table : un compte ne peut lire ou modifier que ses propres lignes, quelle que soit la requête envoyée. `SessionGate` renvoie simplement vers la connexion quand aucune session n’est ouverte.

`npm run build` produit le site dans `out/`. Pour le tester comme en ligne, construire avec `NEXT_PUBLIC_BASE_PATH=/pepite`, copier `out/` dans un dossier `pepite/`, puis servir le dossier parent avec `python3 -m http.server 3000` et ouvrir `http://localhost:3000/pepite/`.

## Mise en ligne sur GitHub Pages

Le workflow `.github/workflows/deploy-pages.yml` construit et publie le site à chaque push sur `main`, avec les secrets `SUPABASE_URL` et `SUPABASE_PUBLISHABLE_KEY` (les mêmes que pour le keep-alive).

Le site est publié sur https://judubois.github.io/pepite/. Le workflow construit avec `NEXT_PUBLIC_BASE_PATH=/pepite` : liens, images, manifeste et lien de confirmation incluent ce préfixe (`lib/base-path.ts`). En local, la variable est absente et le site reste à la racine.

Une seule fois :

1. GitHub Pages demande un dépôt public sur un compte gratuit.
2. GitHub, **Settings → Pages** : source « GitHub Actions ».
3. Supabase, **Authentication → URL Configuration** : Site URL = `https://judubois.github.io/pepite/` ; Redirect URLs = `https://judubois.github.io/pepite/**` et `http://localhost:3000/**`.

Garder la confirmation des adresses e-mail activée. Aucune clé secrète n’est nécessaire au code de l’app.

## Comment fonctionne l’inscription

1. `/inscription` crée le compte avec `signUp`, dans le navigateur. Le mot de passe doit contenir au moins 8 caractères ; Supabase peut imposer des règles supplémentaires.
2. Supabase envoie le lien de confirmation, qui revient sur `/auth/callback/?code=…` du même site.
3. Cette page échange le code contre une session (`exchangeCodeForSession`), puis ouvre l’accueil. Le code est à usage unique : ouvrir le lien dans le navigateur et sur l’appareil ayant servi à s’inscrire.
4. La session reste ouverte dans ce navigateur et se renouvelle seule. Le bouton de déconnexion du profil ferme la session de ce navigateur.

Les erreurs affichées sont des codes connus, jamais le message brut de Supabase ni le mot de passe.

## Installer sur le téléphone

Ouvrir le site dans Safari (iPhone) ou Chrome (Android), puis **Partager → Sur l’écran d’accueil** (ou **Installer l’application**). Pépite s’ouvre alors en plein écran, avec son icône (`app/manifest.ts`, `public/icons/`).

Avec le service d’e-mail par défaut de Supabase, tester avec une adresse membre de l’équipe du projet. L’envoi est actuellement limité à 2 e-mails par heure. Pour ouvrir l’inscription à d’autres personnes, configurer un fournisseur SMTP dans Supabase ; le code d’inscription reste le même.

Documentation : [envoi des e-mails](https://supabase.com/docs/guides/auth/auth-smtp), [retour de confirmation PKCE](https://supabase.com/docs/guides/auth/sessions/pkce-flow).

## Garder la base Supabase active

Sur l’offre gratuite, Supabase met le projet en pause après 7 jours sans activité. Le workflow `.github/workflows/supabase-keep-alive.yml` interroge la base chaque jour à 06:17 UTC pour l’éviter.

Mise en place, une seule fois :

1. Dans Supabase, **SQL Editor** : exécuter `supabase/migrations/20261128000000_keep_alive.sql`. Il crée la fonction `public.keep_alive()`, qui renvoie simplement l’heure du serveur.
2. Dans GitHub, **Settings → Secrets and variables → Actions** : ajouter `SUPABASE_URL` et `SUPABASE_PUBLISHABLE_KEY`, avec les mêmes valeurs que dans `.env.local`.
3. Dans l’onglet **Actions**, lancer « Supabase keep-alive » avec **Run workflow** pour vérifier qu’il réussit.

GitHub désactive les tâches planifiées d’un dépôt public après 60 jours sans commit et prévient par e-mail ; il suffit alors de réactiver le workflow dans l’onglet **Actions**. Un projet déjà en pause se relance depuis le tableau de bord Supabase.

## Vérifications de code

```sh
npm run lint
npx tsc --noEmit --incremental false
npm run build
```

## L’app

L’interface reprend le prototype Pépite et la dernière version des maquettes Stitch : « Accueil – Douceur » à l’aube et en journée, « Galaxie des Pépites » (nocturne) le soir et la nuit. Titres en Fraunces, citations en Cormorant Garamond italique, texte en Plus Jakarta Sans. Le moment de la journée (`lib/period.ts`) est calculé avec l’horloge de l’appareil ; un script du layout le pose sur `<html data-period>` avant l’affichage.

Logo : constellation en forme de P sur fond d’aquarelle. Le fichier source et ses déclinaisons sont dans `design/logo/` ; l’app utilise partout une version plus lisible en petit, étoiles et pointillés épais sur l’aquarelle adoucie (`design/logo/pepite-icon-aquarelle.png`) : `public/logo-pepite.png` pour l’en-tête et `app/apple-icon.png` pour l’écran d’accueil du téléphone. L’onglet du navigateur (`app/icon.png`) n’affiche qu’une étoile. L’aquarelle d’origine (`public/logo-aquarelle.png`) sert à l’écran d’ouverture, affiché une fois par session.

Les écrans connectés sont dans `app/(app)/`, qui redirige vers `/connexion` sans session :

- `/` (Mon Monde) : constellation du jour (les pépites du jour reliées), filtres Tous / Moi / enfant, check-in « Comment ça va ? » (nuit et humeur), mode « journée dure », jauge de sérénité avec le pourcentage de paix (moyenne des humeurs), pépites du jour, petits astres des enfants, souffle suggéré ;
- `/pepites` : voûte du mois où chaque jour forme une constellation, filtres par personne (ou par format sans enfant), liste par jour avec suppression ; `/pepites/nouvelle` : « Pour qui ? », formats selon le moment ou formats dédiés aux enfants ;
- `/respiration` : cohérence cardiaque (1, 3 ou 5 minutes, cinq rythmes), le rythme choisi étant retenu sur l’appareil pour chaque moment ;
- `/profil` : « Ma famille » (ajouter un enfant et son monde, changer de monde, retirer) et le compte ;
- `/sanctuaire` : le bocal à pépites, qui contient les pépites des jours passés (celles du jour y tombent le soir). Le secouer (bouton, ou mouvement du téléphone) fait remonter une pépite au hasard, filtrable par enfant. On peut aussi y déposer une charge : elle s’envole et n’est jamais enregistrée.

Chaque enfant a un monde (mer, forêt, jungle) et une suite de constellations (`lib/children.ts`) : son signe du zodiaque d’abord s’il a un anniversaire (`lib/zodiac.ts`), puis les animaux de son monde. Chaque pépite qui lui est dédiée allume une étoile ; une constellation complète rejoint sa collection. Le jour de son anniversaire et les trois jours suivants, l’accueil lui offre la constellation de son signe.

Les données sont dans Supabase, tables `pepites`, `breathing_sessions`, `children` et `daily_checkins` (une ligne par jour local : nuit, humeur du matin et du soir, journée dure). Sur un nouveau projet, exécuter dans le SQL Editor les fichiers de `supabase/migrations/` dans l’ordre. Les règles RLS limitent chaque compte à ses propres lignes ; une pépite ne peut viser qu’un enfant du même compte, et retirer un enfant supprime ses pépites.

Prochaines étapes du prototype : anniversaire et constellations personnelles du parent, défis de la semaine, et bilan.
