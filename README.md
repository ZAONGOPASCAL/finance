# Finance App

Application de gestion financière full-stack avec API Laravel et frontend React.

## Structure du projet

- `Web3-API/` : backend Laravel
- `finance-frontend/finance/` : frontend React/Vite

## Prérequis

- PHP 8.1+
- Composer
- Node.js 20+
- npm

## Installation

### Backend (Laravel)

```bash
cd Web3-API
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8000
```

### Frontend (React)

```bash
cd finance-frontend/finance
npm install
cp .env.example .env
# Vérifier que VITE_API_URL pointe vers le backend
# VITE_API_URL=http://127.0.0.1:8000/api
npm run dev
```

### Lancer backend + frontend ensemble

```bash
cd finance-frontend/finance
npm install
npm run start:all
```

## Utilisation

- Ouvrir le frontend : `http://localhost:3000`
- Le frontend communique avec l'API à `http://127.0.0.1:8000/api`
- L'authentification utilise des tokens Bearer fournis par Laravel Sanctum

## Fonctionnalités

- Authentification / inscription
- Tableau de bord financier
- Gestion des transactions, dettes, factures et catégories
- Alertes et rapports
- Design sombre avec DaisyUI et Tailwind

## Technologies

- **Backend** : Laravel, Sanctum
- **Frontend** : React, Vite, Axios, Recharts
- **UI** : Tailwind CSS, DaisyUI

## Commandes utiles

```bash
cd finance-frontend/finance
npm run dev
npm run build
npm run preview
```

## API Endpoints

### Authentification
- `POST /api/login`
- `POST /api/register`
- `POST /api/logout`
- `GET /api/me`

### Transactions
- `GET /api/transactions`
- `POST /api/transactions`
- `PUT /api/transactions/{id}`
- `DELETE /api/transactions/{id}`

### Dettes
- `GET /api/debts`
- `POST /api/debts`
- `PUT /api/debts/{id}`
- `DELETE /api/debts/{id}`

### Factures
- `GET /api/invoices`
- `POST /api/invoices`
- `PUT /api/invoices/{id}`
- `DELETE /api/invoices/{id}`

### Catégories
- `GET /api/categories`
- `POST /api/categories`

### Dashboard
- `GET /api/dashboard`
- `GET /api/dashboard/cash-flow`
- `GET /api/dashboard/recent-transactions`

## Licence

MIT