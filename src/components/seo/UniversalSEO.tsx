import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  type?: string;
  article?: {
    publishedTime?: string;
    author?: string;
    tags?: string[];
  };
}

const getDefaultSEO = (path: string): SEOProps => {
  const baseUrl = "https://agencehds.fr";
  
  // SEO configurations par défaut pour chaque page
  const routes: Record<string, SEOProps> = {
    "/": {
      title: "Agence HDS - Création de Sites Web avec IA | WordPress & E-Commerce",
      description: "Agence de développement web experte en création de sites internet, applications web et solutions digitales sur mesure. Expertise WordPress, React et technologies modernes avec IA.",
      image: `${baseUrl}/og-image.jpg`,
    },
    "/services": {
      title: "Services de Développement Web & IA | Agence HDS",
      description: "Découvrez nos services : création de sites web, développement WordPress/WooCommerce, intelligence artificielle, SEO, maintenance et support technique.",
      image: `${baseUrl}/og-image.jpg`,
    },
    "/tarifs": {
      title: "Tarifs & Prix - Sites Web à partir de 990€ | Agence HDS",
      description: "Tarifs transparents pour la création de sites web : sites vitrine dès 990€, e-commerce dès 4990€, applications sur mesure. Maintenance incluse dès 190€/mois.",
      image: `${baseUrl}/og-image.jpg`,
    },
    "/projets": {
      title: "Portfolio & Réalisations Web | Agence HDS",
      description: "Découvrez nos projets web : sites vitrine, e-commerce, applications sur mesure. Exemples de réalisations WordPress, React et solutions avec IA.",
      image: `${baseUrl}/og-image.jpg`,
    },
    "/blog": {
      title: "Blog Développement Web & IA | Agence HDS",
      description: "Articles sur le développement web, WordPress, React, intelligence artificielle, SEO et les dernières tendances du digital.",
      image: `${baseUrl}/og-image.jpg`,
    },
    "/contact": {
      title: "Contact & Devis Gratuit | Agence HDS",
      description: "Contactez-nous pour un devis gratuit. Agence HDS, spécialiste en développement web et IA. Réponse sous 24h garantie.",
      image: `${baseUrl}/og-image.jpg`,
    },
    "/a-propos": {
      title: "À Propos de l'Agence HDS | Expertise Web & IA",
      description: "Découvrez Agence HDS, votre partenaire digital pour la création de sites web innovants avec intelligence artificielle.",
      image: `${baseUrl}/og-image.jpg`,
    },
    "/commander": {
      title: "Commander un Site Web | Configurateur en Ligne | Agence HDS",
      description: "Configurez votre site web sur mesure avec notre outil en ligne. Choisissez vos fonctionnalités et obtenez un devis instantané.",
      image: `${baseUrl}/og-image.jpg`,
    },
  };

  return routes[path] || {
    title: "Agence HDS - Développement Web & Applications Sur Mesure",
    description: "Agence digitale créative spécialisée en développement web avec IA",
    image: `${baseUrl}/og-image.jpg`,
  };
};

const generateSchemaMarkup = (path: string, seoProps: SEOProps) => {
  const baseUrl = "https://agencehds.fr";
  
  // Organization Schema (toujours présent)
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": ["Organization", "LocalBusiness"],
    "@id": `${baseUrl}/#organization`,
    "name": "Agence HDS",
    "alternateName": "HDS Agency",
    "url": baseUrl,
    "logo": {
      "@type": "ImageObject",
      "url": `${baseUrl}/logo-official.svg`,
      "width": 250,
      "height": 60
    },
    "image": `${baseUrl}/favicon.png`,
    "description": "Agence digitale créative spécialisée en développement web avec IA, création de sites sur mesure et solutions digitales innovantes",
    "email": "contact@agencehds.fr",
    "telephone": "+33624633054",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Parc du Vallat, Route Blanche",
      "addressLocality": "Gardanne",
      "postalCode": "13120",
      "addressCountry": "FR"
    },
    "priceRange": "€€",
    "openingHours": "Mo-Fr 09:00-20:00",
    "areaServed": {
      "@type": "Country",
      "name": "France"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+33624633054",
      "contactType": "customer service",
      "email": "contact@agencehds.fr",
      "availableLanguage": ["French", "English"]
    }
  };

  // WebSite Schema
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${baseUrl}/#website`,
    "url": baseUrl,
    "name": "Agence HDS",
    "description": "Agence digitale créative spécialisée en développement web avec IA",
    "publisher": {
      "@id": `${baseUrl}/#organization`
    },
    "inLanguage": "fr-FR"
  };

  // WebPage Schema
  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": seoProps.type === "article" ? "Article" : "WebPage",
    "@id": `${baseUrl}${path}#webpage`,
    "url": `${baseUrl}${path}`,
    "name": seoProps.title,
    "description": seoProps.description,
    "image": seoProps.image,
    "isPartOf": {
      "@id": `${baseUrl}/#website`
    },
    "about": {
      "@id": `${baseUrl}/#organization`
    },
    "inLanguage": "fr-FR",
    ...(seoProps.article && {
      "datePublished": seoProps.article.publishedTime,
      "author": {
        "@type": "Organization",
        "@id": `${baseUrl}/#organization`
      },
      "publisher": {
        "@id": `${baseUrl}/#organization`
      },
      "keywords": seoProps.article.tags?.join(", "),
    })
  };

  return [organizationSchema, websiteSchema, webPageSchema];
};

export const UniversalSEO = ({ title, description, image, type = "website", article }: SEOProps) => {
  const location = useLocation();
  const defaultSEO = getDefaultSEO(location.pathname);
  
  const finalTitle = title || defaultSEO.title || "Agence HDS";
  const finalDescription = description || defaultSEO.description || "Agence digitale créative";
  const finalImage = image || defaultSEO.image || "https://agencehds.fr/og-image.jpg";
  const finalType = type || "website";
  const canonical = `https://agencehds.fr${location.pathname}`;

  const schemas = generateSchemaMarkup(location.pathname, {
    title: finalTitle,
    description: finalDescription,
    image: finalImage,
    type: finalType,
    article
  });

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{finalTitle}</title>
      <meta name="title" content={finalTitle} />
      <meta name="description" content={finalDescription} />
      <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
      <link rel="canonical" href={canonical} />

      {/* Open Graph */}
      <meta property="og:type" content={finalType} />
      <meta property="og:url" content={canonical} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      <meta property="og:image" content={finalImage} />
      <meta property="og:locale" content="fr_FR" />
      <meta property="og:site_name" content="Agence HDS" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={canonical} />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDescription} />
      <meta name="twitter:image" content={finalImage} />

      {/* Article specific meta tags */}
      {article && (
        <>
          {article.publishedTime && (
            <meta property="article:published_time" content={article.publishedTime} />
          )}
          {article.author && (
            <meta property="article:author" content={article.author} />
          )}
          {article.tags?.map(tag => (
            <meta key={tag} property="article:tag" content={tag} />
          ))}
        </>
      )}

      {/* Schema.org Markup */}
      {schemas.map((schema, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(schema)}
        </script>
      ))}
    </Helmet>
  );
};