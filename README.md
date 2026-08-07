# Mon Voyage Japon

Plateforme agence pour créer et gérer des voyages sur mesure au Japon (MVP V1).

## Architecture

- **Frontend** : Next.js 15 (App Router) + React
- **API** : routes REST Next.js (`/api/...`) — consommables plus tard par une app mobile
- **Base** : PostgreSQL + Prisma
- **Données sensibles** : allergies / alimentation / vaccins chiffrés AES-256-GCM + consentement obligatoire

## Démarrage

```bash
# 1. Base PostgreSQL (Docker) — ou utilisez une instance locale
docker compose up -d

# 2. Variables d'environnement
cp .env.example .env
# Ajustez DATABASE_URL et ENCRYPTION_KEY

# 3. Dépendances + schéma
npm install
npx prisma migrate dev
npx prisma generate

# 4. App
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Écrans V1

1. **Accueil** — liste « Mes voyages » filtrable (brouillon / en cours / confirmé)
2. **Nouveau voyage** — création client + choix mode auto / manuel
3. **Questionnaire** (auto) — 8 étapes
4. **Formulaire manuel** — mêmes données, ton « présente ton projet »
5. **Fiche voyage** — synthèse + édition agence

## API principale

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| POST | `/api/clients` | Créer un client |
| POST | `/api/voyages` | Créer un voyage |
| GET | `/api/voyages?statut=` | Liste filtrable |
| GET | `/api/voyages/:id` | Fiche complète |
| PATCH | `/api/voyages/:id` | Mise à jour |
| POST | `/api/voyages/:id/villes` | Étapes villes |
| POST | `/api/voyages/:id/activites` | Activités |
| POST | `/api/voyages/:id/logement` | Logements |
| PATCH | `/api/voyages/:id/sante` | Santé / animaux (chiffré) |
| PATCH | `/api/voyages/:id/budget` | Budget + épargne mensuelle |

## Épargne mensuelle

`(budget_total - montant_deja_epargne) / mois_restants` avec arrêt **2 mois avant le départ**.

## Hors scope V1

Paiement, réservations réelles, matching guide, calcul auto du visa, appli mobile.
