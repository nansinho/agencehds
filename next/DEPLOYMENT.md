# Deploiement sur Coolify

## Pre-requis

- Un serveur avec Coolify installe
- PostgreSQL configure sur Coolify
- Acces au repository GitHub

## Configuration Coolify

### 1. Creer une base de donnees PostgreSQL

Dans Coolify :
1. Aller dans **Resources** > **New** > **Database** > **PostgreSQL**
2. Configurer les parametres :
   - Name: `agencehds-db`
   - Database: `agencehds`
   - User: `agencehds`
   - Password: (generer automatiquement)
3. Noter l'URL de connexion (format: `postgresql://user:password@host:5432/database`)

### 2. Deployer l'application

1. Aller dans **Resources** > **New** > **Application**
2. Selectionner **Public Repository** ou **Private Repository** (avec token GitHub)
3. Entrer l'URL du repo: `https://github.com/nansinho/agencehds`
4. Selectionner la branche: `main` ou `claude/lovable-nextjs-migration-wknZt`
5. Build Pack: **Dockerfile**
6. Dockerfile Location: `next/Dockerfile`

### 3. Variables d'environnement

Configurer les variables suivantes dans Coolify :

```env
# Base de donnees (obligatoire)
DATABASE_URL=postgresql://user:password@host:5432/agencehds?schema=public

# Site (obligatoire)
NEXT_PUBLIC_SITE_URL=https://agencehds.fr
NEXT_PUBLIC_SITE_NAME=Agence HDS

# Email (optionnel - pour le formulaire de contact)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-email@example.com
SMTP_PASS=your-password
EMAIL_FROM=contact@agencehds.fr
EMAIL_TO=contact@agencehds.fr
```

### 4. Configuration du domaine

1. Dans les parametres de l'application, section **Domains**
2. Ajouter votre domaine: `agencehds.fr`
3. Activer **HTTPS** (Let's Encrypt automatique)

### 5. Post-deploiement

Apres le premier deploiement, executer les migrations et le seed :

```bash
# Se connecter au conteneur via Coolify
# Ou executer via SSH sur le serveur

# Appliquer les migrations
npx prisma migrate deploy

# Seeder les donnees de base
npx tsx prisma/seed.ts
```

## Commandes utiles

### Developpement local

```bash
cd next

# Installer les dependances
npm install

# Copier les variables d'environnement
cp .env.example .env
# Editer .env avec vos valeurs

# Generer le client Prisma
npx prisma generate

# Appliquer les migrations (dev)
npx prisma migrate dev

# Seeder la base de donnees
npm run db:seed

# Lancer le serveur de dev
npm run dev
```

### Production

```bash
# Build
npm run build

# Start
npm start
```

### Base de donnees

```bash
# Ouvrir Prisma Studio (interface web)
npm run db:studio

# Creer une nouvelle migration
npx prisma migrate dev --name nom_migration

# Appliquer les migrations en prod
npx prisma migrate deploy

# Reset la base (ATTENTION: supprime toutes les donnees)
npx prisma migrate reset
```

## Structure du projet Next.js

```
next/
├── app/                    # App Router (pages)
│   ├── page.tsx           # Homepage
│   ├── services/          # /services
│   ├── tarifs/            # /tarifs
│   ├── projets/           # /projets
│   ├── blog/              # /blog
│   ├── contact/           # /contact
│   ├── villes/            # /villes
│   ├── [ville]/[service]/ # Pages SEO dynamiques
│   ├── api/               # API Routes
│   └── layout.tsx         # Layout principal
├── components/
│   ├── ui/                # Composants Shadcn/ui
│   ├── layout/            # Header, Footer
│   ├── sections/          # Sections Homepage
│   └── forms/             # Formulaires
├── lib/
│   ├── prisma.ts          # Client Prisma
│   └── utils.ts           # Utilitaires
├── hooks/                 # React Hooks
├── prisma/
│   ├── schema.prisma      # Schema BDD
│   └── seed.ts            # Script de seed
├── Dockerfile             # Image Docker
└── package.json
```

## Troubleshooting

### Erreur de connexion a la base de donnees

- Verifier que `DATABASE_URL` est correctement configure
- Verifier que PostgreSQL est accessible depuis le conteneur
- Si vous utilisez une BDD interne Coolify, utiliser le nom du service comme host

### Build qui echoue

- Verifier les logs dans Coolify
- S'assurer que toutes les variables d'environnement sont definies
- Verifier que le Dockerfile pointe vers le bon repertoire

### Pages 404

- Verifier que les migrations ont ete appliquees
- Verifier que le seed a ete execute
- Consulter les logs du conteneur
