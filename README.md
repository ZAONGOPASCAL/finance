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

1. Démarrer le backend :

```bash
cd Web3-API
php artisan serve --host=127.0.0.1 --port=8000
```

2. Démarrer le frontend :

```bash
cd finance-frontend/finance
npm install
npm run dev
```

3. Accéder à l'application : `http://localhost:3000`

> Le frontend consulte l'API à `http://127.0.0.1:8000/api` et utilise l'authentification token.

## Fonctionnalités

- Authentification utilisateur
- Gestion des transactions (revenus/dépenses)
- Catégories personnalisables
- Tableau de bord avec statistiques
- Gestion des dettes et factures
- Alertes et rapports
- Rapports financiers et export
- Création / mise à jour / suppression des dettes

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
- `PUT /api/transactions/{id}` - Modifier une transaction
- `DELETE /api/transactions/{id}` - Supprimer une transaction

### Dettes
- `GET /api/debts` - Liste des dettes
- `POST /api/debts` - Créer une dette
- `PUT /api/debts/{id}` - Mettre à jour une dette
- `DELETE /api/debts/{id}` - Supprimer une dette

### Factures
- `GET /api/invoices` - Liste des factures
- `POST /api/invoices` - Créer une facture
- `PUT /api/invoices/{id}` - Mettre à jour une facture
- `DELETE /api/invoices/{id}` - Supprimer une facture

### Catégories
- `GET /api/categories` - Liste des catégories
- `POST /api/categories` - Créer une catégorie

### Dashboard
- `GET /api/dashboard` - Statistiques générales
- `GET /api/dashboard/cash-flow` - Flux de trésorerie
- `GET /api/dashboard/recent-transactions` - Transactions récentes

## Licence

MIT