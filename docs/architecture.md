# Architecture technique — COLLEGE CONNECT

## Objectif

Construire une application web réellement fonctionnelle, mais ne pas ouvrir de comptes d'élèves ni stocker de données réelles tant que les exigences RGPD, la sécurité, les contrats fournisseurs et les procédures de protection des mineurs n'ont pas été validés par l'établissement.

## Stratégie de coût

- Développement, démonstration et tests avec des données fictives : viser 0 €.
- Hébergement web : privilégier une offre gratuite adaptée au développement.
- Base de données, authentification et stockage : étudier une offre gratuite avec région européenne disponible.
- Aucun dépassement de quota ou passage payant automatique ne doit être activé sans accord explicite du responsable du projet.
- Prévoir une architecture portable afin de pouvoir changer de fournisseur sans réécrire toute l'application.

## Architecture cible à évaluer

- Frontend : application web TypeScript, responsive et accessible.
- Backend : API serveur avec validation stricte de chaque opération.
- Base de données : PostgreSQL.
- Authentification : fournisseur éprouvé ou solution serveur éprouvée ; mots de passe jamais stockés en clair.
- Fichiers : stockage privé, URLs signées et contrôles d'accès.
- Déploiement : intégration continue, environnements de test et de production séparés.

Supabase Free peut servir aux essais : son offre indique notamment 500 MB de base de données, 1 GB de stockage et 50 000 utilisateurs actifs mensuels, mais les projets peu actifs peuvent être mis en pause et les sauvegardes automatiques ne sont pas incluses. Ce n'est donc pas une garantie d'hébergement gratuit permanent ni une base suffisante, à elle seule, pour une mise en production scolaire.

## Modèle de sécurité

- Refuser par défaut tout accès non explicitement autorisé.
- Vérifier le rôle, l'établissement, la classe et la relation à la ressource côté serveur.
- Ne jamais faire confiance à un rôle transmis par le navigateur.
- Séparer strictement les données pédagogiques, les conversations et les signalements de protection.
- Les signalements sensibles sont accessibles uniquement aux adultes habilités selon une procédure définie par l'établissement.
- Le compte jeune super-administrateur technique ne reçoit aucun droit sur les signalements sensibles ou dossiers de protection.
- Les actions privilégiées sont journalisées sans inscrire le contenu privé dans les journaux.
- CONNECT AI — ADMIN ne déploie jamais directement en production ; revue et approbation humaines obligatoires.

## Conditions préalables à toute mise en service réelle

1. Validation par l'établissement du responsable de traitement, des finalités et des durées de conservation.
2. Vérification des contrats de sous-traitance, de la localisation et des transferts de données.
3. Analyse des risques et, si nécessaire, analyse d'impact relative à la protection des données.
4. Tests de sécurité, de contrôle d'accès et de restauration des sauvegardes.
5. Validation des règles de modération, de signalement et de réponse aux incidents.
6. Autorisation formelle de l'établissement avant toute donnée réelle d'élève.

## État

Document de cadrage initial. Aucun compte réel, donnée d'élève, stockage de média ou service de signalement n'est activé par ce commit.
