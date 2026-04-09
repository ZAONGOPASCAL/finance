# Finance App

Application de gestion financière avec API Laravel et frontend React.

## Structure du projet

- `Web3-API/` : API backend Laravel
- `finance-frontend/finance/` : Application frontend React

## Installation

### Backend (Laravel)

```bash
cd Web3-API
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed
php artisan serve
```

### Frontend (React)

```bash
cd finance-frontend/finance
npm install
npm run dev
```

## Utilisation

1. Démarrer le backend : `php artisan serve` (port 8000)
2. Démarrer le frontend : `npm run dev` (port 3000)
3. Accéder à l'application : `http://localhost:3000`

## Fonctionnalités

- Authentification utilisateur
- Gestion des transactions (revenus/dépenses)
- Catégories personnalisables
- Tableau de bord avec statistiques
- Gestion des dettes et factures
- Alertes et rapports

## Technologies

- **Backend** : Laravel 11, Sanctum, SQLite
- **Frontend** : React 18, Vite, Axios, Recharts
- **Styling** : CSS personnalisé

## API Endpoints

### Authentification
- `POST /api/login` - Connexion
- `POST /api/register` - Inscription
- `POST /api/logout` - Déconnexion
- `GET /api/me` - Informations utilisateur

### Transactions
- `GET /api/transactions` - Liste des transactions
- `POST /api/transactions` - Créer une transaction
- `PUT /api/transactions/{id}` - Modifier
- `DELETE /api/transactions/{id}` - Supprimer

### Catégories
- `GET /api/categories` - Liste des catégories
- `POST /api/categories` - Créer une catégorie

### Dashboard
- `GET /api/dashboard` - Statistiques générales
- `GET /api/dashboard/cash-flow` - Flux de trésorerie
- `GET /api/dashboard/recent-transactions` - Transactions récentes

## Licence

MIT