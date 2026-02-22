# État d'avancement du projet BiblioParoisse

*Dernière mise à jour: 20 février 2026*

## Vue d'ensemble

**Phase actuelle**: Phase 1 - Implémentation des fonctionnalités de base
**Progression globale**: ~90% complété

---

## Complété

### 1. Infrastructure & Configuration
- [x] Projet Next.js 15 initialisé avec TypeScript
- [x] Configuration Tailwind CSS 4
- [x] Configuration Prisma ORM avec SQLite
- [x] Base de données créée (`prisma/dev.db`)
- [x] Schéma de base de données complet (User, Book, BookCopy, Borrow, Notification, Setting)
- [x] Configuration ESLint
- [x] Configuration des composants shadcn/ui

### 2. Authentification & Sécurité
- [x] NextAuth.js configuré (`src/lib/auth.ts`)
- [x] Routes d'authentification (`src/app/api/auth/[...nextauth]/route.ts`)
- [x] Pages de connexion (`src/app/(auth)/login/page.tsx`)
- [x] Pages d'inscription (`src/app/(auth)/signup/page.tsx`)
- [x] Hook personnalisé `useAuth` pour gérer l'authentification
- [x] Système de rôles (ADMIN, VOLUNTEER, USER)

### 3. API Routes (Backend)
- [x] **Books API**:
  - GET `/api/books` - Liste des livres avec recherche/filtre
  - POST `/api/books` - Ajout d'un livre
  - GET `/api/books/[id]` - Détails d'un livre
  - PUT `/api/books/[id]` - Mise à jour
  - DELETE `/api/books/[id]` - Suppression
  - POST `/api/books/scan` - Scan ISBN multi-source (Google Books + Open Library + BnF)
  - POST `/api/books/cover-search` - Recherche de couvertures (Google Books + Open Library)
- [x] **Borrows API**:
  - GET `/api/borrows` - Liste des emprunts
  - POST `/api/borrows` - Créer un emprunt
  - PUT `/api/borrows/[id]` - Mettre à jour (retour)
- [x] **Users API**:
  - GET `/api/users` - Liste des utilisateurs
  - POST `/api/users` - Créer utilisateur
  - PUT/DELETE `/api/users/[id]` - Mise à jour/Suppression
- [x] **Notifications API**:
  - GET `/api/notifications` - Liste des notifications
  - PUT `/api/notifications/[id]` - Marquer comme lu
  - POST `/api/notifications/send` - Créer + envoyer par email via Mailjet
- [x] **Settings API**:
  - GET/POST `/api/settings` - Gestion des paramètres

### 4. Validation & Sécurité
- [x] Schémas de validation Zod pour toutes les entités
- [x] Validation côté serveur sur toutes les routes API
- [x] Gestion des erreurs standardisée

### 5. Composants UI (shadcn/ui)
- [x] Button, Card, Dialog, Dropdown Menu, Input, Label, Table, Textarea
- [x] Skeleton (pour les états de chargement)

### 6. Hooks personnalisés
- [x] `useAuth` - Gestion de l'authentification
- [x] `useBooks` - Gestion des livres
- [x] `useBorrows` - Gestion des emprunts
- [x] `useUsers` - Gestion des utilisateurs
- [x] `useNotifications` - Gestion des notifications
- [x] `useSettings` - Gestion des paramètres

### 7. Pages Frontend
- [x] **Page d'accueil** (`src/app/page.tsx`) - Présentation générale
- [x] **Dashboard** (`src/app/dashboard/page.tsx`) - Tableau de bord avec statistiques
- [x] **Gestion des livres**:
  - Liste des livres (`src/app/dashboard/books/page.tsx`)
  - Ajout de livre (`src/app/dashboard/books/add/page.tsx`)
  - Détails du livre (`src/app/dashboard/books/[id]/page.tsx`)
- [x] **Gestion des emprunts**:
  - Liste des emprunts (`src/app/dashboard/borrows/page.tsx`)
  - Ajout d'emprunt (`src/app/dashboard/borrows/add/page.tsx`)
- [x] **Gestion des utilisateurs**:
  - Liste des utilisateurs (`src/app/dashboard/users/page.tsx`)
  - Ajout d'utilisateur (`src/app/dashboard/users/add/page.tsx`)
- [x] **Notifications** (`src/app/dashboard/notifications/page.tsx`)
- [x] **Paramètres** (`src/app/dashboard/settings/page.tsx`)
- [x] **Scanner** (`src/app/dashboard/scan/page.tsx`)
- [x] **Profil** (`src/app/profile/page.tsx`)

### 8. ISBN Multi-Source & Scanner (Février 2026)
- [x] Service ISBN multi-source (`src/lib/isbn-lookup.ts`) : Google Books + Open Library en parallèle, BnF en fallback
- [x] Parser BnF UNIMARC XML (`src/lib/bnf-parser.ts`) pour livres français niche
- [x] Service de recherche de couvertures (`src/lib/cover-search.ts`)
- [x] API de recherche de couvertures (`src/app/api/books/cover-search/route.ts`)
- [x] Composant BarcodeScanner (`src/components/shared/BarcodeScanner.tsx`) avec html5-qrcode
- [x] Composant CoverImagePicker (`src/components/shared/CoverImagePicker.tsx`) avec sélection visuelle
- [x] Types ISBN dédiés (`src/types/isbn.ts`)
- [x] Cache mémoire pour les lookups ISBN (30 min TTL)
- [x] Bug auteur Open Library corrigé (utilisation du bon endpoint)

### 9. UX Polish (Février 2026)
- [x] Toast notifications via react-hot-toast (tous les alert() remplacés)
- [x] Skeleton loading states sur toutes les pages avec tableaux + dashboard
- [x] Tables responsives (colonnes masquées sur mobile avec `hidden md:table-cell`)
- [x] Bug corrigé: SessionProvider manquant sur la page d'inscription

### 10. Email Notifications - Mailjet (Février 2026)
- [x] Service email Mailjet (`src/lib/email.ts`)
- [x] Templates email HTML pour 6 types de notifications (`src/lib/email-templates.ts`)
- [x] API d'envoi d'email (`src/app/api/notifications/send/route.ts`)
- [x] Envoi automatique d'email lors de la création de notifications
- [x] Respect du toggle `emailNotifications` des paramètres
- [x] Graceful degradation si Mailjet non configuré (log warning, pas d'erreur)

---

## En cours / À améliorer

### 1. Tests & Qualité
- [ ] Tests unitaires pour les API routes
- [ ] Tests d'intégration
- [ ] Tests E2E

### 2. Fonctionnalités avancées
- [ ] Système de rappel automatique pour les dates d'échéance (cron job)
- [ ] Gestion des réservations de livres
- [ ] Statistiques et rapports avancés
- [ ] Export de données (CSV, PDF)

### 3. UX/UI
- [ ] Accessibilité WCAG 2.1 AA à vérifier
- [ ] Mode sombre (dark mode)
- [ ] Internationalisation (i18n) FR/EN
- [ ] Gestion des erreurs côté client plus robuste

### 4. Sécurité & Performance
- [ ] Rate limiting sur les API
- [ ] CSRF protection
- [ ] Sanitization des inputs (XSS prevention)
- [ ] Optimisation des images (Next.js Image)
- [ ] Pagination pour les listes longues
- [ ] Lazy loading des composants

### 5. Documentation
- [ ] Documentation API (Swagger/OpenAPI?)
- [ ] Guide utilisateur
- [ ] Guide d'installation/déploiement

---

## Pas encore commencé (Hors scope Phase 1)

- [ ] Fonctionnalité offline (PWA)
- [ ] Notifications SMS
- [ ] Gestion multi-sites/bibliothèques
- [ ] Contenu digital (ebooks, audiobooks)
- [ ] Système de recommandation de livres
- [ ] Application mobile native

---

## Problèmes connus

1. **Authentication**: Vérifier que NextAuth.js fonctionne correctement avec toutes les routes protégées
2. **Dates**: S'assurer de la cohérence des formats de dates (ISO-8601)
3. **Types TypeScript**: Vérifier la génération des types Prisma dans `src/generated/prisma`
4. **SQLite in production**: Évaluer si SQLite est suffisant ou migrer vers PostgreSQL

---

## Prochaines étapes recommandées

### Priorité 1 - Production Ready
1. **Tests** : Ajouter tests unitaires et d'intégration
2. **Sécurité** : Rate limiting, CSRF, sanitization
3. **Performance** : Pagination, lazy loading, optimisation images

### Priorité 2 - Fonctionnalités avancées
4. **Rappels automatiques** : Cron job pour dates d'échéance
5. **Réservations** : Système de réservation de livres
6. **Statistiques** : Rapports et exports

---

## Commandes utiles

```bash
# Développement
npm run dev

# Build production
npm run build

# Lancer en production
npm start

# Prisma
npx prisma generate        # Générer le client Prisma
npx prisma migrate dev     # Créer/appliquer migrations
npx prisma studio          # Interface visuelle de la DB
```

---

## Dépendances principales

- **Framework**: Next.js 15.5.9
- **Database**: Prisma 6.19.2 + SQLite
- **Auth**: NextAuth.js 4.24.13
- **UI**: Radix UI + Tailwind CSS 4
- **Validation**: Zod 4.3.5
- **Icons**: lucide-react 0.562.0
- **HTTP**: axios 1.13.2
- **XML Parser**: fast-xml-parser 5.3.7 (pour BnF)
- **Barcode Scanner**: html5-qrcode 2.3.8
- **Toast**: react-hot-toast 2.5.2
- **Email**: node-mailjet 6.0.11

---

## Objectifs de la Phase 1

- [x] Application fonctionnelle avec gestion de base
- [x] Interface responsive (tables adaptatives, skeletons)
- [x] Scan ISBN fonctionnel (API multi-source + UI caméra)
- [x] Système d'authentification et de rôles
- [x] Notifications (in-app + email via Mailjet)
- [x] CRUD complet pour livres, emprunts, utilisateurs
- [x] Toast notifications et loading states

**Statut global Phase 1**: ~90% complété - Toutes les fonctionnalités core sont implémentées
