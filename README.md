# Pépite

App de développement personnel, construite avec Next.js, TypeScript, Tailwind CSS 4 et Supabase Auth.

## Démarrer

```sh
npm install
cp .env.example .env.local
npm run dev
```

Compléter les valeurs Supabase dans `.env.local`. `NEXT_PUBLIC_SITE_URL` est l’adresse de **l’app**. En développement, Pépite utilise `http://localhost:3000`, conformément aux réglages Supabase conservés. Si ce port est occupé, arrêter l’autre serveur avant de démarrer Pépite. Redémarrer le serveur après une modification des variables. En production, remplacer cette adresse par le domaine de l’app et adapter les URL dans Supabase.

Dans Supabase, **Authentication → URL Configuration** :

- Site URL : l’adresse de l’app ;
- Redirect URLs : ajouter cette même adresse suivie de `/auth/callback`.

Garder le modèle de confirmation standard et la confirmation des adresses e-mail activée. Aucun accès administrateur Supabase ni clé secrète n’est nécessaire au code de l’app.

## Comment fonctionne l’inscription

1. `/inscription` envoie l’e-mail et le mot de passe à la Server Action `signup`. Les champs sont contrôlés dans le navigateur et sur le serveur. Le mot de passe doit contenir au moins 8 caractères ; Supabase peut imposer des règles supplémentaires.
2. `signUp` crée le compte et demande l’envoi du lien de confirmation. La page affiche les instructions pour consulter l’e-mail. Si la confirmation est désactivée dans le projet, la session reçue est utilisée directement.
3. Après le clic dans l’e-mail, Supabase confirme l’adresse et revient sur `/auth/callback?code=…`.
4. Le Route Handler échange ce code contre une session avec `exchangeCodeForSession`. Le client serveur enregistre les cookies, puis redirige vers l’accueil. Le code est à usage unique : ouvrir le lien dans le navigateur et sur l’appareil ayant servi à s’inscrire.
5. L’accueil vérifie la session avec `getClaims` avant d’afficher le message de bienvenue et le compte connecté. Le paramètre d’URL `inscription=1` ne prouve jamais, à lui seul, qu’un compte est connecté.
6. Le Proxy existant renouvelle les cookies lorsque nécessaire. Le bouton de déconnexion ferme la session de ce navigateur.

Les formulaires restent des Server Components ; seul le bouton utilise `useFormStatus` côté navigateur pour afficher l’envoi en cours et éviter les clics répétés. Les erreurs sont des codes connus dans l’URL, jamais le message brut de Supabase ni le mot de passe.

## Vérifier le parcours

- S’inscrire, consulter l’e-mail et ouvrir le lien dans le même navigateur : l’accueil doit afficher le compte connecté et le message de bienvenue.
- Recharger l’accueil : la session doit être conservée.
- Se déconnecter, puis se reconnecter avec les mêmes identifiants.
- Ouvrir `/auth/callback` sans code ou réutiliser un lien : un message explicatif doit apparaître sur la connexion.
- Un e-mail invalide ou un mot de passe de moins de 8 caractères doit être refusé, y compris lors d’une soumission directe au serveur.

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
