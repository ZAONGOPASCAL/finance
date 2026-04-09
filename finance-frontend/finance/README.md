# Finance — Frontend React

Application de gestion financière construite avec React + Vite.

## Stack technique

- **React 18** avec hooks
- **React Router v6** pour la navigation
- **Axios** pour les appels API
- **Recharts** pour les graphiques
- **Lucide React** pour les icônes
- **Vite** comme bundler

## Architecture

```
src/
├── components/
│   ├── layout/       # Layout, Sidebar, Topbar
│   └── ui/           # Composants réutilisables (Button, Card, Modal, Table…)
├── context/
│   └── AuthContext   # Contexte d'authentification global
├── hooks/
│   ├── useAuth.js    # Hook auth
│   └── useFetch.js   # Hook générique de fetching
├── pages/            # Pages de l'app (Dashboard, Transactions, Dettes…)
├── services/
│   └── api.js        # Couche API (axios + services par ressource)
└── utils/
    └── helpers.js    # Fonctions utilitaires (formatCurrency, formatDate…)
```

## Installation

```bash
# Cloner et entrer dans le dossier
cd finance

# Copier le fichier d'environnement
cp .env.example .env

# Configurer l'URL de l'API Laravel dans .env
VITE_API_URL=http://localhost:8000/api

# Installer les dépendances
npm install

# Lancer le serveur de développement
npm run dev
```

## Pages disponibles

| Route           | Page              |
|-----------------|-------------------|
| `/login`        | Connexion         |
| `/register`     | Inscription       |
| `/dashboard`    | Tableau de bord   |
| `/transactions` | Transactions      |
| `/debts`        | Dettes            |
| `/invoices`     | Factures          |
| `/categories`   | Catégories        |
| `/reports`      | Rapports          |
| `/alerts`       | Alertes           |

## Connexion à l'API Laravel

L'app utilise Laravel Sanctum pour l'authentification via token Bearer.
Assurez-vous que votre backend Laravel autorise les requêtes CORS depuis `http://localhost:3000`.
