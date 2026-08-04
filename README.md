# CampusJobs Congo

Plateforme SaaS premium pour connecter les étudiants, jeunes talents, particuliers et entreprises à Brazzaville et Pointe-Noire.

## Stack

- Frontend: React, Vite, Tailwind CSS, Framer Motion, React Router, Axios
- Backend: Node.js, Express, MongoDB/Mongoose, JWT, bcrypt
- Emails: Brevo SMTP
- Paiements: architecture prête pour MTN Mobile Money, Airtel Money et USDT BEP20
- Paiements manuels: MTN Mobile Money et USDT BEP20 avec vérification admin

## Installation

```bash
cd campusjobs-congo
npm install
cp .env.example backend/.env
cp .env.example frontend/.env
```

Renseigner `MONGODB_URI`, `JWT_SECRET`, les variables Brevo et les clés de paiement.
Renseigner aussi le numéro MTN CampusJobs, le nom affiché du compte, l'adresse USDT BEP20 et `ADMIN_EMAIL`.

## Lancement local

Terminal 1:

```bash
npm run server
```

Terminal 2:

```bash
npm run dev
```

Frontend: `http://localhost:5173`
Backend: `http://localhost:5000/api`

## Déploiement Render

Le fichier `render.yaml` contient deux services:

- `campusjobs-congo-api` pour l'API Express
- `campusjobs-congo-web` pour le frontend statique

Créer les variables d'environnement dans Render avant le premier déploiement.

## Commission

Chaque mission terminée applique automatiquement une commission plateforme de 15%.

Exemple: mission de `100000 FCFA`

- Étudiant: `85000 FCFA`
- CampusJobs Congo: `15000 FCFA`

La logique est centralisée dans `backend/src/utils/commission.js`.

## Paiements manuels

Le client paie CampusJobs Congo sur le numéro MTN ou l'adresse USDT BEP20 affichés dans l'application. Il renseigne ensuite sa preuve de paiement. L'admin reçoit un email, vérifie la transaction, puis libère le paiement après validation de la mission.

Pour une mission de `100000 FCFA`, CampusJobs Congo garde `15000 FCFA` et le talent reçoit `85000 FCFA`.
