# Guide de soutenance (10 à 15 minutes)

## Déroulé proposé
1. Contexte et besoin (1 min).
2. MCD puis MLD (2 min) : insister sur `line_stops` et `tickets`.
3. Démonstration (6 min) :
   - rechercher Bujumbura → Gitega, se connecter avec Ali puis Marie ;
   - montrer que le siège d'Ali est grisé pour Marie ;
   - réserver, afficher le billet et son QR code, changer de siège, annuler ;
   - se connecter en administrateur : créer un véhicule et un trajet, voir les statistiques ;
   - ouvrir Swagger et montrer un 403 avec un compte utilisateur.
4. Sécurité et concurrence (2 min), puis `npm test` (1 min).

## Questions probables
**Comment empêchez-vous deux personnes de prendre le même siège ?**
`services/reservationService.js` : transaction, `SELECT ... FOR UPDATE` sur le trajet (les demandes
passent une par une), vérification des sièges, puis insertion. En plus, l'index unique partiel
`tickets_one_person_per_seat` (migration) refuse le doublon au niveau de la base.

**Pourquoi un index « partiel » ?** Il ne porte que sur les billets actifs : un siège annulé redevient libre.

**Comment sont stockés les mots de passe ?** Hachés avec bcrypt (coût 12), jamais renvoyés par l'API.

**Que contient le jeton JWT ?** L'identifiant et `token_version`. La déconnexion incrémente cette version,
ce qui invalide tous les jetons du compte (tous les appareils).

**Où est la protection contre l'injection SQL ?** ORM Sequelize, et paramètres nommés (`replacements`)
pour les requêtes écrites à la main.

**401 ou 403 ?** 401 : on ne sait pas qui vous êtes. 403 : on le sait, mais vous n'avez pas le droit.

**Et contre la force brute ?** 20 tentatives par 15 minutes sur la connexion et l'inscription.

## Avant le jour J
L'énoncé exige que chaque étudiant sache expliquer **tout** le code. Répartissez la lecture des fichiers,
puis échangez les rôles : modèles et migration, middlewares, services, contrôleurs et routes, interface.
Exercice utile : commenter la ligne du verrou `FOR UPDATE`, relancer les tests et expliquer le résultat.
