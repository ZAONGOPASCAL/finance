# Finance — Frontend React

Application de gestion financière construite avec React + Vite.

## Stack technique

- **React 18** avec hooks
- **React Router v6** pour la navigation
- **Axios** pour les appels API
- **Recharts** pour les graphiques
- **Lucide React** pour les icônes
- **Tailwind CSS** et **DaisyUI** pour le design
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
cd finance-frontend/finance
npm install
cp .env.example .env
```

## Configuration

Dans `finance-frontend/finance/.env`, vérifiez la variable :

```env
VITE_API_URL=http://127.0.0.1:8000/api
```

## Lancer le projet

```bash
npm run dev
```

### Lancer backend + frontend ensemble

```bash
npm run start:all
```

## Commandes utiles

```bash
npm run build
npm run preview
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

L'application utilise Laravel Sanctum pour l'authentification par token Bearer.
Assurez-vous que le backend accepte les requêtes CORS depuis `http://localhost:3000`.
