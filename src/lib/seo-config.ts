export const seoConfig = {
  siteName: 'Agence HDS',
  siteUrl: 'https://agencehds.fr',
  defaultImage: '/og-image.jpg',
  locale: 'fr_FR',
  twitterHandle: '@agencehds',
};

export const pageSeo: Record<string, { title: string; description: string; keywords: string[] }> = {
  '/': {
    title: 'Agence HDS — Création de Sites Internet & Applications Web | Aix-en-Provence',
    description: 'Agence web créative à Aix-en-Provence. Création de sites internet, applications web, e-commerce et solutions digitales sur mesure. Devis gratuit.',
    keywords: ['agence web aix-en-provence', 'création site internet', 'développement web', 'e-commerce', 'application web sur mesure', 'agence digitale gardanne'],
  },
  '/services': {
    title: 'Services Web — Développement, E-Commerce, UI/UX, IA | Agence HDS',
    description: 'Découvrez nos services : développement web Next.js & React, e-commerce WooCommerce, design UI/UX, solutions SaaS, intégration IA et SEO. Aix-en-Provence.',
    keywords: ['développement web next.js', 'création e-commerce', 'design ui/ux', 'solutions saas', 'intégration ia', 'seo aix-en-provence'],
  },
  '/projets': {
    title: 'Nos Projets & Réalisations Web | Agence HDS Aix-en-Provence',
    description: 'Portfolio de nos réalisations : sites e-commerce, applications web, dashboards SaaS et landing pages. Découvrez nos projets clients.',
    keywords: ['portfolio agence web', 'réalisations web', 'projets e-commerce', 'études de cas'],
  },
  '/tarifs': {
    title: 'Tarifs Création de Site Internet — Devis Gratuit | Agence HDS',
    description: 'Nos formules de création de site web : site vitrine dès 80€/mois, application web 299€/mois, e-commerce 349€/mois. Devis personnalisé gratuit.',
    keywords: ['tarif création site internet', 'prix site web', 'devis site internet', 'agence web tarif'],
  },
  '/a-propos': {
    title: 'À Propos — Agence Web Créative depuis 2014 | Agence HDS',
    description: "Découvrez l'Agence HDS, agence web à taille humaine basée à Gardanne près d'Aix-en-Provence. Plus de 12 ans d'expertise en développement web.",
    keywords: ['agence web gardanne', 'développeur web aix-en-provence', 'nans harua', 'agence digitale provence'],
  },
  '/blog': {
    title: 'Blog Développement Web, IA & Digital | Agence HDS',
    description: "Conseils, tutoriels et actualités sur le développement web, l'e-commerce, l'IA et le digital. Par l'Agence HDS, Aix-en-Provence.",
    keywords: ['blog développement web', 'actualités digital', 'tutoriels web', 'conseils e-commerce'],
  },
  '/contact': {
    title: 'Contactez-nous — Devis Gratuit | Agence HDS Aix-en-Provence',
    description: "Parlons de votre projet web ! Contactez l'Agence HDS à Aix-en-Provence. Premier rendez-vous gratuit et sans engagement. Réponse sous 24h.",
    keywords: ['contact agence web', 'devis gratuit site internet', 'agence web aix-en-provence contact'],
  },
  '/commander': {
    title: 'Commander un Site Web | Configurateur en Ligne | Agence HDS',
    description: 'Configurez votre site web sur mesure avec notre outil en ligne. Choisissez vos fonctionnalités et obtenez un devis instantané.',
    keywords: ['commander site internet', 'configurateur site web', 'devis en ligne'],
  },
  '/sitemap': {
    title: 'Plan du Site | Agence HDS',
    description: "Retrouvez l'ensemble des pages du site Agence HDS : services, projets, blog, tarifs et contact.",
    keywords: ['plan du site', 'sitemap agence hds'],
  },
  '/villes-couvertes': {
    title: 'Agence Web dans Votre Ville | Agence HDS',
    description: "Retrouvez nos services de développement web dans votre ville : Aix-en-Provence, Marseille, Gardanne et toute la France.",
    keywords: ['agence web locale', 'développeur web ville', 'création site internet proximité'],
  },
};

// Structured data schemas
export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "ProfessionalService"],
  "@id": "https://agencehds.fr/#organization",
  "name": "Agence HDS",
  "alternateName": "Harua Digital Studio",
  "description": "Agence web créative à Aix-en-Provence spécialisée en création de sites internet, applications web, e-commerce et solutions digitales sur mesure.",
  "url": "https://agencehds.fr",
  "logo": "https://agencehds.fr/images/logos/logo-hds-2026-blanc.svg",
  "image": "https://agencehds.fr/images/nans-profile.png",
  "telephone": "+33624633054",
  "email": "contact@agencehds.fr",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Gardanne",
    "addressLocality": "Gardanne",
    "addressRegion": "Provence-Alpes-Côte d'Azur",
    "postalCode": "13120",
    "addressCountry": "FR"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 43.4553,
    "longitude": 5.4695
  },
  "areaServed": [
    { "@type": "City", "name": "Aix-en-Provence" },
    { "@type": "City", "name": "Marseille" },
    { "@type": "City", "name": "Gardanne" },
    { "@type": "Country", "name": "France" }
  ],
  "openingHoursSpecification": [
    {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      "opens": "09:00",
      "closes": "18:00"
    }
  ],
  "founder": {
    "@type": "Person",
    "name": "Nans Harua",
    "jobTitle": "Fondateur & Développeur Web",
    "url": "https://www.linkedin.com/in/nans-harua/"
  },
  "sameAs": [
    "https://www.facebook.com/HaruaDesignSolutions",
    "https://www.linkedin.com/in/nans-harua/"
  ],
  "priceRange": "€€",
  "currenciesAccepted": "EUR",
  "paymentAccepted": "Virement, Carte bancaire",
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "5",
    "reviewCount": "12",
    "bestRating": "5"
  },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Services Web",
    "itemListElement": [
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Développement Web",
          "description": "Sites vitrines, applications web et landing pages performantes avec React, Next.js et les technologies modernes."
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Solutions E-Commerce",
          "description": "Boutiques en ligne sur mesure avec WooCommerce, Stripe et solutions de paiement sécurisées."
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Design UI/UX",
          "description": "Interfaces intuitives, maquettes Figma, prototypes interactifs et design systems."
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Solutions SaaS",
          "description": "Plateformes SaaS multi-tenant, dashboards admin et outils métier sur mesure."
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Intelligence Artificielle",
          "description": "Chatbots IA, automatisation des processus et intégration d'API IA."
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Branding & SEO",
          "description": "Identité visuelle et référencement naturel pour une visibilité maximale."
        }
      }
    ]
  }
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "Agence HDS",
  "url": "https://agencehds.fr",
  "publisher": { "@id": "https://agencehds.fr/#organization" }
};

export const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Qu'est-ce que l'Agence HDS ?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Agence web basée à Aix-en-Provence, spécialisée en création de sites, applications web et solutions e-commerce sur mesure."
      }
    },
    {
      "@type": "Question",
      "name": "Quels services proposez-vous ?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Développement web, design UI/UX, branding, e-commerce, SEO et maintenance. Chaque service est adapté à vos besoins spécifiques."
      }
    },
    {
      "@type": "Question",
      "name": "Combien de temps pour un projet ?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Site vitrine : 2-4 semaines. Application web : 6-12 semaines. E-commerce : 8-16 semaines. Chaque projet est planifié avec un calendrier clair."
      }
    },
    {
      "@type": "Question",
      "name": "Que se passe-t-il si le résultat ne convient pas ?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Des révisions sont incluses à chaque étape. Nous validons ensemble chaque phase pour garantir votre satisfaction avant de passer à la suivante."
      }
    }
  ]
};
