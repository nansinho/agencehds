# Guide SEO Automatisé - Agence HDS

## 📋 Vue d'ensemble

Le système SEO est maintenant **entièrement automatisé** et simplifié. Plus besoin de configuration manuelle pour chaque page !

## 🎯 Comment ça fonctionne

### 1. SEO Automatique sur toutes les pages

Le composant `UniversalSEO` génère automatiquement les meta tags optimales pour chaque page :

```tsx
// Dans n'importe quelle page, le SEO est automatique
<UniversalSEO />
```

### 2. Personnalisation par page (optionnel)

Pour personnaliser le SEO d'une page spécifique :

```tsx
<UniversalSEO 
  title="Titre personnalisé"
  description="Description personnalisée"
  image="https://agencehds.fr/image.jpg"
/>
```

### 3. SEO pour les articles de blog

```tsx
<UniversalSEO 
  title={`${post.title} | Blog Agence HDS`}
  description={post.excerpt}
  image={post.featured_image}
  type="article"
  article={{
    publishedTime: post.published_at,
    author: 'Agence HDS',
    tags: post.tags
  }}
/>
```

### 4. SEO pour les projets

```tsx
<UniversalSEO 
  title={`${project.title} | Portfolio Agence HDS`}
  description={project.description}
  image={project.featured_image}
/>
```

## 🤖 Prerendering automatique pour les bots

Le composant `AutoPrerender` détecte automatiquement les bots (Google, Bing, etc.) et optimise le rendu :

- ✅ Détection automatique des bots
- ✅ Attente du chargement complet du contenu
- ✅ Signal de "ready" pour les crawlers
- ✅ Pas de configuration nécessaire

## 📄 Fichiers importants

### `/index.html`
- Contenu statique pour les bots
- Meta tags de base
- Favicon configuré (`/favicon.png`)

### `/public/sitemap.xml`
- Liste toutes les pages du site
- Mis à jour automatiquement avec les nouvelles pages

### `/public/robots.txt`
- Configure le crawling des moteurs de recherche
- Autorise tous les bots

## 🎨 Meta Tags générés automatiquement

Pour chaque page, le système génère :

### Primary Meta Tags
- `<title>` - Titre optimisé SEO
- `<meta name="description">` - Description
- `<meta name="robots">` - Instructions pour les bots
- `<link rel="canonical">` - URL canonique

### Open Graph (Facebook, LinkedIn)
- `og:type` - Type de contenu
- `og:url` - URL de la page
- `og:title` - Titre
- `og:description` - Description
- `og:image` - Image de partage
- `og:locale` - Langue (fr_FR)
- `og:site_name` - Nom du site

### Twitter Cards
- `twitter:card` - Type de carte
- `twitter:title` - Titre
- `twitter:description` - Description
- `twitter:image` - Image

### Schema.org (Rich Snippets)
- Organization - Info entreprise
- LocalBusiness - Info locale (adresse, horaires)
- WebSite - Info site web
- WebPage - Info page spécifique
- Article - Pour les articles de blog

## 🏙️ Pages Villes (futures)

Pour créer une page ville optimisée SEO :

```tsx
import { UniversalSEO } from "@/components/seo/UniversalSEO";

const VillePage = ({ ville }) => {
  return (
    <>
      <UniversalSEO 
        title={`Agence Web ${ville.nom} | Création Site Internet | Agence HDS`}
        description={`Agence de développement web à ${ville.nom}. Création de sites internet, e-commerce et applications sur mesure. Devis gratuit.`}
      />
      
      {/* Contenu de la page */}
    </>
  );
};
```

## ✅ Checklist SEO

- ✅ Favicon configuré (`/favicon.png`)
- ✅ Sitemap.xml à jour
- ✅ Robots.txt configuré
- ✅ Meta tags automatiques
- ✅ Open Graph configuré
- ✅ Schema.org markup
- ✅ Prerendering pour bots
- ✅ HTML statique pour crawlers
- ✅ URLs canoniques
- ✅ Responsive design

## 🔍 Vérification SEO

### Tester le SEO d'une page
```bash
# Voir ce que Google voit
curl -A "Googlebot" https://agencehds.fr/
```

### Google Search Console
1. Aller sur https://search.google.com/search-console
2. Soumettre le sitemap : `https://agencehds.fr/sitemap.xml`
3. Demander l'indexation des pages importantes

### Outils de test
- [Google Rich Results Test](https://search.google.com/test/rich-results)
- [PageSpeed Insights](https://pagespeed.web.dev/)
- [Schema.org Validator](https://validator.schema.org/)

## 💡 Bonnes pratiques

1. **Titres** : 50-60 caractères max
2. **Descriptions** : 150-160 caractères max
3. **Images** : Toujours avec alt text
4. **URLs** : Courtes, descriptives, avec mots-clés
5. **Contenu** : Min 300 mots par page
6. **Mobile** : Design responsive
7. **Vitesse** : Optimiser les images

## 🚀 Améliorations futures

- [ ] Génération automatique de sitemap dynamique
- [ ] Tracking d'indexation Google
- [ ] Analyse de performance SEO
- [ ] Suggestions de mots-clés
- [ ] Rapports SEO automatiques
