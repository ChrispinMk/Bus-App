# bus-app : gestion des transports et réservations (thème 11)

API REST **Node.js + Express + Sequelize + PostgreSQL** et interface **React + Tailwind CSS**.
Cours : Programmation côté serveur, Dr Thierry Mugenzi, Master Génie Logiciel.

## Fonctionnalités
- Stations, lignes (arrêts ordonnés), véhicules et trajets planifiés (administrateur)
- Recherche « départ, arrivée, date », avec heure de passage et prix selon la distance
- Réservation de 1 à 6 sièges, billet numéroté avec QR code, changement de siège, annulation
- Un siège = une seule personne par trajet, même en cas de demandes simultanées
- Rôles administrateur / utilisateur, statistiques de remplissage

## Installation avec Docker
Prérequis : Docker et Docker Compose.

```bash
cp .env.example .env      # puis modifier DB_PASSWORD et JWT_SECRET
docker compose up -d --build
docker compose exec api npx sequelize-cli db:seed:all   # données de test, une seule fois
```
- Application : http://localhost:8080
- Documentation Swagger : http://localhost:8080/api/docs

## Installation sans Docker
Prérequis : Node.js 22 et PostgreSQL 16.

```bash
# 1. Bases de données (dans psql, en tant qu'administrateur PostgreSQL)
#    CREATE USER busapp WITH PASSWORD 'busapp';
#    CREATE DATABASE busapp OWNER busapp;
#    CREATE DATABASE busapp_test OWNER busapp;

# 2. API (http://localhost:3000)
cd backend
cp .env.example .env      # remplacer JWT_SECRET (au moins 32 caractères)
npm ci
npm run migrate
npm run seed
npm start

# 3. Interface (autre terminal, http://localhost:5173)
cd frontend
npm ci
npm run dev
```

## Comptes de test
| Rôle | E-mail | Mot de passe |
|---|---|---|
| Administrateur | admin@busapp.bi | Admin123! |
| Utilisateur (Ali, siège 5 réservé) | ali@busapp.bi | User1234! |
| Utilisateur (Marie) | marie@busapp.bi | User1234! |

Ces comptes servent à la démonstration : ne pas les utiliser en production.
Les trajets de test couvrent les 14 jours qui suivent le chargement des données.

## Tests
```bash
cd backend && npm test    # utilise la base busapp_test, qui est réinitialisée
```
11 tests d'intégration : authentification, rôles, recherche, double réservation,
10 demandes simultanées sur le même siège, annulation, capacité, codes d'erreur.

## Configuration (backend/.env)
| Variable | Rôle |
|---|---|
| PORT | Port de l'API (3000) |
| DATABASE_URL / TEST_DATABASE_URL | Connexions PostgreSQL |
| JWT_SECRET | Clé de signature des jetons (32 caractères minimum) |
| JWT_EXPIRES_IN | Durée d'un jeton (8h) |
| CORS_ORIGIN | Origine autorisée pour l'interface |

## Structure (architecture MVC / API REST)
```
backend/src/
  models/        M : modèles Sequelize et relations
  controllers/   C : lecture de la requête, réponse JSON (la « vue »)
  services/      règles métier (réservation, trajets, prix)
  routes/        routes REST /api/v1
  middlewares/   authentification, rôles, validation, erreurs
  validators/    schémas Zod
  migrations/    schéma de la base
  seeders/       données de test
frontend/src/    pages et composants React
database/        schema.sql et donnees_test.sql
docs/            rapport, conception, collection Postman, guide de soutenance
```

## Documentation des routes
Swagger (`/api/docs`), fichier `backend/src/docs/openapi.yaml`, ou collection
`docs/bus-app.postman_collection.json` (la connexion enregistre le jeton automatiquement).

## Codes HTTP
200, 201, 204, 400 (paramètre ou JSON invalide), 401, 403, 404,
409 (conflit : siège pris, doublon), 422 (données invalides), 429 (trop de tentatives), 500.

## Limites connues
- Un siège est réservé pour tout le trajet, même si le passager ne fait qu'un tronçon.
- Pas de paiement en ligne.
- Fuseau horaire fixé à celui du Burundi (UTC+2).

## Publier sur GitHub ou GitLab
Créer un dépôt vide, puis :
```bash
git remote add origin <adresse-du-depot>
git push -u origin main
```
