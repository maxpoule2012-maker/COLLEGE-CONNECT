# COLLÈGE CONNECT — Ton collège, autrement

Prototype d'interface web pour la vie du collège. Le dépôt contient une première interface responsive, des rubriques de démonstration et des liens vers les portails officiels PRONOTE et ÉduConnect.

## État réel du projet

- Interface React + TypeScript + Vite : présente.
- Rubriques Accueil, Classes, Messages, Agenda et Communauté : interface de démonstration, pas encore reliée à des données.
- Accès PRONOTE et ÉduConnect : liens vers les portails officiels ; l'authentification se fait sur ces sites, jamais dans COLLÈGE CONNECT.
- Connexion par lien e-mail : code préparé, mais nécessite un projet Supabase et sa configuration.
- Espace d'administration, gestion des comptes/classes, personnalisation du collège et import de logo : pas encore implémentés.
- Aucune donnée réelle d'élève ne doit être saisie dans cette version.

## Publication GitHub Pages

Le workflow de compilation est dans `.github/workflows/build.yml` et la publication dans `.github/workflows/deploy-pages.yml`.

Pour autoriser la publication :
1. Ouvrir **Settings → Pages** dans le dépôt GitHub.
2. Dans **Build and deployment**, sélectionner **GitHub Actions** comme source.
3. Relancer le workflow **Deploy COLLÈGE CONNECT to GitHub Pages** dans l'onglet Actions.

La compilation peut réussir même si Pages n'est pas activé ; dans ce cas, le déploiement renvoie une erreur 404.

## Sécurité et mise en service

Avant tout usage avec des élèves : validation par l'établissement, analyse RGPD, information des familles selon le contexte, règles de conservation, contrôle des accès et revue de sécurité. Les signalements de protection doivent rester réservés aux professionnels habilités et ne doivent jamais être exposés aux comptes techniques.

Les rôles prévus sont élève, ancien élève, professeur, direction, administrateur d'établissement et administrateur technique. Les privilèges sensibles doivent être attribués côté serveur par une personne autorisée, jamais depuis le navigateur.

## Développement

```bash
npm install
npm run dev
npm run build
```

Variables Supabase à configurer dans l'environnement de déploiement : `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`. Ne jamais placer de clé secrète ou de mot de passe administrateur dans le code source.
