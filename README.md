# BiblioParoisse

Application de gestion de bibliothèque paroissiale. Permet de cataloguer les livres, gérer les emprunts, envoyer des notifications par email et scanner les codes-barres ISBN.

## Stack technique

- **Framework** : Next.js 15 (App Router) + React 19 + TypeScript
- **Base de données** : Prisma ORM + SQLite
- **Authentification** : NextAuth.js (JWT, rôles ADMIN / VOLUNTEER / USER)
- **UI** : Tailwind CSS 4 + shadcn/ui (Radix)
- **Validation** : Zod
- **Email** : Mailjet (node-mailjet)
- **Scanner** : html5-qrcode (caméra)
- **ISBN** : Google Books + Open Library + BnF SRU (UNIMARC XML)

## Installation

```bash
# Cloner le projet
git clone <url-du-repo>
cd biblio-auto

# Installer les dépendances
npm install

# Configurer l'environnement
cp .env.example .env
# ou créer .env avec :
#   DATABASE_URL="file:./prisma/dev.db"

# Générer le client Prisma et initialiser la base
npx prisma generate
npx prisma migrate dev

# Lancer en développement
npm run dev
```

L'application sera disponible sur `http://localhost:3000`.

## Configuration (.env)

| Variable | Requis | Description |
|----------|--------|-------------|
| `DATABASE_URL` | Oui | Chemin SQLite (`file:./prisma/dev.db`) |
| `GOOGLE_BOOKS_API_KEY` | Non | Augmente le quota Google Books de 100 à 1000 req/jour |
| `MAILJET_API_KEY` | Non | Clé API Mailjet pour les emails |
| `MAILJET_SECRET_KEY` | Non | Clé secrète Mailjet |
| `MAILJET_FROM_EMAIL` | Non | Adresse expéditeur (défaut : `noreply@biblioparoisse.fr`) |
| `MAILJET_FROM_NAME` | Non | Nom expéditeur (défaut : `BiblioParoisse`) |

Sans les clés Mailjet, l'application fonctionne normalement mais n'envoie pas d'emails.

## Structure du projet

```
src/
├── app/                    # App Router (pages + API)
│   ├── (auth)/             # Pages login / signup
│   ├── api/                # Routes API REST
│   │   ├── books/          # CRUD livres + scan ISBN + recherche couvertures
│   │   ├── borrows/        # CRUD emprunts
│   │   ├── users/          # CRUD utilisateurs
│   │   ├── notifications/  # CRUD notifications + envoi email
│   │   └── settings/       # Paramètres clé-valeur
│   ├── dashboard/          # Pages de gestion
│   └── profile/            # Page profil utilisateur
├── components/
│   ├── shared/             # BarcodeScanner, CoverImagePicker
│   └── ui/                 # Composants shadcn/ui
├── hooks/                  # useAuth, useBooks, useBorrows, useUsers, useNotifications, useSettings
├── lib/                    # Services et utilitaires
│   ├── isbn-lookup.ts      # Recherche ISBN multi-source
│   ├── bnf-parser.ts       # Parser UNIMARC XML (BnF)
│   ├── cover-search.ts     # Recherche de couvertures par titre
│   ├── email.ts            # Service Mailjet
│   ├── email-templates.ts  # Templates HTML pour 6 types de notifications
│   ├── validation.ts       # Schémas Zod
│   ├── auth.ts             # Configuration NextAuth
│   └── prisma.ts           # Client Prisma
└── types/                  # Types TypeScript
```

## Modèle de données

| Entité | Description |
|--------|-------------|
| **User** | Membres (email, nom, rôle, téléphone, adresse) |
| **Book** | Livres (ISBN, titre, auteurs, éditeur, couverture, statut) |
| **BookCopy** | Exemplaires physiques d'un livre |
| **Borrow** | Emprunts (utilisateur, livre, dates, statut) |
| **Notification** | Notifications in-app + email (6 types) |
| **Setting** | Paramètres de l'application (clé-valeur) |

Rôles : `ADMIN` (tout accès), `VOLUNTEER` (gestion livres/emprunts), `USER` (consultation + emprunts).

## API

### Livres
- `GET /api/books` — Liste avec recherche (`?q=`, `?status=`, `?category=`)
- `POST /api/books` — Ajouter un livre
- `GET /api/books/[id]` — Détails
- `PUT /api/books/[id]` — Modifier
- `DELETE /api/books/[id]` — Supprimer
- `POST /api/books/scan` — Recherche ISBN (Google Books + Open Library + BnF)
- `POST /api/books/cover-search` — Recherche de couvertures par titre

### Emprunts
- `GET /api/borrows` — Liste (`?status=`)
- `POST /api/borrows` — Créer un emprunt
- `PUT /api/borrows/[id]` — Mettre à jour (retour)

### Utilisateurs
- `GET /api/users` — Liste (`?q=`, `?role=`, `?isActive=`)
- `POST /api/users` — Créer
- `PUT /api/users/[id]` — Modifier
- `DELETE /api/users/[id]` — Supprimer

### Notifications
- `GET /api/notifications` — Liste (`?userId=`, `?isRead=`)
- `POST /api/notifications` — Créer (+ envoi email automatique si Mailjet configuré)
- `PATCH /api/notifications/[id]` — Marquer comme lu
- `DELETE /api/notifications/[id]` — Supprimer
- `POST /api/notifications/send` — Créer + envoyer par email

## Recherche ISBN

Le système de recherche ISBN utilise 3 sources en cascade :

1. **Google Books + Open Library** — interrogés en parallèle, résultats fusionnés
2. **BnF (Bibliothèque nationale de France)** — fallback via SRU/UNIMARC pour les livres français peu référencés ailleurs

La couverture des éditeurs chrétiens français (Cerf, Artège, Salvator, Editions du Carmel, Emmanuel, etc.) est assurée par la BnF grâce au dépôt légal.

## Commandes utiles

```bash
npm run dev                 # Serveur de développement
npm run build               # Build production
npm start                   # Lancer en production
npx prisma studio           # Interface visuelle de la base de données
npx prisma migrate dev      # Appliquer les migrations
npx prisma generate         # Régénérer le client Prisma
```

## Licence

Projet privé.
